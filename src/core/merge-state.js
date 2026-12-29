/**
 * União (merge) de dois estados do app: o deste aparelho e o da nuvem.
 *
 * Antes, o estado mais recente simplesmente substituía o outro: usar o celular e o computador
 * no mesmo dia (ou offline) fazia um deles perder treinos. Aqui as LISTAS (treinos, pesagens,
 * pontos do gráfico de carga) são unidas pelo id, e o restante (perfil, ficha ativa, preferências)
 * vem do lado mais recente. Itens apagados de propósito ficam em "lápides" (deletedWorkoutIds /
 * deletedWeightIds) para não ressuscitarem quando o outro lado ainda os tiver.
 *
 * Funções puras: não tocam em appState nem no DOM, para poderem ser testadas.
 */

const MAX_TOMBSTONES = 300;
// Campos que identificam a conta deste aparelho: nunca vão para a nuvem nem para backup
export const ACCOUNT_FIELDS = ["cloudAccountEmail", "cloudAccountKey", "cloudAccountKeyV2"];

export function stripAccountFields(state) {
  const copy = { ...asObject(state) };
  [...ACCOUNT_FIELDS, "gasWebAppUrl"].forEach(k => delete copy[k]);
  return copy;
}

const asArray = v => (Array.isArray(v) ? v : []);
const asObject = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

function keyOf(item) {
  return item && item.id != null ? String(item.id) : JSON.stringify(item);
}

// Une duas listas pelo id. Em caso de mesmo id, o item de `preferred` vence.
function unionById(preferred, other, deletedIds) {
  const result = new Map();
  [...asArray(preferred), ...asArray(other)].forEach(item => {
    if (!item || typeof item !== "object") return;
    const key = keyOf(item);
    if (deletedIds.has(key) || result.has(key)) return;
    result.set(key, item);
  });
  return [...result.values()];
}

function unionTombstones(localIds, cloudIds) {
  // Lápides locais ficam por último para nunca serem expulsas por lápides antigas da nuvem no slice
  const combined = [...asArray(cloudIds), ...asArray(localIds)].map(String);
  const seen = new Set();
  const dedupRev = [];
  for (let i = combined.length - 1; i >= 0; i--) {
    const id = combined[i];
    if (!seen.has(id)) {
      seen.add(id);
      dedupRev.push(id);
    }
  }
  return dedupRev.reverse().slice(-MAX_TOMBSTONES);
}

const byDateDesc = (a, b) =>
  (b.isoDate || "").localeCompare(a.isoDate || "") || (b.timestamp || 0) - (a.timestamp || 0);
const byDateAsc = (a, b) => (a.isoDate || "").localeCompare(b.isoDate || "");

function mergeLoadHistory(preferred, other) {
  const out = {};
  const names = new Set([...Object.keys(asObject(preferred)), ...Object.keys(asObject(other))]);
  names.forEach(name => {
    const points = new Map();
    [...asArray(asObject(preferred)[name]), ...asArray(asObject(other)[name])].forEach(pt => {
      if (pt && pt.isoDate && !points.has(pt.isoDate)) points.set(pt.isoDate, pt);
    });
    out[name] = [...points.values()].sort(byDateAsc);
  });
  return out;
}

// Recalcula o resumo por exercício (última carga e recorde) a partir do gráfico já unido
function mergeExerciseHistory(preferred, other, loadHistory) {
  const out = {};
  const names = new Set([...Object.keys(asObject(preferred)), ...Object.keys(asObject(other)), ...Object.keys(loadHistory)]);
  names.forEach(name => {
    const a = asObject(preferred)[name];
    const b = asObject(other)[name];
    const timeline = asArray(loadHistory[name]);
    const last = timeline[timeline.length - 1];
    const base = a || b || {};
    if (last) {
      const maxWeight = timeline.reduce((m, pt) => Math.max(m, Number(pt.weight) || 0), 0);
      out[name] = {
        ...base,
        lastWeight: Number(last.weight),
        lastReps: String(last.reps ?? base.lastReps ?? ""),
        est1RM: last.est1RM ?? base.est1RM,
        maxWeight,
        updatedAt: last.date || base.updatedAt
      };
    } else {
      out[name] = { ...base, maxWeight: Math.max(Number(a?.maxWeight) || 0, Number(b?.maxWeight) || 0) };
    }
  });
  return out;
}

