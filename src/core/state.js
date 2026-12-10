/**
 * Estado global do app (appState) e chave de armazenamento
 */

/*************************************************************************
 * 4. ESTADO DO APLICATIVO E PERSISTÊNCIA (LOCALSTORAGE + NUVEM)
 *************************************************************************/
export const STORAGE_KEY = "BALESTRIN_60D_PRO_STATE_V1";

export let appState = {
  onboardingDone: false,       // Controla se o passo a passo inicial já foi preenchido
  levelLocked: false,          // Trava a troca manual de nível/ficha após escolha inicial
  cloudAccountEmail: "",       // E-mail vinculado pelo usuário para salvar/recuperar na nuvem
  cloudAccountKey: "",         // Chave hash (email + pin) do documento na nuvem
  cloudAccountKeyV2: "",       // Chave forte (PBKDF2) derivada do PIN; o servidor ainda aplica um segredo por cima
  genderProfile: "Masculino",  // "Masculino" ou "Feminino"
  userWeight: "",              // Peso atual em kg (ex: "78")
  userHeight: "",              // Altura em cm (ex: "175")
  userGoal: "Definição",       // "Ganho de Massa", "Definição", "Emagrecimento"
  weightTimeline: [],          // [ { id, date, isoDate, weight: 78.5, bmi: 25.6, phase: "Iniciante 01", note: "Início" } ]
  focusMode: false,            // Se true, minimiza automaticamente exercícios 100% concluídos no dia
  collapsedSlots: {},          // { slotId: true/false } para recolher/expandir cards manualmente
  activePlanId: "inic_01",     // Ficha atual da trilha
  activeDayId: "d1",
  planProgress: {},            // { [planId]: { completedSessions: 0, unlocked: true, completedAt: null } }
  soundEnabled: true,
  substitutions: {},           // { slotId: exercise50Id }
  customVideos: {},            // { "Nome do Exercicio": "https://youtu.be/..." }
  activeSessionLogs: {},       // { slotId: [ { weight: "40", reps: "15", done: true }, ... ] }
  exerciseHistory: {},         // { "Nome do Exercicio": { lastWeight: 50, lastReps: 12, maxWeight: 60, updatedAt: "2025-02-20" } }
  deletedWorkoutIds: [],       // Lápides: treinos apagados de propósito (para o merge não os ressuscitar)
  deletedWeightIds: [],        // Lápides: pesagens apagadas de propósito
  completedWorkouts: [],       // [ { id, date, planName, dayTitle, setsDone, totalVolume, duration } ]
  workoutSessionStartTime: null, // Timestamp de quando começou a marcar séries hoje
  reviewTodayAnyway: false,    // Permite espiar o próximo treino mesmo se já malhou hoje
  updatedAtTimestamp: 0        // Para sincronização inteligente com a nuvem
};

// Setter para outros módulos (bindings importados são somente leitura)
export function setAppState(value) {
  appState = value;
}

// Padrão Oficial de Dias de Treino e Descanso de cada PDF (Recalculado dinamicamente se a pessoa faltar!)
// Exemplo Adaptação 01/02 (2 dias): Quinta (Dia 1) -> Sexta (Dia 2) -> Sábado (Descanso) -> Domingo (Dia 1) -> Segunda (Dia 2) -> Terça (Descanso) -> Quarta (Descanso)
