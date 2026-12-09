/**
 * Regras de semanas/sessões de cada ficha e trilha de evolução
 */

/*************************************************************************
 * 1A. REGRAS DE SEMANAS E SESSÕES OBRIGATÓRIAS DE CADA FICHA (EVOLUÇÃO AUTOMÁTICA)
 *************************************************************************/
// Cada módulo tem a quantidade exata de semanas do PDF, quantos treinos por semana e quantas sessões reais concluídas são necessárias para evoluir automaticamente para a próxima ficha!
const MODULE_PROGRESSION_RULES = {
  // Módulos de Adaptação (Misto - 8 Semanas Totais divididas em Parte 1, Parte 2 e Parte 3)
  adapt_01: {
    weeks: 2,
    sessionsPerWeek: 4,
    requiredSessions: 8, // 2 semanas (1ª e 2ª Semana: Dia 1, Dia 2, Descanso, Dia 1, Dia 2) = 8 treinos
    nextModuleByGender: { Masculino: "adapt_02", Feminino: "adapt_02" }
  },
  adapt_02: {
    weeks: 2,
    sessionsPerWeek: 4,
    requiredSessions: 8, // 2 semanas (3ª e 4ª Semana: 4 séries de 15) = 8 treinos
    nextModuleByGender: { Masculino: "adapt_03", Feminino: "adapt_03" }
  },
  adapt_03: {
    weeks: 4,
    sessionsPerWeek: 5,
    requiredSessions: 20, // 4 semanas (5ª a 8ª Semana: ABC 5 a 6x/sem) -> PDF manda ir direto para Iniciante 2!
    nextModuleByGender: { Masculino: "inic_02", Feminino: "fem_inic_02" }
  },

  // Trilha Masculina Oficial
  inic_01: {
    weeks: 4,
    sessionsPerWeek: 5,
    requiredSessions: 20, // 4 semanas (Semanas 1 a 4)
    nextModuleByGender: { Masculino: "inic_02", Feminino: "fem_inic_02" }
  },
  inic_02: {
    weeks: 4,
    sessionsPerWeek: 5,
    requiredSessions: 20, // 4 a 8 semanas (Semanas 5 a 8) -> Avança para Iniciante 03
    nextModuleByGender: { Masculino: "inic_03", Feminino: "fem_inic_03" }
  },
  inic_03: {
    weeks: 8,
    sessionsPerWeek: 5,
    requiredSessions: 40, // 8 semanas (Semanas 9 a 16)
    nextModuleByGender: { Masculino: "inic_08", Feminino: "fem_inic_03" }
  },
  inic_08: {
    weeks: 8,
    sessionsPerWeek: 5,
    requiredSessions: 40, // 8 semanas ABCDE = 40 treinos
    nextModuleByGender: { Masculino: "inter_01", Feminino: "fem_inter_04" }
  },
  inter_01: {
    weeks: 4,
    sessionsPerWeek: 4,
    requiredSessions: 16, // 4 semanas (Semanas 1 a 4)
    nextModuleByGender: { Masculino: "inter_02", Feminino: "fem_inter_04" }
  },
  inter_02: {
    weeks: 4,
    sessionsPerWeek: 4,
    requiredSessions: 16, // 4 semanas (Semanas 5 a 8 - ABCD)
    nextModuleByGender: { Masculino: "inter_04", Feminino: "fem_inter_04" }
  },
  inter_04: {
    weeks: 8,
    sessionsPerWeek: 4,
    requiredSessions: 32, // 8 semanas ABCD = 32 treinos
    nextModuleByGender: { Masculino: "inter_08", Feminino: "fem_avanc_pro" }
  },
  inter_08: {
    weeks: 8,
    sessionsPerWeek: 5,
    requiredSessions: 40, // 8 semanas ABCDE = 40 treinos
    nextModuleByGender: { Masculino: "avanc_pro", Feminino: "fem_avanc_pro" }
  },
  avanc_pro: {
    weeks: 8,
    sessionsPerWeek: 4,
    requiredSessions: 32, // 8 semanas ABCD PRO = 32 treinos por ciclo
    nextModuleByGender: { Masculino: null, Feminino: null }
  },

  // Trilha Feminina Oficial
  fem_inic_01: {
    weeks: 8,
    sessionsPerWeek: 5,
    requiredSessions: 40, // 8 semanas (Mulheres Iniciante 1 Oficial)
    nextModuleByGender: { Masculino: "inic_02", Feminino: "fem_inic_02" }
  },
  fem_inic_02: {
    weeks: 8,
    sessionsPerWeek: 5,
    requiredSessions: 40, // 8 semanas (Mulheres Iniciante 2 Oficial)
    nextModuleByGender: { Masculino: "inic_03", Feminino: "fem_inic_03" }
  },
  fem_inic_03: {
    weeks: 8,
    sessionsPerWeek: 5,
    requiredSessions: 40, // 8 semanas (Mulheres Iniciante 6 Oficial)
    nextModuleByGender: { Masculino: "inter_04", Feminino: "fem_inter_04" }
  },
  fem_inter_04: {
    weeks: 8,
    sessionsPerWeek: 5,
    requiredSessions: 40, // 8 semanas ABCD/ABCDE Feminino
    nextModuleByGender: { Masculino: "avanc_pro", Feminino: "fem_avanc_pro" }
  },
  fem_avanc_pro: {
    weeks: 8,
    sessionsPerWeek: 4,
    requiredSessions: 32, // 8 semanas ABCD PRO = 32 treinos por ciclo
    nextModuleByGender: { Masculino: null, Feminino: null }
  }
};

export function getProgressionRule(planId) {
  return MODULE_PROGRESSION_RULES[planId] || {
    weeks: 4,
    sessionsPerWeek: 4,
    requiredSessions: 16,
    nextModuleByGender: { Masculino: null, Feminino: null }
  };
}

export function getOrderedTrackForGender(gender) {
  if (gender === "Feminino") {
    return ["adapt_01", "adapt_02", "adapt_03", "fem_inic_01", "fem_inic_02", "fem_inic_03", "fem_inter_04", "fem_avanc_pro"];
  }
  return ["adapt_01", "adapt_02", "adapt_03", "inic_01", "inic_02", "inic_03", "inic_08", "inter_01", "inter_02", "inter_04", "inter_08", "avanc_pro"];
}

export function getEntryPlanIdForLevel(gender, level) {
  if (level === "Adaptação") return "adapt_01";
  if (gender === "Feminino") {
    if (level === "Iniciante") return "fem_inic_01";
    if (level === "Intermediário") return "fem_inter_04";
    if (level === "Avançado") return "fem_avanc_pro";
    return "fem_inic_01";
  } else {
    if (level === "Iniciante") return "inic_01";
    if (level === "Intermediário") return "inter_01";
    if (level === "Avançado") return "avanc_pro";
    return "inic_01";
  }
}