function mergePlanProgress(base, other, mergedWorkouts, baseWorkouts, otherWorkouts, deletedIds) {
  const out = {};
  const plans = new Set([...Object.keys(asObject(base)), ...Object.keys(asObject(other))]);
  const baseIds = new Set(asArray(baseWorkouts).map(keyOf));
  const mergedIds = new Set(mergedWorkouts.map(keyOf));
  plans.forEach(planId => {
    const a = asObject(base)[planId];
    const b = asObject(other)[planId];
    const baseCount = Number(a?.completedSessions ?? b?.completedSessions) || 0;
    // Treinos que só o outro lado tinha entram na contagem; os que as lápides removeram saem
    const gained = asArray(otherWorkouts).filter(
      w => w && w.planId === planId && !baseIds.has(keyOf(w)) && mergedIds.has(keyOf(w))
    ).length;
    const lost = asArray(baseWorkouts).filter(
      w => w && w.planId === planId && deletedIds.has(keyOf(w))
    ).length;
    out[planId] = {
      ...(b || {}),
      ...(a || {}),
      unlocked: Boolean(a?.unlocked || b?.unlocked),
      completedAt: a?.completedAt || b?.completedAt || null,
      completedSessions: Math.max(0, baseCount + gained - lost)
    };
  });
  return out;
}

/**
 * @param {object} local  estado deste aparelho
 * @param {object} cloud  estado vindo da nuvem
 * @returns {object} estado unido; a conta (e-mail/chave) é sempre a do aparelho
 */
export function mergeStates(local, cloud) {
  local = asObject(local);
  cloud = asObject(cloud);
  const localNewer = (Number(local.updatedAtTimestamp) || 0) >= (Number(cloud.updatedAtTimestamp) || 0);
  const base = localNewer ? local : cloud;
  const other = localNewer ? cloud : local;

  const deletedWorkoutIds = unionTombstones(local.deletedWorkoutIds, cloud.deletedWorkoutIds);
  const deletedWeightIds = unionTombstones(local.deletedWeightIds, cloud.deletedWeightIds);
  const deletedW = new Set(deletedWorkoutIds);
  const deletedB = new Set(deletedWeightIds);

  const completedWorkouts = unionById(base.completedWorkouts, other.completedWorkouts, deletedW).sort(byDateDesc);
  const weightTimeline = unionById(base.weightTimeline, other.weightTimeline, deletedB).sort(byDateAsc);
  const exerciseLoadHistory = mergeLoadHistory(base.exerciseLoadHistory, other.exerciseLoadHistory);
  const exerciseHistory = mergeExerciseHistory(base.exerciseHistory, other.exerciseHistory, exerciseLoadHistory);
  const planProgress = mergePlanProgress(
    base.planProgress, other.planProgress, completedWorkouts, base.completedWorkouts, other.completedWorkouts, deletedW
  );

  const merged = {
    ...other,
    ...base,
    substitutions: { ...asObject(other.substitutions), ...asObject(base.substitutions) },
    substitutionPreferences: { ...asObject(other.substitutionPreferences), ...asObject(base.substitutionPreferences) },
    customVideos: { ...asObject(other.customVideos), ...asObject(base.customVideos) },
    activeSessionLogs: { ...asObject(other.activeSessionLogs), ...asObject(base.activeSessionLogs) },
    completedWorkouts,
    weightTimeline,
    exerciseLoadHistory,
    exerciseHistory,
    planProgress,
    deletedWorkoutIds,
    deletedWeightIds,
    updatedAtTimestamp: Math.max(Number(local.updatedAtTimestamp) || 0, Number(cloud.updatedAtTimestamp) || 0)
  };
  // A conta é do aparelho: nunca é trocada por dados vindos da nuvem
  ACCOUNT_FIELDS.forEach(k => {
    if (local[k] !== undefined) merged[k] = local[k];
  });
  if (merged.weightTimeline.length) {
    merged.userWeight = String(merged.weightTimeline[merged.weightTimeline.length - 1].weight);
  } else if (deletedB.size > 0 || base.userWeight === "") {
    merged.userWeight = "";
  }
  return merged;
}

// JSON com chaves ordenadas, para comparar estados sem depender da ordem das propriedades
export function stableStringify(value) {
  if (Array.isArray(value)) return "[" + value.map(stableStringify).join(",") + "]";
  if (value && typeof value === "object") {
    return (
      "{" +
      Object.keys(value)
        .sort()
        .map(k => JSON.stringify(k) + ":" + stableStringify(value[k]))
        .join(",") +
      "}"
    );
  }
  return JSON.stringify(value);
}

const IGNORED_FOR_DIFF = ["updatedAtTimestamp", ...ACCOUNT_FIELDS];

// true se `merged` tem algo que a nuvem ainda não tem (ou seja, vale a pena enviar)
export function differsFromCloud(merged, cloud) {
  // Ausente e vazio contam como iguais (o merge sempre cria listas vazias)
  const isEmpty = v =>
    v == null || v === "" || (Array.isArray(v) && v.length === 0) || (typeof v === "object" && !Array.isArray(v) && Object.keys(v).length === 0);
  const strip = s => {
    const copy = {};
    Object.entries(asObject(s)).forEach(([k, v]) => {
      if (!IGNORED_FOR_DIFF.includes(k) && !isEmpty(v)) copy[k] = v;
    });
    return copy;
  };
  return stableStringify(strip(merged)) !== stableStringify(strip(cloud));
}
