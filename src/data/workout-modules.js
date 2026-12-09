/**
 * Módulos e fichas de treino (WORKOUT_MODULES)
 */

/*************************************************************************
 * 3. ESTRUTURA COMPLETA DE MÓDULOS E FICHAS (100% FIEL AOS PDFs DO DRIVE)
 *************************************************************************/
export const WORKOUT_MODULES = [
  // =====================================================================
  // 1. MÓDULO ADAPTAÇÃO COMPLETO (PARTES 1, 2 E 3 EXATAMENTE COMO NOS PDFs)
  // =====================================================================
  {
    id: "adapt_01",
    gender: "Misto",
    level: "Adaptação",
    name: "Adaptação 01 - Parte 1 (1ª e 2ª Semana) • Oficial",
    duration: "2 Semanas • AB (10 ex. Dia 1 / 12 ex. Dia 2)",
    description: "Ficha oficial Adaptação Parte 1: Dia 1 (Peito, Costas e Bíceps - 10 exercícios) e Dia 2 (Pernas, Ombros e Tríceps - 12 exercícios). Descanso: 1 min entre séries e 2 min entre exercícios.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Peito, Costas, Bíceps & Abdômen (10 Exercícios)",
        notes: "Aquecimento 5 min na esteira • 1 min de intervalo entre as séries e 2 min entre exercícios • Final: 30 min caminhada leve (120 a 140 BPM).",
        exercises: [
          { slotId: "ad1_d1_e1", name: "Flexões de Braço no Solo", muscle: "Peito", rest: 60, technique: "3 séries de 10 repetições • 1 min intervalo", sets: ["10", "10", "10"] },
          { slotId: "ad1_d1_e2", name: "Supino Reto no Smith", muscle: "Peito", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d1_e3", name: "Crucifixo Reto", muscle: "Peito", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d1_e4", name: "Puxador Alto Aberto Pronado", muscle: "Costas", rest: 60, technique: "3 séries de 15 repetições • Pegada pronada", sets: ["15", "15", "15"] },
          { slotId: "ad1_d1_e5", name: "Remada Unilateral", muscle: "Costas", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d1_e6", name: "Remada Baixa c/ Triângulo", muscle: "Costas", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d1_e7", name: "Hiperextensão Lombar", muscle: "Costas", rest: 60, technique: "3 séries de 15 repetições • Fortalecimento lombar", sets: ["15", "15", "15"] },
          { slotId: "ad1_d1_e8", name: "Rosca Direta c/ Barra W", muscle: "Bíceps", rest: 60, technique: "3 séries de 15 repetições • Cotovelos fixos", sets: ["15", "15", "15"] },
          { slotId: "ad1_d1_e9", name: "Rosca Alternada c/ Halter", muscle: "Bíceps", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d1_e10", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "3 séries de 45 segundos cada + 30 min caminhada leve (120-140 BPM)", sets: ["45s", "45s", "45s"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Pernas, Ombros, Tríceps & Abdômen (12 Exercícios)",
        notes: "Aquecimento 5 min na esteira • 1 min de intervalo entre as séries e 2 min entre exercícios • Final: 30 min caminhada leve (120 a 140 BPM).",
        exercises: [
          { slotId: "ad1_d2_e1", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d2_e2", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d2_e3", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d2_e4", name: "Cadeira Adutora", muscle: "Pernas", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d2_e5", name: "Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d2_e6", name: "Panturrilha Sentado", muscle: "Pernas", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d2_e7", name: "Elevação Lateral c/ Halter", muscle: "Ombros", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d2_e8", name: "Elevação Frontal c/ Halter", muscle: "Ombros", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d2_e9", name: "Desenvolvimento Sentado c/ Halter", muscle: "Ombros", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d2_e10", name: "Tríceps Francês Sentado", muscle: "Tríceps", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad1_d2_e11", name: "Tríceps Pulley Inverso", muscle: "Tríceps", rest: 60, technique: "3 séries de 15 repetições • Pegada supinada/inversa na polia", sets: ["15", "15", "15"] },
          { slotId: "ad1_d2_e12", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "3 séries de 45 segundos cada + 30 min caminhada leve (120-140 BPM)", sets: ["45s", "45s", "45s"] }
        ]
      }
    ]
  },
  {
    id: "adapt_02",
    gender: "Misto",
    level: "Adaptação",
    name: "Adaptação 02 - Parte 2 (3ª e 4ª Semana) • Oficial",
    duration: "2 Semanas • AB (4 séries de 15 reps)",
    description: "Ficha oficial Adaptação Parte 2: Volume sobe para 4 séries de 15 repetições, entra Supino Inclinado Smith no Dia 1 e Elevação Pélvica c/ Barra no Dia 2. Cardio sobe para 45 min.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Peito, Costas, Bíceps & Abdômen (10 Exercícios • 4x15)",
        notes: "Seguir na 3ª e 4ª Semana • 4 séries de 15 reps (1 min intervalo) • Final: 45 min caminhada leve (120 a 140 BPM).",
        exercises: [
          { slotId: "ad2_d1_e1", name: "Supino Reto no Smith", muscle: "Peito", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d1_e2", name: "Supino Inclinado no Smith", muscle: "Peito", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d1_e3", name: "Crucifixo Reto", muscle: "Peito", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d1_e4", name: "Puxador Alto Aberto Pronado", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d1_e5", name: "Remada Unilateral", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d1_e6", name: "Remada Baixa c/ Triângulo", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d1_e7", name: "Hiperextensão Lombar", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d1_e8", name: "Rosca Direta c/ Barra W", muscle: "Bíceps", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d1_e9", name: "Rosca Alternada c/ Halter", muscle: "Bíceps", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d1_e10", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "3 séries de 45s cada + 45 min caminhada leve (120-140 BPM)", sets: ["45s", "45s", "45s"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Pernas, Ombros, Tríceps & Abdômen (13 Exercícios • 4x15)",
        notes: "Seguir na 3ª e 4ª Semana • 4 séries de 15 reps (1 min intervalo) • Final: 45 min caminhada leve (120 a 140 BPM).",
        exercises: [
          { slotId: "ad2_d2_e1", name: "Cadeira Adutora", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d2_e2", name: "Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d2_e3", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d2_e4", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d2_e5", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d2_e6", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d2_e7", name: "Panturrilha Sentado", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d2_e8", name: "Elevação Lateral c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d2_e9", name: "Elevação Frontal c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d2_e10", name: "Desenvolvimento Sentado c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d2_e11", name: "Tríceps Francês Sentado", muscle: "Tríceps", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d2_e12", name: "Tríceps Pulley Corda", muscle: "Tríceps", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad2_d2_e13", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada + 45 min caminhada leve (120-140 BPM)", sets: ["60s", "60s", "60s", "60s"] }
        ]
      }
    ]
  },
  {
    id: "adapt_03",
    gender: "Misto",
    level: "Adaptação",
    name: "Adaptação 03 - Parte 3 (5ª, 6ª, 7ª e 8ª Semana) • Oficial",
    duration: "4 Semanas • ABC Completa (11 a 12 ex./dia)",
    description: "Ficha oficial Adaptação Parte 3: Divisão ABC com 11 a 12 exercícios por dia! Ao término desta ficha, o PDF orienta avançar direto para a Ficha Iniciante 2.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Pernas Completo & Abdômen (11 Exercícios)",
        notes: "Aquecimento na esteira 5 min (140 BPM) • 1 min de intervalo entre as séries.",
        exercises: [
          { slotId: "ad3_d1_e1", name: "Cadeira Adutora", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d1_e2", name: "Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d1_e3", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d1_e4", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d1_e5", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d1_e6", name: "Agachamento c/ Bola", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições (ou Agachamento na Polia/Livre)", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d1_e7", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d1_e8", name: "Panturrilha em Pé", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d1_e9", name: "Panturrilha Sentado", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d1_e10", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "ad3_d1_e11", name: "Abdominal Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 20 repetições • 1 min intervalo", sets: ["20", "20", "20"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Peito, Bíceps, Tríceps & Abdômen (12 Exercícios)",
        notes: "1 min de intervalo entre as séries • No final do treino: Cárdio 30 min na esteira (140 a 160 BPM).",
        exercises: [
          { slotId: "ad3_d2_e1", name: "Crucifixo Inclinado c/ Halter", muscle: "Peito", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d2_e2", name: "Supino Inclinado no Smith", muscle: "Peito", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d2_e3", name: "Supino Reto no Smith", muscle: "Peito", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d2_e4", name: "Flexões de Braço no Solo", muscle: "Peito", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d2_e5", name: "Rosca Direta c/ Barra W", muscle: "Bíceps", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d2_e6", name: "Rosca Alternada c/ Halter", muscle: "Bíceps", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d2_e7", name: "Rosca Inversa c/ Barra W", muscle: "Bíceps", rest: 60, technique: "3 séries de 15 repetições • Foco em antebraço", sets: ["15", "15", "15"] },
          { slotId: "ad3_d2_e8", name: "Tríceps Pulley Corda", muscle: "Tríceps", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d2_e9", name: "Tríceps Testa", muscle: "Tríceps", rest: 60, technique: "3 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15"] },
          { slotId: "ad3_d2_e10", name: "Tríceps Francês Sentado", muscle: "Tríceps", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d2_e11", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "ad3_d2_e12", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 20 repetições + Cárdio 30 min (140-160 BPM)", sets: ["20", "20", "20"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Costas, Ombros & Abdômen (12 Exercícios)",
        notes: "1 min de intervalo entre as séries • No final do treino: Cárdio 30 min na esteira (140 a 160 BPM).",
        exercises: [
          { slotId: "ad3_d3_e1", name: "Puxador Alto Aberto Pronado", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d3_e2", name: "Puxador Alto c/ Triângulo", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d3_e3", name: "Remada Curvada Pronada", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d3_e4", name: "Remada Unilateral", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d3_e5", name: "Remada Baixa c/ Triângulo", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d3_e6", name: "Hiperextensão Lombar", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d3_e7", name: "Desenvolvimento Sentado c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d3_e8", name: "Elevação Frontal c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d3_e9", name: "Elevação Lateral c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 15 repetições • 1 min intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d3_e10", name: "Crucifixo Banco Inverso", muscle: "Ombros", rest: 60, technique: "4 séries de 15 repetições • Posterior de ombro", sets: ["15", "15", "15", "15"] },
          { slotId: "ad3_d3_e11", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "ad3_d3_e12", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 20 repetições + Cárdio 30 min (140-160 BPM)", sets: ["20", "20", "20"] }
        ]
      }
    ]
  },

  // =====================================================================
  // 2. MÓDULO INICIANTE (MASCULINO - PARTES 1, 2, 3 E 8)
  // =====================================================================
  {
    id: "inic_01",
    gender: "Masculino",
    level: "Iniciante",
    name: "Iniciante 01 - Parte 1 Masculino (1ª a 4ª Semana) • Oficial",
    duration: "4 Semanas • ABC Completa (11 a 12 ex./dia)",
    description: "Ficha oficial Iniciante 1 - Parte 1 (para quem iniciou direto no módulo Iniciante). Quem veio da Adaptação vai direto para o Iniciante Parte 2.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Pernas & Abdômen (11 Exercícios)",
        notes: "Aquecimento na esteira 5 min • 1 min de intervalo entre as séries.",
        exercises: [
          { slotId: "in1_d1_e1", name: "Cadeira Adutora", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d1_e2", name: "Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d1_e3", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d1_e4", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d1_e5", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d1_e6", name: "Agachamento c/ Bola", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d1_e7", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d1_e8", name: "Panturrilha em Pé", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d1_e9", name: "Panturrilha Sentado", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d1_e10", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "in1_d1_e11", name: "Abdominal Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 20 repetições", sets: ["20", "20", "20"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Peito, Braços & Abdômen (12 Exercícios)",
        notes: "1 min de intervalo entre as séries • No final: Cárdio 30 min na esteira (140 a 160 BPM).",
        exercises: [
          { slotId: "in1_d2_e1", name: "Crucifixo Inclinado c/ Halter", muscle: "Peito", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d2_e2", name: "Supino Inclinado no Smith", muscle: "Peito", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d2_e3", name: "Supino Reto no Smith", muscle: "Peito", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d2_e4", name: "Flexões de Braço no Solo", muscle: "Peito", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d2_e5", name: "Rosca Direta c/ Barra W", muscle: "Bíceps", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d2_e6", name: "Rosca Alternada c/ Halter", muscle: "Bíceps", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d2_e7", name: "Rosca Inversa c/ Barra W", muscle: "Bíceps", rest: 60, technique: "3 séries de 15 repetições", sets: ["15", "15", "15"] },
          { slotId: "in1_d2_e8", name: "Tríceps Pulley Corda", muscle: "Tríceps", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d2_e9", name: "Tríceps Testa", muscle: "Tríceps", rest: 60, technique: "3 séries de 15 repetições", sets: ["15", "15", "15"] },
          { slotId: "in1_d2_e10", name: "Tríceps Francês Sentado", muscle: "Tríceps", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d2_e11", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "in1_d2_e12", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 20 repetições + Cárdio 30 min", sets: ["20", "20", "20"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Costas, Ombros & Abdômen (12 Exercícios)",
        notes: "1 min de intervalo entre as séries • No final: Cárdio 30 min na esteira (140 a 160 BPM).",
        exercises: [
          { slotId: "in1_d3_e1", name: "Puxador Alto Aberto Pronado", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d3_e2", name: "Puxador Alto c/ Triângulo", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d3_e3", name: "Remada Curvada Pronada", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d3_e4", name: "Remada Unilateral", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d3_e5", name: "Remada Baixa c/ Triângulo", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d3_e6", name: "Hiperextensão Lombar", muscle: "Costas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d3_e7", name: "Desenvolvimento Sentado c/ Halter", muscle: "Ombros", rest: 60, technique: "3 séries de 15 repetições", sets: ["15", "15", "15"] },
          { slotId: "in1_d3_e8", name: "Elevação Frontal c/ Halter", muscle: "Ombros", rest: 60, technique: "3 séries de 15 repetições", sets: ["15", "15", "15"] },
          { slotId: "in1_d3_e9", name: "Elevação Lateral c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d3_e10", name: "Crucifixo Máquina Inverso", muscle: "Ombros", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in1_d3_e11", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "in1_d3_e12", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 20 repetições + Cárdio 30 min", sets: ["20", "20", "20"] }
        ]
      }
    ]
  },
  {
    id: "inic_02",
    gender: "Masculino",
    level: "Iniciante",
    name: "Iniciante 02 - Parte 2 Masculino (5ª a 8ª Semana) • Oficial",
    duration: "4 a 8 Semanas • ABC Pirâmide (13 ex./dia)",
    description: "Ficha oficial Iniciante 1 - Parte 2: Pirâmide de repetições (15 a 10 reps), 5 séries nos exercícios chave de perna, Paralelas, Rosca Scott, Encolhimento e 3 exercícios de panturrilha.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Pernas & Abdômen (13 Exercícios)",
        notes: "Aquecimento 5 min na esteira • 1 min entre as séries e 2 min entre os exercícios.",
        exercises: [
          { slotId: "in2_d1_e1", name: "Cadeira Adutora", muscle: "Pernas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "in2_d1_e2", name: "Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "in2_d1_e3", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 60, technique: "5 séries: 2x15 + 3x12", sets: ["15", "15", "12", "12", "12"] },
          { slotId: "in2_d1_e4", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "in2_d1_e5", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "5 séries: 2x15 + 3x12", sets: ["15", "15", "12", "12", "12"] },
          { slotId: "in2_d1_e6", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 60, technique: "5 séries: 2x15 + 2x12 + 1x10", sets: ["15", "15", "12", "12", "10"] },
          { slotId: "in2_d1_e7", name: "Agachamento no Smith", muscle: "Pernas", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "in2_d1_e8", name: "Panturrilha em Pé", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in2_d1_e9", name: "Panturrilha Sentado", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in2_d1_e10", name: "Panturrilha no Leg Press", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in2_d1_e11", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "in2_d1_e12", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 30 repetições", sets: ["30", "30", "30"] },
          { slotId: "in2_d1_e13", name: "Abdominal Inferior Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 20 repetições", sets: ["20", "20", "20"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Peito, Braços & Abdômen (13 Exercícios)",
        notes: "Descanso 45s a 60s entre as séries e 2 min entre exercícios • Final: Cárdio 30 min (140-160 BPM).",
        exercises: [
          { slotId: "in2_d2_e1", name: "Crucifixo Inclinado c/ Halter", muscle: "Peito", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "in2_d2_e2", name: "Supino Inclinado no Smith", muscle: "Peito", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "in2_d2_e3", name: "Supino Reto no Smith", muscle: "Peito", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "in2_d2_e4", name: "Paralelas", muscle: "Peito", rest: 60, technique: "4 séries de 8 repetições", sets: ["8", "8", "8", "8"] },
          { slotId: "in2_d2_e5", name: "Rosca Direta c/ Barra W", muscle: "Bíceps", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "in2_d2_e6", name: "Rosca Scott Máquina", muscle: "Bíceps", rest: 60, technique: "4 séries de 10 repetições", sets: ["10", "10", "10", "10"] },
          { slotId: "in2_d2_e7", name: "Rosca Alternada em Pé c/ Isometria", muscle: "Bíceps", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "in2_d2_e8", name: "Rosca Inversa c/ Barra W", muscle: "Bíceps", rest: 60, technique: "2 séries de 12 repetições", sets: ["12", "12"] },
          { slotId: "in2_d2_e9", name: "Tríceps Pulley Corda", muscle: "Tríceps", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "in2_d2_e10", name: "Tríceps Testa", muscle: "Tríceps", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "in2_d2_e11", name: "Tríceps Francês Sentado", muscle: "Tríceps", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "in2_d2_e12", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "in2_d2_e13", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 20 repetições + Cárdio 30 min", sets: ["20", "20", "20"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Costas, Ombros, Trapézio & Abdômen (13 Exercícios)",
        notes: "Descanso 45s a 60s entre as séries • Final: Cárdio 30 min na esteira (140 a 160 BPM).",
        exercises: [
          { slotId: "in2_d3_e1", name: "Puxador Alto Aberto Pronado", muscle: "Costas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "in2_d3_e2", name: "Puxador Alto c/ Triângulo", muscle: "Costas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "in2_d3_e3", name: "Remada Curvada Pronada", muscle: "Costas", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "in2_d3_e4", name: "Remada Unilateral", muscle: "Costas", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "in2_d3_e5", name: "Remada Baixa c/ Triângulo", muscle: "Costas", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "in2_d3_e6", name: "Hiperextensão Lombar", muscle: "Costas", rest: 60, technique: "4 séries de 20 repetições", sets: ["20", "20", "20", "20"] },
          { slotId: "in2_d3_e7", name: "Desenvolvimento Sentado c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "in2_d3_e8", name: "Elevação Frontal c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "in2_d3_e9", name: "Elevação Lateral c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "in2_d3_e10", name: "Crucifixo Máquina Inverso", muscle: "Ombros", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "in2_d3_e11", name: "Encolhimento c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 13 repetições", sets: ["13", "13", "13", "13"] },
          { slotId: "in2_d3_e12", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "in2_d3_e13", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 20 repetições + Cárdio 30 min", sets: ["20", "20", "20"] }
        ]
      }
    ]
  },
  {
    id: "inic_03",
    gender: "Masculino",
    level: "Iniciante",
    name: "Iniciante 03 Masculino (Semanas 9 a 16) • Oficial",
    duration: "8 Semanas • ABC c/ Bi-Sets e Drop-Sets",
    description: "Ficha clássica do Projeto 60 Dias com introdução de Bi-Sets (+), Drop-Sets decrescentes (10-10-10) e pirâmides de carga.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Pernas Completo & Abdômen",
        notes: "Aquecimento 5 min na esteira • Atenção aos Bi-sets e Drop-sets (10-10-10 na última série).",
        exercises: [
          { slotId: "in3_d1_e1", name: "Cadeira Adutora + Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "BI-SET (+): Fazer um seguido do outro sem descanso", sets: ["15+15", "15+15", "12+12", "12+12"] },
          { slotId: "in3_d1_e2", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 75, technique: "DROP-SET na última série (10-10-10 reduzindo carga)", sets: ["12", "12", "12", "Drop 10-10-10"] },
          { slotId: "in3_d1_e3", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "6 séries em pirâmide crescente de carga", sets: ["15", "15", "12", "12", "10", "10"] },
          { slotId: "in3_d1_e4", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "DROP-SET na última série (10-10-10)", sets: ["12", "12", "12", "Drop 10-10-10"] },
          { slotId: "in3_d1_e5", name: "Avanço no Smith", muscle: "Pernas", rest: 90, technique: "Passada firme, foco em quadríceps e glúteo", sets: ["12", "12", "10", "10"] },
          { slotId: "in3_d1_e6", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 90, technique: "6 séries pesadas com progressão", sets: ["15", "15", "12", "12", "10", "10"] },
          { slotId: "in3_d1_e7", name: "Panturrilha em Pé", muscle: "Pernas", rest: 45, technique: "6 séries até queimar", sets: ["15", "15", "15", "15", "15", "15"] },
          { slotId: "in3_d1_e8", name: "Panturrilha no Leg Press", muscle: "Pernas", rest: 45, technique: "Sem roubar no tornozelo", sets: ["15", "15", "15", "15", "15", "15"] },
          { slotId: "in3_d1_e9", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "Isometria de 2 minutos por série", sets: ["2 min", "2 min", "2 min"] },
          { slotId: "in3_d1_e10", name: "Abdominal Crunch c/ Peso", muscle: "Abdômen", rest: 45, technique: "3 séries de 30 repetições", sets: ["30", "30", "30"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Peito, Braços (Bi-Sets) & Abdômen",
        notes: "Aquecer manguito • Braços em super-séries (Bi-set) • Cardio final 30 min (140-160 BPM).",
        exercises: [
          { slotId: "in3_d2_e1", name: "Supino Inclinado no Smith", muscle: "Peito", rest: 75, technique: "Pirâmide de 5 séries aumentando carga", sets: ["15", "15", "12", "10", "8"] },
          { slotId: "in3_d2_e2", name: "Supino Reto c/ Halter", muscle: "Peito", rest: 75, technique: "Amplitude máxima no peitoral", sets: ["12", "12", "10", "10"] },
          { slotId: "in3_d2_e3", name: "Crucifixo Reto c/ Halter", muscle: "Peito", rest: 60, technique: "Cotovelos semi-flexionados", sets: ["12", "12", "12", "12"] },
          { slotId: "in3_d2_e4", name: "Paralelas", muscle: "Peito", rest: 75, technique: "Inclinar tronco p/ frente (ou máquina assistida)", sets: ["10", "10", "10", "10"] },
          { slotId: "in3_d2_e5", name: "Rosca Scott Máquina + Tríceps Pulley Barra W", muscle: "Bíceps", rest: 60, technique: "BI-SET (+): Bíceps (12,12,10,10) + Tríceps (4x10)", sets: ["12+10", "12+10", "10+10", "10+10"] },
          { slotId: "in3_d2_e6", name: "Rosca Alternada c/ Isometria + Tríceps Francês Sentado", muscle: "Bíceps", rest: 60, technique: "BI-SET (+): Segura 1 braço em 90° enquanto o outro faz + Francês", sets: ["10+12", "10+12", "10+12", "10+12"] },
          { slotId: "in3_d2_e7", name: "Rosca Concentrada", muscle: "Bíceps", rest: 60, technique: "Pico de contração", sets: ["12", "12", "12", "12"] },
          { slotId: "in3_d2_e8", name: "Rosca Inversa Barra W", muscle: "Bíceps", rest: 45, technique: "Foco em antebraço e braquiorradial", sets: ["15", "15", "15"] },
          { slotId: "in3_d2_e9", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "2 minutos de isometria", sets: ["2 min", "2 min", "2 min"] },
          { slotId: "in3_d2_e10", name: "Abdominal Crunch c/ Peso", muscle: "Abdômen", rest: 45, technique: "3x30 repetições + Cardio 30 min", sets: ["30", "30", "30"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Costas, Ombros & Abdômen",
        notes: "Foco em expansão dorsal e arredondamento de deltoides • Cardio 30 min após o treino.",
        exercises: [
          { slotId: "in3_d3_e1", name: "Pulldown c/ Corda", muscle: "Costas", rest: 60, technique: "Ativação de grande dorsal", sets: ["15", "15", "15", "15"] },
          { slotId: "in3_d3_e2", name: "Puxador Alto Aberto Pronado", muscle: "Costas", rest: 75, technique: "Progredir carga nas séries de 10", sets: ["12", "12", "10", "10"] },
          { slotId: "in3_d3_e3", name: "Puxador Alto Fechado Supinado", muscle: "Costas", rest: 75, technique: "Pegada supinada na largura dos ombros", sets: ["12", "12", "10", "10"] },
          { slotId: "in3_d3_e4", name: "Remada Curvada c/ Halteres", muscle: "Costas", rest: 75, technique: "Tronco firme a 45°", sets: ["12", "12", "10", "10"] },
          { slotId: "in3_d3_e5", name: "Remada Baixa c/ Triângulo", muscle: "Costas", rest: 75, technique: "Alongar à frente e contrair atrás", sets: ["12", "12", "10", "10"] },
          { slotId: "in3_d3_e6", name: "Hiperextensão Lombar", muscle: "Costas", rest: 60, technique: "Fortalecimento de eretores da espinha", sets: ["20", "20", "20", "20"] },
          { slotId: "in3_d3_e7", name: "Desenvolvimento c/ Halteres", muscle: "Ombros", rest: 75, technique: "Sentado banco 90°", sets: ["12", "12", "10", "10"] },
          { slotId: "in3_d3_e8", name: "Elevação Lateral c/ Halter", muscle: "Ombros", rest: 60, technique: "DROP-SET na última série (10-10-10)", sets: ["12", "12", "12", "Drop 10-10-10"] },
          { slotId: "in3_d3_e9", name: "Crucifixo Máquina Inverso", muscle: "Ombros", rest: 60, technique: "Deltoide posterior isolado", sets: ["15", "15", "15", "15"] },
          { slotId: "in3_d3_e10", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "3x 2 minutos + Abdominal Crunch 3x30", sets: ["2 min", "2 min", "2 min"] }
        ]
      }
    ]
  },
  {
    id: "inic_08",
    gender: "Masculino",
    level: "Iniciante",
    name: "Iniciante 08 Masculino (8 Semanas • Com Drop-Sets)",
    duration: "8 Semanas • Divisão ABCDE (5 Dias)",
    description: "Transição para o nível Intermediário com divisão em 5 dias, Terra, Drop-sets (8-8-8) e dia focado em Panturrilhas/Cardio e Pontos Fracos.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Pernas & Panturrilhas (Intensivo)",
        notes: "Drop-sets decrescentes (8-8-8) nas últimas séries dos isoladores.",
        exercises: [
          { slotId: "in8_d1_e1", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "DROP-SET na última (8-8-8)", sets: ["15", "12", "10", "Drop 8-8-8"] },
          { slotId: "in8_d1_e2", name: "Agachamento Livre", muscle: "Pernas", rest: 90, technique: "Progressão de carga", sets: ["12", "12", "10", "8"] },
          { slotId: "in8_d1_e3", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 90, technique: "Amplitude máxima", sets: ["15", "12", "10", "10"] },
          { slotId: "in8_d1_e4", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "DROP-SET na última (8-8-8)", sets: ["12", "12", "10", "Drop 8-8-8"] },
          { slotId: "in8_d1_e5", name: "Stiff c/ Barra", muscle: "Pernas", rest: 75, technique: "Alongar posteriores", sets: ["12", "12", "10", "10"] },
          { slotId: "in8_d1_e6", name: "Panturrilha em Pé", muscle: "Pernas", rest: 45, technique: "6 séries pesadas", sets: ["15", "15", "15", "12", "12", "12"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Peito, Braços & Abdômen (Bi-Sets + Drops)",
        notes: "Alta densidade sanguínea no tronco e braços.",
        exercises: [
          { slotId: "in8_d2_e1", name: "Supino Inclinado c/ Halter", muscle: "Peito", rest: 75, technique: "DROP-SET na última série", sets: ["12", "10", "10", "Drop 8-8-8"] },
          { slotId: "in8_d2_e2", name: "Supino Reto", muscle: "Peito", rest: 75, technique: "Carga progressiva", sets: ["12", "10", "8", "8"] },
          { slotId: "in8_d2_e3", name: "Crossover", muscle: "Peito", rest: 60, technique: "Pico de contração 2s", sets: ["15", "15", "12", "12"] },
          { slotId: "in8_d2_e4", name: "Rosca Direta", muscle: "Bíceps", rest: 60, technique: "DROP-SET na 4ª série", sets: ["12", "10", "10", "Drop 8-8-8"] },
          { slotId: "in8_d2_e5", name: "Tríceps Testa", muscle: "Tríceps", rest: 60, technique: "Com barra W ou na polia", sets: ["12", "10", "10", "10"] },
          { slotId: "in8_d2_e6", name: "Tríceps Na polia", muscle: "Tríceps", rest: 60, technique: "DROP-SET na última (8-8-8)", sets: ["12", "12", "10", "Drop 8-8-8"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Panturrilhas + Abdômen + Cardio (Recuperação Ativa)",
        notes: "Foco em panturrilhas de alta frequência, core e 45 min de cardio (140-160 BPM).",
        exercises: [
          { slotId: "in8_d3_e1", name: "Panturrilha em Pé", muscle: "Pernas", rest: 45, technique: "2s de isometria no topo", sets: ["15", "15", "15", "15", "15", "15"] },
          { slotId: "in8_d3_e2", name: "Panturrilha Sentado", muscle: "Pernas", rest: 45, technique: "Foco no músculo sóleo", sets: ["15", "15", "15", "15", "15", "15"] },
          { slotId: "in8_d3_e3", name: "Abdominal na Polia", muscle: "Abdômen", rest: 45, technique: "Carga progressiva na polia alta", sets: ["20", "20", "15", "15"] },
          { slotId: "in8_d3_e4", name: "Abdominal Oblíquo na Polia", muscle: "Abdômen", rest: 45, technique: "15 reps cada lado", sets: ["15", "15", "15", "15"] }
        ]
      },
      {
        id: "d4",
        label: "Dia 4",
        title: "Costas, Posterior de Ombro & Levantamento Terra",
        notes: "Dia de densidade dorsal com Levantamento Terra.",
        exercises: [
          { slotId: "in8_d4_e1", name: "Levantamento Terra", muscle: "Costas", rest: 120, technique: "Coluna neutra, explosão na subida", sets: ["12", "10", "8", "8"] },
          { slotId: "in8_d4_e2", name: "Pulley Frente", muscle: "Costas", rest: 75, technique: "DROP-SET na última série", sets: ["12", "12", "10", "Drop 8-8-8"] },
          { slotId: "in8_d4_e3", name: "Remada Cavalinho", muscle: "Costas", rest: 75, technique: "Pegada fechada ou pronada", sets: ["12", "10", "10", "8"] },
          { slotId: "in8_d4_e4", name: "Remada Serrote", muscle: "Costas", rest: 60, technique: "Alongar bem embaixo", sets: ["12", "12", "10", "10"] },
          { slotId: "in8_d4_e5", name: "Facepull", muscle: "Ombros", rest: 60, technique: "Foco em posterior de ombro e trapézio", sets: ["15", "15", "12", "12"] }
        ]
      },
      {
        id: "d5",
        label: "Dia 5",
        title: "Ombros Completos & Pontos Fracos",
        notes: "Construção 3D de deltoides e estímulo metabólico em pontos fracos.",
        exercises: [
          { slotId: "in8_d5_e1", name: "Desenvolvimento c/ Halteres", muscle: "Ombros", rest: 75, technique: "Carga máxima com boa forma", sets: ["12", "10", "10", "8"] },
          { slotId: "in8_d5_e2", name: "Elevação Lateral", muscle: "Ombros", rest: 60, technique: "DROP-SET triplo na última (8-8-8)", sets: ["15", "12", "12", "Drop 8-8-8"] },
          { slotId: "in8_d5_e3", name: "Elevação Frontal Na polia", muscle: "Ombros", rest: 60, technique: "Tensão contínua no cabo", sets: ["12", "12", "12", "12"] },
          { slotId: "in8_d5_e4", name: "Crucifixo Inverso Unilateral", muscle: "Ombros", rest: 60, technique: "Sem descanso entre os lados", sets: ["15", "15", "12", "12"] },
          { slotId: "in8_d5_e5", name: "Encolhimento", muscle: "Ombros", rest: 60, technique: "2s de pico de contração em cima", sets: ["15", "15", "12", "12"] }
        ]
      }
    ]
  },

  // =====================================================================
  // 3. MÓDULO INTERMEDIÁRIO (MASCULINO - PARTES 1, 2, 4 E 8 OFICIAIS)
  // =====================================================================
  {
    id: "inter_01",
    gender: "Masculino",
    level: "Intermediário",
    name: "Intermediário 01 - Parte 1 Masculino (1ª a 4ª Semana) • Oficial",
    duration: "4 Semanas • ABC Completa (13 ex./dia)",
    description: "Ficha oficial Intermediário 1 (Semanas 1 a 4): 13 exercícios por sessão, 5 séries nos exercícios básicos de perna e 4 séries nos de tronco/braços.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Pernas Completo & Abdômen (13 Exercícios)",
        notes: "Aquecimento 5 min na esteira • 1 min de intervalo entre as séries.",
        exercises: [
          { slotId: "it1_d1_e1", name: "Cadeira Adutora", muscle: "Pernas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it1_d1_e2", name: "Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it1_d1_e3", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 60, technique: "5 séries: 2x15 + 3x12", sets: ["15", "15", "12", "12", "12"] },
          { slotId: "it1_d1_e4", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it1_d1_e5", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "5 séries: 2x15 + 3x12", sets: ["15", "15", "12", "12", "12"] },
          { slotId: "it1_d1_e6", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 60, technique: "5 séries: 2x15 + 2x12 + 1x10", sets: ["15", "15", "12", "12", "10"] },
          { slotId: "it1_d1_e7", name: "Agachamento no Smith", muscle: "Pernas", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it1_d1_e8", name: "Panturrilha em Pé", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "it1_d1_e9", name: "Panturrilha Sentado", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "it1_d1_e10", name: "Panturrilha no Leg Press", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "it1_d1_e11", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "it1_d1_e12", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 30 repetições", sets: ["30", "30", "30"] },
          { slotId: "it1_d1_e13", name: "Abdominal Inferior Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 20 repetições", sets: ["20", "20", "20"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Peito, Bíceps, Tríceps & Abdômen (13 Exercícios)",
        notes: "1 min de intervalo entre as séries • Final: Cárdio 30 min.",
        exercises: [
          { slotId: "it1_d2_e1", name: "Crucifixo Inclinado c/ Halter", muscle: "Peito", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it1_d2_e2", name: "Supino Inclinado no Smith", muscle: "Peito", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it1_d2_e3", name: "Supino Reto no Smith", muscle: "Peito", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it1_d2_e4", name: "Paralelas", muscle: "Peito", rest: 60, technique: "4 séries de 8 repetições", sets: ["8", "8", "8", "8"] },
          { slotId: "it1_d2_e5", name: "Rosca Direta c/ Barra W", muscle: "Bíceps", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it1_d2_e6", name: "Rosca Scott Máquina", muscle: "Bíceps", rest: 60, technique: "4 séries de 10 repetições", sets: ["10", "10", "10", "10"] },
          { slotId: "it1_d2_e7", name: "Rosca Alternada em Pé c/ Isometria", muscle: "Bíceps", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "it1_d2_e8", name: "Rosca Inversa c/ Barra W", muscle: "Bíceps", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "it1_d2_e9", name: "Tríceps Pulley Corda", muscle: "Tríceps", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it1_d2_e10", name: "Tríceps Testa", muscle: "Tríceps", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "it1_d2_e11", name: "Tríceps Francês Sentado", muscle: "Tríceps", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "it1_d2_e12", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "it1_d2_e13", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 20 repetições + Cárdio 30 min", sets: ["20", "20", "20"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Costas, Ombros, Trapézio & Abdômen (13 Exercícios)",
        notes: "1 min de intervalo entre as séries • Final: Cárdio 30 min na esteira (140 a 160 BPM).",
        exercises: [
          { slotId: "it1_d3_e1", name: "Puxador Alto Aberto Pronado", muscle: "Costas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it1_d3_e2", name: "Puxador Alto c/ Triângulo", muscle: "Costas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it1_d3_e3", name: "Remada Curvada Pronada", muscle: "Costas", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it1_d3_e4", name: "Remada Unilateral", muscle: "Costas", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "it1_d3_e5", name: "Remada Baixa c/ Triângulo", muscle: "Costas", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it1_d3_e6", name: "Hiperextensão Lombar", muscle: "Costas", rest: 60, technique: "3 séries de 20 repetições", sets: ["20", "20", "20"] },
          { slotId: "it1_d3_e7", name: "Desenvolvimento Sentado c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it1_d3_e8", name: "Elevação Frontal c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "it1_d3_e9", name: "Elevação Lateral c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "it1_d3_e10", name: "Crucifixo Máquina Inverso", muscle: "Ombros", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it1_d3_e11", name: "Encolhimento c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 13 repetições", sets: ["13", "13", "13", "13"] },
          { slotId: "it1_d3_e12", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "it1_d3_e13", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 20 repetições + Cárdio 30 min", sets: ["20", "20", "20"] }
        ]
      }
    ]
  },
  {
    id: "inter_02",
    gender: "Masculino",
    level: "Intermediário",
    name: "Intermediário 02 - Parte 2 Masculino (5ª a 8ª Semana) • Oficial",
    duration: "4 Semanas • ABCD (Barra Fixa, Terra, Pulôver)",
    description: "Ficha oficial Intermediário 2 (Semanas 5 a 8): Divisão ABCD de 4 dias com intervalos de 30s na Adutora/Abdutora/Extensora e 2 min nos básicos pesados.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Pernas Completo (11 Exercícios)",
        notes: "Aquecimento 5 min na esteira • Atenção aos intervalos de 30s nos isoladores e 120s nos básicos.",
        exercises: [
          { slotId: "it2_d1_e1", name: "Cadeira Adutora", muscle: "Pernas", rest: 30, technique: "5 séries de 10 repetições • Intervalo curto de 30s!", sets: ["10", "10", "10", "10", "10"] },
          { slotId: "it2_d1_e2", name: "Cadeira Abdutora", muscle: "Pernas", rest: 30, technique: "5 séries de 10 repetições • Intervalo curto de 30s!", sets: ["10", "10", "10", "10", "10"] },
          { slotId: "it2_d1_e3", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 60, technique: "5 séries: 2x15 + 2x12 + 1x10", sets: ["15", "15", "12", "12", "10"] },
          { slotId: "it2_d1_e4", name: "Cadeira Extensora", muscle: "Pernas", rest: 30, technique: "4 séries: 2x15 + 2x12 • Intervalo curto de 30s!", sets: ["15", "15", "12", "12"] },
          { slotId: "it2_d1_e5", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it2_d1_e6", name: "Avanço no Smith", muscle: "Pernas", rest: 120, technique: "4 séries de 14 repetições • 2 min intervalo", sets: ["14", "14", "14", "14"] },
          { slotId: "it2_d1_e7", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 120, technique: "5 séries: 2x15 + 2x12 + 1x10 • 2 min intervalo", sets: ["15", "15", "12", "12", "10"] },
          { slotId: "it2_d1_e8", name: "Agachamento no Smith", muscle: "Pernas", rest: 120, technique: "4 séries: 2x12 + 2x10 • 2 min intervalo", sets: ["12", "12", "10", "10"] },
          { slotId: "it2_d1_e9", name: "Panturrilha em Pé", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "it2_d1_e10", name: "Panturrilha Sentado", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "it2_d1_e11", name: "Panturrilha no Leg Press", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Peito, Tríceps & Abdômen (11 Exercícios)",
        notes: "1 min de intervalo entre as séries • Final: Cárdio 30 min.",
        exercises: [
          { slotId: "it2_d2_e1", name: "Crucifixo Inclinado c/ Halter", muscle: "Peito", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it2_d2_e2", name: "Supino Inclinado c/ Halter", muscle: "Peito", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it2_d2_e3", name: "Supino Reto no Smith", muscle: "Peito", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it2_d2_e4", name: "Pulôver", muscle: "Peito", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "it2_d2_e5", name: "Crossover", muscle: "Peito", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "it2_d2_e6", name: "Tríceps Pulley Barra Reta Pronada", muscle: "Tríceps", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it2_d2_e7", name: "Tríceps Pulley Corda", muscle: "Tríceps", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it2_d2_e8", name: "Tríceps Testa", muscle: "Tríceps", rest: 60, technique: "4 séries de 12 repetições c/ Barra W", sets: ["12", "12", "12", "12"] },
          { slotId: "it2_d2_e9", name: "Tríceps Francês Sentado", muscle: "Tríceps", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "it2_d2_e10", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "it2_d2_e11", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 20 repetições + Cárdio 30 min", sets: ["20", "20", "20"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Costas Completo & Levantamento Terra (8 Exercícios)",
        notes: "1 min de intervalo entre as séries • Final: Cárdio 30 min.",
        exercises: [
          { slotId: "it2_d3_e1", name: "Barra Fixa", muscle: "Costas", rest: 60, technique: "4 séries de 10 repetições (puxada ao peito)", sets: ["10", "10", "10", "10"] },
          { slotId: "it2_d3_e2", name: "Puxador Alto Fechado Supinado", muscle: "Costas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it2_d3_e3", name: "Puxador Alto c/ Triângulo", muscle: "Costas", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it2_d3_e4", name: "Remada Curvada Pronada", muscle: "Costas", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it2_d3_e5", name: "Remada Unilateral", muscle: "Costas", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "it2_d3_e6", name: "Remada Baixa c/ Triângulo", muscle: "Costas", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it2_d3_e7", name: "Levantamento Terra", muscle: "Costas", rest: 60, technique: "4 séries de 8 repetições", sets: ["8", "8", "8", "8"] },
          { slotId: "it2_d3_e8", name: "Hiperextensão Lombar", muscle: "Costas", rest: 60, technique: "4 séries de 20 repetições + Cárdio 30 min", sets: ["20", "20", "20", "20"] }
        ]
      },
      {
        id: "d4",
        label: "Dia 4",
        title: "Ombros, Trapézio, Bíceps & Abdômen (11 Exercícios)",
        notes: "1 min de intervalo entre as séries • Final: Cárdio 30 min.",
        exercises: [
          { slotId: "it2_d4_e1", name: "Elevação Lateral c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it2_d4_e2", name: "Desenvolvimento Sentado c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it2_d4_e3", name: "Elevação Frontal c/ Barra Pronada", muscle: "Ombros", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "it2_d4_e4", name: "Crucifixo Máquina Inverso", muscle: "Ombros", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it2_d4_e5", name: "Encolhimento c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "it2_d4_e6", name: "Rosca Direta c/ Barra W", muscle: "Bíceps", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it2_d4_e7", name: "Rosca Scott Máquina", muscle: "Bíceps", rest: 60, technique: "4 séries de 10 repetições", sets: ["10", "10", "10", "10"] },
          { slotId: "it2_d4_e8", name: "Rosca Alternada em Pé c/ Isometria", muscle: "Bíceps", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "it2_d4_e9", name: "Rosca Inversa c/ Barra W", muscle: "Bíceps", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it2_d4_e10", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "it2_d4_e11", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "4 séries de 20 repetições + Cárdio 30 min", sets: ["20", "20", "20", "20"] }
        ]
      }
    ]
  },
  {
    id: "inter_04",
    gender: "Masculino",
    level: "Intermediário",
    name: "Intermediário 04 Masculino (8 Semanas • Isometria) • Oficial",
    duration: "8 Semanas • Divisão ABCD",
    description: "Ficha oficial detalhada com picos de contração isométrica de 3s, divisão de posteriores de coxa no Dia 3 e alto volume de panturrilhas/abdômen.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Pernas Completo (Ênfase Quadríceps, Adutores & Glúteos)",
        notes: "Respeitar rigorosamente os tempos de descanso (60s isoladores / 120s compostos pesados) e os 3s de isometria na Extensora.",
        exercises: [
          { slotId: "it4_d1_e1", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 60, technique: "5 séries: 2x15 + 3x12 (subindo carga)", sets: ["15", "15", "12", "12", "12"] },
          { slotId: "it4_d1_e2", name: "Cadeira Adutora", muscle: "Pernas", rest: 60, technique: "5 séries de 15 repetições controladas", sets: ["15", "15", "15", "15", "15"] },
          { slotId: "it4_d1_e3", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it4_d1_e4", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "ISOMETRIA: 3 segundos de isometria no pico de contração em TODAS as repetições!", sets: ["15 (3s iso)", "15 (3s iso)", "15 (3s iso)", "15 (3s iso)"] },
          { slotId: "it4_d1_e5", name: "Avanço no Smith", muscle: "Pernas", rest: 120, technique: "120s de descanso • 4x12 cada perna", sets: ["12", "12", "12", "12"] },
          { slotId: "it4_d1_e6", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 120, technique: "5 séries pesadas: 2x15 + 3x12 (120s descanso)", sets: ["15", "15", "12", "12", "12"] },
          { slotId: "it4_d1_e7", name: "Agachamento no Smith", muscle: "Pernas", rest: 120, technique: "5 séries: 2x12 + 3x10 (120s descanso)", sets: ["12", "12", "10", "10", "10"] },
          { slotId: "it4_d1_e8", name: "Panturrilha em Pé", muscle: "Pernas", rest: 60, technique: "6 séries de 15 repetições", sets: ["15", "15", "15", "15", "15", "15"] },
          { slotId: "it4_d1_e9", name: "Panturrilha Sentado", muscle: "Pernas", rest: 60, technique: "6 séries de 15 repetições", sets: ["15", "15", "15", "15", "15", "15"] },
          { slotId: "it4_d1_e10", name: "Panturrilha no Leg Press", muscle: "Pernas", rest: 60, technique: "4 séries finais de 15 repetições", sets: ["15", "15", "15", "15"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Peito, Tríceps & Abdômen",
        notes: "Pré-exaustão no cabo + força bruta com halteres no Supino Inclinado (até 8 reps).",
        exercises: [
          { slotId: "it4_d2_e1", name: "Crucifixo Inclinado Cabo", muscle: "Peito", rest: 60, technique: "Pré-exaustão do peitoral superior na polia baixa", sets: ["12", "12", "12", "12"] },
          { slotId: "it4_d2_e2", name: "Supino Inclinado c/ Halter", muscle: "Peito", rest: 90, technique: "5 séries: 2x10 + 3x8 (carga alta com controle)", sets: ["10", "10", "8", "8", "8"] },
          { slotId: "it4_d2_e3", name: "Supino Reto c/ Halter", muscle: "Peito", rest: 75, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it4_d2_e4", name: "Crossover", muscle: "Peito", rest: 60, technique: "4x15 bombeando sangue no peitoral", sets: ["15", "15", "15", "15"] },
          { slotId: "it4_d2_e5", name: "Paralelas", muscle: "Peito", rest: 75, technique: "4x10 (foco peitoral inferior e tríceps)", sets: ["10", "10", "10", "10"] },
          { slotId: "it4_d2_e6", name: "Tríceps Testa c/ Corda em Pé", muscle: "Tríceps", rest: 60, technique: "Na polia alta, estendendo à frente da testa", sets: ["12", "12", "12", "12"] },
          { slotId: "it4_d2_e7", name: "Tríceps Francês Unilateral Sentado c/ Halter", muscle: "Tríceps", rest: 60, technique: "Máximo alongamento da cabeça longa", sets: ["12", "12", "12", "12"] },
          { slotId: "it4_d2_e8", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 2 minutos", sets: ["2 min", "2 min", "2 min", "2 min"] },
          { slotId: "it4_d2_e9", name: "Abdominal Canivete", muscle: "Abdômen", rest: 30, technique: "10 séries de 15 repetições (descanso curto 30s)", sets: ["15", "15", "15", "15", "15", "15", "15", "15", "15", "15"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Costas, Femorais (Posteriores) & Panturrilha",
        notes: "Combinação estratégica de Costas + Posteriores de coxa com 3s de isometria na Mesa Flexora.",
        exercises: [
          { slotId: "it4_d3_e1", name: "Remada Curvada Supinada Barra W", muscle: "Costas", rest: 75, technique: "4 séries: 2x12 + 2x10 (puxar na linha da cintura)", sets: ["12", "12", "10", "10"] },
          { slotId: "it4_d3_e2", name: "Remada Unilateral c/ Halter", muscle: "Costas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it4_d3_e3", name: "Remada Baixa Barra Reta Pronada Aberta", muscle: "Costas", rest: 60, technique: "4 séries: 2x15 + 2x12 (foco meio das costas/romboides)", sets: ["15", "15", "12", "12"] },
          { slotId: "it4_d3_e4", name: "Puxador Alto Aberto Pronado", muscle: "Costas", rest: 75, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it4_d3_e5", name: "Stiff", muscle: "Pernas", rest: 75, technique: "5 séries: 2x15 + 3x12 alongando bem os femorais", sets: ["15", "15", "12", "12", "12"] },
          { slotId: "it4_d3_e6", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "ISOMETRIA: 3s de isometria no pico de contração!", sets: ["12 (3s iso)", "12 (3s iso)", "12 (3s iso)", "12 (3s iso)"] },
          { slotId: "it4_d3_e7", name: "Flexor Sentado", muscle: "Pernas", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "it4_d3_e8", name: "Panturrilha Sentado", muscle: "Pernas", rest: 45, technique: "10 séries de 15 repetições!", sets: ["15", "15", "15", "15", "15", "15", "15", "15", "15", "15"] },
          { slotId: "it4_d3_e9", name: "Panturrilha no Leg Press", muscle: "Pernas", rest: 45, technique: "4 séries finais de 15 repetições", sets: ["15", "15", "15", "15"] }
        ]
      },
      {
        id: "d4",
        label: "Dia 4",
        title: "Ombros, Trapézio, Bíceps & Abdômen",
        notes: "Obrigatório aquecer manguito rotador antes de começar os desenvolvimentos.",
        exercises: [
          { slotId: "it4_d4_e1", name: "Desenvolvimento Sentado 90º c/ Halter", muscle: "Ombros", rest: 75, technique: "Aquecer manguito antes • 4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it4_d4_e2", name: "Desenvolvimento Arnold Press", muscle: "Ombros", rest: 75, technique: "Rotação completa dos punhos na subida • 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "it4_d4_e3", name: "Elevação Lateral c/ Halter", muscle: "Ombros", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it4_d4_e4", name: "Elevação Frontal c/ Barra Pronada", muscle: "Ombros", rest: 60, technique: "4x12 controlando a descida", sets: ["12", "12", "12", "12"] },
          { slotId: "it4_d4_e5", name: "Crucifixo Máquina Inverso", muscle: "Ombros", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "it4_d4_e6", name: "Encolhimento c/ Halter", muscle: "Ombros", rest: 60, technique: "4x12 esmagando o trapézio no topo", sets: ["12", "12", "12", "12"] },
          { slotId: "it4_d4_e7", name: "Rosca Scott Máquina", muscle: "Bíceps", rest: 60, technique: "4x12 amplitude completa", sets: ["12", "12", "12", "12"] },
          { slotId: "it4_d4_e8", name: "Rosca Alternada em Pé c/ Isometria", muscle: "Bíceps", rest: 60, technique: "Enquanto um braço executa, o outro segura em 90°", sets: ["12", "12", "12", "12"] },
          { slotId: "it4_d4_e9", name: "Rosca Cabo Corda em Pé", muscle: "Bíceps", rest: 60, technique: "Polia baixa com corda (Martelo)", sets: ["12", "12", "12", "12"] },
          { slotId: "it4_d4_e10", name: "Rosca Inversa Barra W", muscle: "Bíceps", rest: 60, technique: "4x12 para antebraço e braquial", sets: ["12", "12", "12", "12"] },
          { slotId: "it4_d4_e11", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4x 2 min + Abdominal Canivete (10x15)", sets: ["2 min", "2 min", "2 min", "2 min"] }
        ]
      }
    ]
  },
  {
    id: "inter_08",
    gender: "Masculino",
    level: "Intermediário",
    name: "Intermediário 08 Masculino (8 Semanas • Alta Intensidade)",
    duration: "8 Semanas • Divisão ABCDE",
    description: "Treino de choque com Passadas, Drop-Sets pesados e 2 estímulos semanais para grupos prioritários.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Pernas + Passadas (Exaustão Total)",
        notes: "Alta intensidade • 90s a 120s de descanso nos multiarticulares.",
        exercises: [
          { slotId: "it8_d1_e1", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "Drop-set triplo na última série", sets: ["15", "12", "10", "Drop 8-8-8"] },
          { slotId: "it8_d1_e2", name: "Agachamento Livre", muscle: "Pernas", rest: 120, technique: "5 séries progredindo carga", sets: ["12", "10", "10", "8", "8"] },
          { slotId: "it8_d1_e3", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 120, technique: "Drop-set na 5ª série", sets: ["15", "12", "10", "10", "Drop 10-10"] },
          { slotId: "it8_d1_e4", name: "Afundo", muscle: "Pernas", rest: 90, technique: "Passadas andando pelo salão c/ halteres", sets: ["12", "12", "12", "12"] },
          { slotId: "it8_d1_e5", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "3s na fase negativa", sets: ["12", "12", "10", "10"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Peito, Ombro Anterior/Lateral & Braços c/ Drop-Sets",
        notes: "Foco na cadeia de empurrar e braços com falha concêntrica.",
        exercises: [
          { slotId: "it8_d2_e1", name: "Supino Inclinado", muscle: "Peito", rest: 90, technique: "Drop-set na última", sets: ["12", "10", "8", "Drop 8-8"] },
          { slotId: "it8_d2_e2", name: "Supino Reto", muscle: "Peito", rest: 90, technique: "Carga máxima p/ 8-10 reps", sets: ["12", "10", "8", "8"] },
          { slotId: "it8_d2_e3", name: "Crossover Unilateral Na Polia Baixa", muscle: "Peito", rest: 60, technique: "Foco no miolo superior do peitoral", sets: ["12", "12", "12", "12"] },
          { slotId: "it8_d2_e4", name: "Elevação Lateral", muscle: "Ombros", rest: 60, technique: "Drop-set na 4ª série", sets: ["15", "12", "12", "Drop 10-10-10"] },
          { slotId: "it8_d2_e5", name: "Rosca Scott na Polia", muscle: "Bíceps", rest: 60, technique: "Tensão constante até a falha", sets: ["12", "10", "10", "Drop 8-8"] },
          { slotId: "it8_d2_e6", name: "Tríceps Na polia", muscle: "Tríceps", rest: 60, technique: "Drop-set na última", sets: ["12", "10", "10", "Drop 8-8-8"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Panturrilhas + Abdômen + Cardio (45 min)",
        notes: "Recuperação sistêmica e hipertrofia de panturrilhas/core.",
        exercises: [
          { slotId: "it8_d3_e1", name: "Panturrilha em Pé", muscle: "Pernas", rest: 45, technique: "8 séries pesadas c/ 2s no topo", sets: ["15", "15", "15", "12", "12", "12", "10", "10"] },
          { slotId: "it8_d3_e2", name: "Panturrilha Sentado", muscle: "Pernas", rest: 45, technique: "6 séries queimando tudo", sets: ["15", "15", "15", "15", "15", "15"] },
          { slotId: "it8_d3_e3", name: "Abdominal na Polia", muscle: "Abdômen", rest: 45, technique: "5 séries de 20 repetições", sets: ["20", "20", "20", "20", "20"] }
        ]
      },
      {
        id: "d4",
        label: "Dia 4",
        title: "Costas, Trapézio & Abdômen",
        notes: "Espessura e largura dorsal.",
        exercises: [
          { slotId: "it8_d4_e1", name: "Barra Fixa", muscle: "Costas", rest: 90, technique: "4 séries até a falha (ou no Graviton/Pulley)", sets: ["Falha", "Falha", "Falha", "Falha"] },
          { slotId: "it8_d4_e2", name: "Remada Curvada", muscle: "Costas", rest: 90, technique: "Carga pesada, coluna blindada", sets: ["12", "10", "8", "8"] },
          { slotId: "it8_d4_e3", name: "Remada Cavalinho", muscle: "Costas", rest: 75, technique: "Drop-set na última série", sets: ["12", "10", "10", "Drop 8-8"] },
          { slotId: "it8_d4_e4", name: "Pulldown", muscle: "Costas", rest: 60, technique: "Alongar tudo no topo", sets: ["15", "15", "12", "12"] },
          { slotId: "it8_d4_e5", name: "Encolhimento", muscle: "Ombros", rest: 60, technique: "5 séries pesadas p/ trapézio", sets: ["15", "12", "12", "10", "10"] }
        ]
      },
      {
        id: "d5",
        label: "Dia 5",
        title: "Posteriores de Coxa, Ombros & Dificuldades",
        notes: "Segundo estímulo de pernas (foco cadeia posterior) e deltoides completos.",
        exercises: [
          { slotId: "it8_d5_e1", name: "Stiff na polia", muscle: "Pernas", rest: 75, technique: "Tensão constante em glúteos e femorais", sets: ["15", "12", "12", "10"] },
          { slotId: "it8_d5_e2", name: "Cadeira Flexora Em Pé", muscle: "Pernas", rest: 60, technique: "Unilateral sem descanso entre pernas", sets: ["12", "12", "10", "10"] },
          { slotId: "it8_d5_e3", name: "Afundo Búlgaro", muscle: "Pernas", rest: 90, technique: "Destruidor de glúteos e quadríceps", sets: ["12", "10", "10", "10"] },
          { slotId: "it8_d5_e4", name: "Desenvolvimento c/ Halteres", muscle: "Ombros", rest: 75, technique: "4 séries fortes", sets: ["12", "10", "10", "8"] },
          { slotId: "it8_d5_e5", name: "Facepull", muscle: "Ombros", rest: 60, technique: "Posterior de ombro na polia alta", sets: ["15", "15", "15", "15"] }
        ]
      }
    ]
  },

  // =====================================================================
  // =====================================================================
  // 4. MÓDULO AVANÇADO PRO MASCULINO (MÓDULO 10 • REST-PAUSE, DROPS & RIR 0)
  // =====================================================================
  {
    id: "avanc_pro",
    gender: "Masculino",
    level: "Avançado",
    name: "Avançado PRO Masculino • Hipertrofia Máxima (Módulo 10)",
    duration: "8 Semanas • ABCD (Rest-Pause, Bi-Sets, Iso 3s & RIR 0)",
    description: "Módulo 10 Avançado Masculino do Projeto 60 Dias: Periodização de elite com cadência 3-1-1, Rest-Pause (falha + 15s + falha), Drop-Sets triplos e alta densidade.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Peito Completo, Ombro Anterior/Lateral & Abdômen",
        notes: "Cadência controlada 3s na descida • Falha concêntrica real (RIR 0) nas Top Sets • Cardio final 35 min.",
        exercises: [
          { slotId: "avm_d1_e1", name: "Supino Inclinado c/ Halter", muscle: "Peito", rest: 90, technique: "1 Aq + 4 Top Sets + REST-PAUSE na última (falha + 15s + falha)", sets: ["15 (Aq)", "12", "10", "8", "8 + RP"] },
          { slotId: "avm_d1_e2", name: "Supino Reto", muscle: "Peito", rest: 90, technique: "4 séries pesadas (Cadência 3-0-1) indo até RIR 0 na última", sets: ["12", "10", "8", "8 (Falha)"] },
          { slotId: "avm_d1_e3", name: "Crucifixo Inclinado Cabo", muscle: "Peito", rest: 60, technique: "2s de isometria esmagando o peitoral superior no topo", sets: ["12 (2s iso)", "12 (2s iso)", "10 (2s iso)", "Drop 10-10"] },
          { slotId: "avm_d1_e4", name: "Crossover", muscle: "Peito", rest: 75, technique: "BI-SET (+) com Paralelas até a falha", sets: ["15+Falha", "12+Falha", "12+Falha", "12+Falha"] },
          { slotId: "avm_d1_e5", name: "Desenvolvimento c/ Halteres", muscle: "Ombros", rest: 75, technique: "4 séries fortes sentado no banco 90°", sets: ["12", "10", "10", "8"] },
          { slotId: "avm_d1_e6", name: "Elevação Lateral c/ Halter", muscle: "Ombros", rest: 60, technique: "DROP-SET triplo na 4ª e 5ª série (10-10-10)", sets: ["15", "12", "12", "Drop 10-10-10", "Drop 10-10-10"] },
          { slotId: "avm_d1_e7", name: "Abdominal na Polia", muscle: "Abdômen", rest: 45, technique: "4x20 c/ carga alta + Prancha Isométrica 3x 2 min", sets: ["20", "20", "20", "20"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Costas Completo (Largura e Densidade), Posterior de Ombro & Trapézio",
        notes: "Deprimir escápulas antes de puxar • 90s de descanso nos compostos pesados.",
        exercises: [
          { slotId: "avm_d2_e1", name: "Barra Fixa", muscle: "Costas", rest: 75, technique: "BI-SET (+) com Pulldown c/ Corda (Pré-exaustão de dorsal)", sets: ["Falha+15", "Falha+12", "Falha+12", "Falha+12"] },
          { slotId: "avm_d2_e2", name: "Puxador Alto Aberto Pronado", muscle: "Costas", rest: 75, technique: "4 séries progredindo carga + REST-PAUSE na última", sets: ["12", "10", "10", "8 + RP"] },
          { slotId: "avm_d2_e3", name: "Remada Curvada", muscle: "Costas", rest: 90, technique: "Coluna blindada a 45° • Carga bruta com controle", sets: ["12", "10", "8", "8"] },
          { slotId: "avm_d2_e4", name: "Remada Cavalinho", muscle: "Costas", rest: 75, technique: "DROP-SET triplo na última série (8-8-8)", sets: ["12", "10", "10", "Drop 8-8-8"] },
          { slotId: "avm_d2_e5", name: "Remada Serrote", muscle: "Costas", rest: 60, technique: "Alongamento máximo embaixo sem pausa entre os lados", sets: ["12", "10", "10", "10"] },
          { slotId: "avm_d2_e6", name: "Crucifixo Máquina Inverso", muscle: "Ombros", rest: 60, technique: "BI-SET (+) com Facepull na Polia Alta", sets: ["15+15", "15+12", "12+12", "12+12"] },
          { slotId: "avm_d2_e7", name: "Encolhimento c/ Halter", muscle: "Ombros", rest: 60, technique: "2 segundos de pausa no topo em todas as repetições", sets: ["15", "12", "12", "12", "10"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Pernas Completo (Quadríceps, Posteriores, Glúteo & Panturrilha)",
        notes: "Treino de choque para inferiores • Respeitar os 3s de isometria na Extensora e Flexora.",
        exercises: [
          { slotId: "avm_d3_e1", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "3s de isometria no topo + REST-PAUSE na 4ª e 5ª série", sets: ["15 (3s iso)", "12 (3s iso)", "12 (3s iso)", "10 + RP", "10 + RP"] },
          { slotId: "avm_d3_e2", name: "Agachamento Livre", muscle: "Pernas", rest: 120, technique: "Amplitude máxima • Cadência 3-1-1", sets: ["15 (Aq)", "12", "10", "8", "8"] },
          { slotId: "avm_d3_e3", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 120, technique: "5 séries pesadas + DROP-SET duplo na última", sets: ["15", "12", "12", "10", "Drop 10-10"] },
          { slotId: "avm_d3_e4", name: "Afundo Búlgaro", muscle: "Pernas", rest: 90, technique: "4 séries até a falha por perna", sets: ["12", "10", "10", "10 (Falha)"] },
          { slotId: "avm_d3_e5", name: "Stiff c/ Barra", muscle: "Pernas", rest: 90, technique: "Alongando tudo nos isquiotibiais (4s na descida)", sets: ["12", "12", "10", "10"] },
          { slotId: "avm_d3_e6", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "3s de isometria no pico + DROP-SET triplo na última", sets: ["12 (3s iso)", "12 (3s iso)", "10 (3s iso)", "Drop 8-8-8"] },
          { slotId: "avm_d3_e7", name: "Panturrilha em Pé", muscle: "Pernas", rest: 45, technique: "BI-SET (+) com Panturrilha Sentado (6 super-séries)", sets: ["15+15", "15+15", "15+15", "12+15", "12+15", "12+15"] }
        ]
      },
      {
        id: "d4",
        label: "Dia 4",
        title: "Braços Completos (Super-Séries Bíceps + Tríceps), Ombro Lateral & Core",
        notes: "Super-séries agonista/antagonista para máximo pump nos braços + 2º estímulo de deltoide lateral.",
        exercises: [
          { slotId: "avm_d4_e1", name: "Rosca Direta c/ Barra W", muscle: "Bíceps", rest: 60, technique: "BI-SET (+) com Tríceps Testa Barra W", sets: ["12+12", "10+10", "10+10", "8+10"] },
          { slotId: "avm_d4_e2", name: "Rosca Scott Máquina + Tríceps Pulley Barra W", muscle: "Bíceps", rest: 60, technique: "BI-SET (+) com DROP-SET na 4ª série de ambos", sets: ["12+12", "12+12", "10+10", "Drop 8-8 + 8-8"] },
          { slotId: "avm_d4_e3", name: "Rosca Alternada c/ Isometria + Tríceps Francês Sentado", muscle: "Bíceps", rest: 60, technique: "BI-SET (+): Segura 1 braço a 90° enquanto o outro executa", sets: ["10+12", "10+12", "10+12", "10+12"] },
          { slotId: "avm_d4_e4", name: "Rosca Martelo Polia", muscle: "Bíceps", rest: 60, technique: "BI-SET (+) com Rosca Inversa Barra W (foco braquial e antebraço)", sets: ["12+15", "12+15", "12+12", "12+12"] },
          { slotId: "avm_d4_e5", name: "Elevação Lateral", muscle: "Ombros", rest: 60, technique: "2º estímulo semanal • 4x15 + REST-PAUSE", sets: ["15", "15", "12", "12 + RP"] },
          { slotId: "avm_d4_e6", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4x 2 minutos + Abdominal Oblíquo na Polia 4x15", sets: ["2 min", "2 min", "2 min", "2 min"] }
        ]
      }
    ]
  },

  // 5. MÓDULOS FEMININOS OFICIAIS (100% FIÉIS AOS PDFs DO DRIVE)
  // =====================================================================
  {
    id: "fem_inic_01",
    gender: "Feminino",
    level: "Iniciante",
    name: "Iniciante 01 Feminino (8 Semanas) • Oficial",
    duration: "8 Semanas • ABCD (Glúteo/Inferiores 2x + Superiores 2x)",
    description: "Ficha oficial Mulheres Iniciante 1 (8 Semanas): Dia 1 (Glúteo/Quadríceps/Posterior - 8 ex.), Dia 2 (Costas/Peito/Abdômen - 7 ex.), Dia 3 (Glúteo/Quadríceps - 8 ex.) e Dia 4 (Ombros/Braços/Abdômen - 9 ex.).",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Glúteo, Quadríceps, Posterior & Panturrilha (8 Exercícios)",
        notes: "Aquecimento 5 min • 1 min de intervalo nos exercícios de coxa/glúteo e 30s nas panturrilhas (Repetir este treino no Dia 5).",
        exercises: [
          { slotId: "fin1_d1_e1", name: "Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "4 séries: 15, 15, 12, 10 • 1 min intervalo", sets: ["15", "15", "12", "10"] },
          { slotId: "fin1_d1_e2", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 60, technique: "4 séries: 15, 15, 12, 10 • 1 min intervalo", sets: ["15", "15", "12", "10"] },
          { slotId: "fin1_d1_e3", name: "Hiperextensão Lombar", muscle: "Costas", rest: 60, technique: "3 séries de 15 repetições • Foco em lombar e glúteo", sets: ["15", "15", "15"] },
          { slotId: "fin1_d1_e4", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "3 séries de 12 repetições • 1 min intervalo", sets: ["12", "12", "12"] },
          { slotId: "fin1_d1_e5", name: "Flexor Deitado c/ Halter", muscle: "Pernas", rest: 60, technique: "3 séries de 12 repetições • 1 min intervalo", sets: ["12", "12", "12"] },
          { slotId: "fin1_d1_e6", name: "Passadas Livres", muscle: "Pernas", rest: 60, technique: "3 séries de 30 passos • 1 min intervalo", sets: ["30", "30", "30"] },
          { slotId: "fin1_d1_e7", name: "Panturrilha em Pé", muscle: "Pernas", rest: 30, technique: "4 séries de 15 repetições • 30s de intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "fin1_d1_e8", name: "Panturrilha Sentado", muscle: "Pernas", rest: 30, technique: "4 séries de 15 repetições • 30s de intervalo", sets: ["15", "15", "15", "15"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Tronco: Costas, Peito & Abdômen (7 Exercícios)",
        notes: "1 min de intervalo entre as séries • No final: Cárdio 30 min na esteira (140 a 160 BPM).",
        exercises: [
          { slotId: "fin1_d2_e1", name: "Crucifixo Máquina", muscle: "Peito", rest: 60, technique: "3 séries de 12 repetições", sets: ["12", "12", "12"] },
          { slotId: "fin1_d2_e2", name: "Puxador Alto Aberto Pronado", muscle: "Costas", rest: 60, technique: "3 séries de 12 repetições", sets: ["12", "12", "12"] },
          { slotId: "fin1_d2_e3", name: "Pulldown c/ Corda", muscle: "Costas", rest: 60, technique: "3 séries de 12 repetições em pé", sets: ["12", "12", "12"] },
          { slotId: "fin1_d2_e4", name: "Remada Curvada Pronada", muscle: "Costas", rest: 60, technique: "3 séries de 12 repetições", sets: ["12", "12", "12"] },
          { slotId: "fin1_d2_e5", name: "Hiperextensão Lombar", muscle: "Costas", rest: 60, technique: "3 séries de 12 repetições", sets: ["12", "12", "12"] },
          { slotId: "fin1_d2_e6", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 30 repetições", sets: ["30", "30", "30"] },
          { slotId: "fin1_d2_e7", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "3 séries de 1 minuto cada + Cárdio 30 min", sets: ["60s", "60s", "60s"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Glúteo, Quadríceps & Panturrilha B (8 Exercícios)",
        notes: "Aquecimento 5 min • 1 min de intervalo entre as séries (30s nas panturrilhas).",
        exercises: [
          { slotId: "fin1_d3_e1", name: "Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "4 séries: 15, 15, 12, 10", sets: ["15", "15", "12", "10"] },
          { slotId: "fin1_d3_e2", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 60, technique: "4 séries: 15, 15, 12, 10 (Aparelho ou Barra)", sets: ["15", "15", "12", "10"] },
          { slotId: "fin1_d3_e3", name: "Avanço no Smith", muscle: "Pernas", rest: 60, technique: "4 séries: 12, 12, 10, 8", sets: ["12", "12", "10", "8"] },
          { slotId: "fin1_d3_e4", name: "Agachamento Sumô c/ Halter", muscle: "Pernas", rest: 60, technique: "4 séries: 15, 15, 12, 10", sets: ["15", "15", "12", "10"] },
          { slotId: "fin1_d3_e5", name: "Leg Press Pés Abduzidos", muscle: "Pernas", rest: 60, technique: "4 séries: 15, 15, 12, 10", sets: ["15", "15", "12", "10"] },
          { slotId: "fin1_d3_e6", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "4 séries: 15, 15, 12, 10", sets: ["15", "15", "12", "10"] },
          { slotId: "fin1_d3_e7", name: "Panturrilha em Pé", muscle: "Pernas", rest: 30, technique: "4 séries de 15 repetições • 30s intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "fin1_d3_e8", name: "Panturrilha Sentado", muscle: "Pernas", rest: 30, technique: "4 séries de 15 repetições • 30s intervalo", sets: ["15", "15", "15", "15"] }
        ]
      },
      {
        id: "d4",
        label: "Dia 4",
        title: "Ombros, Braços & Abdômen (9 Exercícios)",
        notes: "1 min de intervalo entre as séries • No final: Cárdio 30 min na esteira (140 a 160 BPM).",
        exercises: [
          { slotId: "fin1_d4_e1", name: "Elevação Lateral c/ Halter", muscle: "Ombros", rest: 60, technique: "3 séries de 12 repetições", sets: ["12", "12", "12"] },
          { slotId: "fin1_d4_e2", name: "Elevação Frontal c/ Halter", muscle: "Ombros", rest: 60, technique: "3 séries de 12 repetições", sets: ["12", "12", "12"] },
          { slotId: "fin1_d4_e3", name: "Crucifixo Máquina Inverso", muscle: "Ombros", rest: 60, technique: "3 séries de 12 repetições", sets: ["12", "12", "12"] },
          { slotId: "fin1_d4_e4", name: "Desenvolvimento Sentado c/ Halter", muscle: "Ombros", rest: 60, technique: "3 séries de 12 repetições", sets: ["12", "12", "12"] },
          { slotId: "fin1_d4_e5", name: "Rosca Alternada c/ Halter", muscle: "Bíceps", rest: 60, technique: "3 séries de 12 repetições sentado", sets: ["12", "12", "12"] },
          { slotId: "fin1_d4_e6", name: "Tríceps Mergulho", muscle: "Tríceps", rest: 60, technique: "3 séries de 12 repetições", sets: ["12", "12", "12"] },
          { slotId: "fin1_d4_e7", name: "Tríceps Testa c/ Corda em Pé", muscle: "Tríceps", rest: 60, technique: "3 séries de 12 repetições no cabo", sets: ["12", "12", "12"] },
          { slotId: "fin1_d4_e8", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "3 séries de 30 repetições", sets: ["30", "30", "30"] },
          { slotId: "fin1_d4_e9", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "3 séries de 1 minuto cada + Cárdio 30 min", sets: ["60s", "60s", "60s"] }
        ]
      }
    ]
  },
  {
    id: "fem_inic_02",
    gender: "Feminino",
    level: "Iniciante",
    name: "Iniciante 02 Feminino (8 Semanas • Bi-Sets & Drops) • Oficial",
    duration: "8 Semanas • ABCD (Com Drop-Set 10-10-10 e Super-Séries)",
    description: "Ficha oficial Mulheres Iniciante 2: Entra Bi-Set de Adutora + Abdutora, Drop-Sets na Elevação Pélvica e Extensora, 6 séries no Leg Press e Bi-sets de Tronco no Dia 2.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Pernas, Glúteos & Panturrilha (8 Exercícios)",
        notes: "Aquecimento 5 min • 1 min entre as séries e 2 min entre exercícios.",
        exercises: [
          { slotId: "fin2_d1_e1", name: "Cadeira Adutora + Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "BI-SET (+) + DROP-SET 10-10-10 na 4ª série!", sets: ["12+12", "12+12", "12+12", "Drop 10-10-10"] },
          { slotId: "fin2_d1_e2", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "fin2_d1_e3", name: "Glúteos Cabo Perna Estendida", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "fin2_d1_e4", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "4 séries: 3x12 + DROP-SET 10-10-10 na 4ª série!", sets: ["12", "12", "12", "Drop 10-10-10"] },
          { slotId: "fin2_d1_e5", name: "Avanço no Smith", muscle: "Pernas", rest: 60, technique: "4 séries: 2x12 + 2x10", sets: ["12", "12", "10", "10"] },
          { slotId: "fin2_d1_e6", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 60, technique: "6 séries: 2x15 + 2x12 + 2x10", sets: ["15", "15", "12", "12", "10", "10"] },
          { slotId: "fin2_d1_e7", name: "Panturrilha em Pé", muscle: "Pernas", rest: 60, technique: "6 séries de 15 repetições", sets: ["15", "15", "15", "15", "15", "15"] },
          { slotId: "fin2_d1_e8", name: "Panturrilha no Leg Press", muscle: "Pernas", rest: 60, technique: "6 séries de 15 repetições", sets: ["15", "15", "15", "15", "15", "15"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Glúteos & Tronco em Bi-Sets (10 Exercícios)",
        notes: "Carga moderada • Bi-sets no tronco • Final: 30 min de cárdio na esteira (140-160 BPM).",
        exercises: [
          { slotId: "fin2_d2_e1", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 60, technique: "5 séries de 15 repetições", sets: ["15", "15", "15", "15", "15"] },
          { slotId: "fin2_d2_e2", name: "Crucifixo Inclinado c/ Halter", muscle: "Peito", rest: 60, technique: "BI-SET (+) com Supino Inclinado • 3x15", sets: ["15+15", "15+15", "15+15"] },
          { slotId: "fin2_d2_e3", name: "Pulldown c/ Corda", muscle: "Costas", rest: 60, technique: "BI-SET (+) com Puxador Alto Aberto Pronado • 3x15", sets: ["15+15", "15+15", "15+15"] },
          { slotId: "fin2_d2_e4", name: "Remada Baixa c/ Triângulo", muscle: "Costas", rest: 60, technique: "BI-SET (+) com Remada Curvada Pronada • 3x15", sets: ["15+15", "15+15", "15+15"] },
          { slotId: "fin2_d2_e5", name: "Elevação Lateral c/ Halter", muscle: "Ombros", rest: 60, technique: "BI-SET (+) com Elevação Frontal c/ Halter • 4x15", sets: ["15+15", "15+15", "15+15", "15+15"] },
          { slotId: "fin2_d2_e6", name: "Desenvolvimento Arnold Press", muscle: "Ombros", rest: 60, technique: "BI-SET (+) com Crucifixo Máquina Inverso • 4x15", sets: ["15+15", "15+15", "15+15", "15+15"] },
          { slotId: "fin2_d2_e7", name: "Rosca Direta c/ Barra W", muscle: "Bíceps", rest: 60, technique: "BI-SET (+) no cabo com Tríceps Testa Corda em Pé • 4x15", sets: ["15+15", "15+15", "15+15", "15+15"] },
          { slotId: "fin2_d2_e8", name: "Hiperextensão Lombar", muscle: "Costas", rest: 60, technique: "4 séries de 20 repetições", sets: ["20", "20", "20", "20"] },
          { slotId: "fin2_d2_e9", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "3 séries de 2 minutos cada", sets: ["2 min", "2 min", "2 min"] },
          { slotId: "fin2_d2_e10", name: "Abdominal Crunch Banco Reto", muscle: "Abdômen", rest: 60, technique: "4 séries de 30 repetições + Cárdio 30 min", sets: ["30", "30", "30", "30"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Glúteos, Posterior & Panturrilha (8 Exercícios)",
        notes: "1 min de intervalo entre as séries • Final: 30 min de cárdio na esteira.",
        exercises: [
          { slotId: "fin2_d3_e1", name: "Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "BI-SET (+) com Elevação Pélvica • 5 séries de 15", sets: ["15+15", "15+15", "15+15", "15+15", "15+15"] },
          { slotId: "fin2_d3_e2", name: "Coice na Polia", muscle: "Pernas", rest: 60, technique: "Glúteos cabo perna flexionada • 4x15", sets: ["15", "15", "15", "15"] },
          { slotId: "fin2_d3_e3", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "4 séries de 12 repetições", sets: ["12", "12", "12", "12"] },
          { slotId: "fin2_d3_e4", name: "Flexor Deitado c/ Halter", muscle: "Pernas", rest: 60, technique: "BI-SET (+) com Stiff • 4 séries de 12", sets: ["12+12", "12+12", "12+12", "12+12"] },
          { slotId: "fin2_d3_e5", name: "Cadeira Adutora", muscle: "Pernas", rest: 60, technique: "BI-SET (+) com Agachamento Sumô c/ Halter • 4x12", sets: ["12+12", "12+12", "12+12", "12+12"] },
          { slotId: "fin2_d3_e6", name: "Passadas Livres", muscle: "Pernas", rest: 60, technique: "4 séries de 30 passos sem peso", sets: ["30", "30", "30", "30"] },
          { slotId: "fin2_d3_e7", name: "Panturrilha em Pé", muscle: "Pernas", rest: 60, technique: "6 séries de 15 repetições", sets: ["15", "15", "15", "15", "15", "15"] },
          { slotId: "fin2_d3_e8", name: "Panturrilha Sentado", muscle: "Pernas", rest: 60, technique: "6 séries de 15 repetições + Cárdio 30 min", sets: ["15", "15", "15", "15", "15", "15"] }
        ]
      },
      {
        id: "d4",
        label: "Dia 4",
        title: "Cárdio 60 min + Abdômen Completo",
        notes: "Cárdio 60 min esteira/transport (140 a 160 BPM) + Abdômen.",
        exercises: [
          { slotId: "fin2_d4_e1", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "3 séries de 2 minutos cada", sets: ["2 min", "2 min", "2 min"] },
          { slotId: "fin2_d4_e2", name: "Abdominal Crunch c/ Peso", muscle: "Abdômen", rest: 60, technique: "4 séries de 30 repetições no banco reto + 60 min Cárdio", sets: ["30", "30", "30", "30"] }
        ]
      }
    ]
  },
  {
    id: "fem_inic_03",
    gender: "Feminino",
    level: "Iniciante",
    name: "Iniciante 06 Feminino (8 Semanas • Ficha Certa) • Oficial",
    duration: "8 Semanas • ABCD (Progressão de Carga Gradativa)",
    description: "Ficha Certa Iniciante 6 Feminino: Progressão de carga em cada série, Bi-sets de Abdutora+Adutora, Elevação Frontal+Lateral e Rosca+Mergulho.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Pernas Completo (8 Exercícios)",
        notes: "Aquecimento 5 min (140 BPM) + mobilidade • Aumentar a carga gradativamente em cada série.",
        exercises: [
          { slotId: "fin3_d1_e1", name: "Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "BI-SET (+) com Cadeira Adutora (3x15 sem descanso entre elas)", sets: ["15+15", "15+15", "15+15"] },
          { slotId: "fin3_d1_e2", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "3 séries: 15, 12, 12 (aumentando carga)", sets: ["15", "12", "12"] },
          { slotId: "fin3_d1_e3", name: "Avanço no Smith", muscle: "Pernas", rest: 60, technique: "3 séries: 12, 10, 10", sets: ["12", "10", "10"] },
          { slotId: "fin3_d1_e4", name: "Agachamento Sumô c/ Halter", muscle: "Pernas", rest: 60, technique: "3 séries: 15, 12, 12", sets: ["15", "12", "12"] },
          { slotId: "fin3_d1_e5", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 60, technique: "4 séries: 15, 15, 12, 12", sets: ["15", "15", "12", "12"] },
          { slotId: "fin3_d1_e6", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 60, technique: "4 séries: 15, 15, 12, 12", sets: ["15", "15", "12", "12"] },
          { slotId: "fin3_d1_e7", name: "Panturrilha no Leg Press", muscle: "Pernas", rest: 30, technique: "3 séries de 15 repetições • 30s intervalo", sets: ["15", "15", "15"] },
          { slotId: "fin3_d1_e8", name: "Panturrilha Sentado", muscle: "Pernas", rest: 30, technique: "3 séries de 15 repetições + Panturrilha em Pé 3x15", sets: ["15", "15", "15"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Tronco Completo & Abdômen (11 Exercícios)",
        notes: "Aquecimento 5 min • Final: Cárdio 30 min na esteira (140 BPM).",
        exercises: [
          { slotId: "fin3_d2_e1", name: "Pulldown c/ Corda", muscle: "Costas", rest: 60, technique: "3 séries de 15 repetições em pé", sets: ["15", "15", "15"] },
          { slotId: "fin3_d2_e2", name: "Puxador Alto Aberto Pronado", muscle: "Costas", rest: 60, technique: "3 séries: 15, 12, 12", sets: ["15", "12", "12"] },
          { slotId: "fin3_d2_e3", name: "Remada Baixa c/ Triângulo", muscle: "Costas", rest: 60, technique: "3 séries: 15, 12, 12", sets: ["15", "12", "12"] },
          { slotId: "fin3_d2_e4", name: "Remada Curvada Pronada", muscle: "Costas", rest: 60, technique: "3 séries: 15, 12, 12", sets: ["15", "12", "12"] },
          { slotId: "fin3_d2_e5", name: "Hiperextensão Lombar", muscle: "Costas", rest: 60, technique: "4 séries de 20 repetições", sets: ["20", "20", "20", "20"] },
          { slotId: "fin3_d2_e6", name: "Elevação Frontal c/ Barra Pronada", muscle: "Ombros", rest: 60, technique: "BI-SET (+) com Elevação Lateral c/ Halter • 4 séries: 15, 15, 12, 12", sets: ["15+15", "15+15", "12+12", "12+12"] },
          { slotId: "fin3_d2_e7", name: "Crucifixo Máquina Inverso", muscle: "Ombros", rest: 60, technique: "4 séries: 15, 15, 12, 12", sets: ["15", "15", "12", "12"] },
          { slotId: "fin3_d2_e8", name: "Desenvolvimento Sentado c/ Halter", muscle: "Ombros", rest: 60, technique: "3 séries de 15 repetições", sets: ["15", "15", "15"] },
          { slotId: "fin3_d2_e9", name: "Rosca Alternada c/ Halter", muscle: "Bíceps", rest: 60, technique: "BI-SET (+) com Tríceps Mergulho • 3x15", sets: ["15+15", "15+15", "15+15"] },
          { slotId: "fin3_d2_e10", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "fin3_d2_e11", name: "Abdominal Crunch c/ Peso", muscle: "Abdômen", rest: 60, technique: "4x50 + Elevação de Pernas Sentado (Canivete) 3x20", sets: ["50", "50", "50", "50"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Glúteos, Posterior & Panturrilha (9 Exercícios)",
        notes: "1 min de intervalo entre as séries • Final: Cárdio 30 min na esteira (140 BPM).",
        exercises: [
          { slotId: "fin3_d3_e1", name: "Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "4 séries: 15, 15, 12, 12", sets: ["15", "15", "12", "12"] },
          { slotId: "fin3_d3_e2", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "4 séries: 15, 15, 12, 12", sets: ["15", "15", "12", "12"] },
          { slotId: "fin3_d3_e3", name: "Flexor Deitado c/ Halter", muscle: "Pernas", rest: 60, technique: "4 séries: 15, 15, 12, 12", sets: ["15", "15", "12", "12"] },
          { slotId: "fin3_d3_e4", name: "Stiff c/ Barra", muscle: "Pernas", rest: 60, technique: "4 séries: 15, 15, 12, 12", sets: ["15", "15", "12", "12"] },
          { slotId: "fin3_d3_e5", name: "Afundo Búlgaro", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições", sets: ["15", "15", "15", "15"] },
          { slotId: "fin3_d3_e6", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 60, technique: "5 séries: 15, 15, 12, 12, 12", sets: ["15", "15", "12", "12", "12"] },
          { slotId: "fin3_d3_e7", name: "Glúteos Cabo Perna Estendida", muscle: "Pernas", rest: 60, technique: "4 séries de 15 repetições (fazer as duas pernas e descansar 1 min)", sets: ["15", "15", "15", "15"] },
          { slotId: "fin3_d3_e8", name: "Panturrilha em Pé", muscle: "Pernas", rest: 30, technique: "4 séries de 15 repetições • 30s intervalo", sets: ["15", "15", "15", "15"] },
          { slotId: "fin3_d3_e9", name: "Panturrilha Sentado", muscle: "Pernas", rest: 30, technique: "6 séries de 20 repetições + Cárdio 30 min", sets: ["20", "20", "20", "20", "20", "20"] }
        ]
      },
      {
        id: "d4",
        label: "Dia 4",
        title: "Cárdio 60 min + Abdômen Completo (3 Exercícios)",
        notes: "Cárdio 60 min na esteira/transport (140 a 160 BPM).",
        exercises: [
          { slotId: "fin3_d4_e1", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4 séries de 1 minuto cada", sets: ["60s", "60s", "60s", "60s"] },
          { slotId: "fin3_d4_e2", name: "Abdominal Crunch c/ Peso", muscle: "Abdômen", rest: 60, technique: "4 séries de 50 repetições no banco reto", sets: ["50", "50", "50", "50"] },
          { slotId: "fin3_d4_e3", name: "Abdominal Canivete", muscle: "Abdômen", rest: 60, technique: "Elevações de pernas sentado • 3 séries de 20 repetições", sets: ["20", "20", "20"] }
        ]
      }
    ]
  },
  {
    id: "fem_inter_04",
    gender: "Feminino",
    level: "Intermediário",
    name: "Intermediário 04 Feminino (8 Semanas • Isometria & Glúteo 3D) • Oficial",
    duration: "8 Semanas • Divisão ABCD/ABCDE",
    description: "Módulo 09 Feminino: Alto volume de inferiores dividido em 2 dias estratégicos (Quadríceps vs Glúteo/Posterior) com 3s de isometria nos picos de contração.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Quadríceps, Adutores & Glúteo Base (Isometria 3s)",
        notes: "Segurar 3 segundos no pico da Cadeira Extensora • 90s a 120s de descanso nos agachamentos.",
        exercises: [
          { slotId: "fit4_d1_e1", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "ISOMETRIA: 3s segurando no topo em todas as repetições!", sets: ["15 (3s iso)", "15 (3s iso)", "12 (3s iso)", "12 (3s iso)"] },
          { slotId: "fit4_d1_e2", name: "Agachamento Livre", muscle: "Pernas", rest: 120, technique: "5 séries: 2x15 + 3x12 (progredindo carga)", sets: ["15", "15", "12", "12", "12"] },
          { slotId: "fit4_d1_e3", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 90, technique: "Descer bem os joelhos em direção ao peito", sets: ["15", "15", "12", "12", "10"] },
          { slotId: "fit4_d1_e4", name: "Afundo Búlgaro", muscle: "Pernas", rest: 90, technique: "Tronco levemente inclinado p/ ativar glúteo e quadríceps", sets: ["12", "12", "10", "10"] },
          { slotId: "fit4_d1_e5", name: "Cadeira Adutora", muscle: "Pernas", rest: 60, technique: "5 séries de 15 repetições controladas", sets: ["15", "15", "15", "15", "15"] },
          { slotId: "fit4_d1_e6", name: "Panturrilha em Pé", muscle: "Pernas", rest: 45, technique: "6 séries de 15 repetições", sets: ["15", "15", "15", "15", "15", "15"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Superiores (Costas, Ombros & Braços Definidos)",
        notes: "Simetria superior para destacar a proporção cintura-quadril • Cardio 35 min após o treino.",
        exercises: [
          { slotId: "fit4_d2_e1", name: "Puxador Alto Aberto Pronado", muscle: "Costas", rest: 60, technique: "4 séries: 2x15 + 2x12", sets: ["15", "15", "12", "12"] },
          { slotId: "fit4_d2_e2", name: "Remada Baixa c/ Triângulo", muscle: "Costas", rest: 60, technique: "Alongar bem e retrair escápulas", sets: ["15", "15", "12", "12"] },
          { slotId: "fit4_d2_e3", name: "Desenvolvimento Sentado 90º c/ Halter", muscle: "Ombros", rest: 60, technique: "Ombros torneados", sets: ["15", "12", "12", "10"] },
          { slotId: "fit4_d2_e4", name: "Elevação Lateral c/ Halter", muscle: "Ombros", rest: 60, technique: "BI-SET (+) com Elevação Frontal na Polia", sets: ["15+12", "15+12", "12+12", "12+12"] },
          { slotId: "fit4_d2_e5", name: "Facepull", muscle: "Ombros", rest: 60, technique: "Deltoide posterior e postura", sets: ["15", "15", "15", "15"] },
          { slotId: "fit4_d2_e6", name: "Tríceps Testa c/ Corda em Pé", muscle: "Tríceps", rest: 60, technique: "BI-SET (+) com Rosca Unilateral Polia Baixa", sets: ["12+12", "12+12", "12+12", "12+12"] },
          { slotId: "fit4_d2_e7", name: "Prancha Isométrica", muscle: "Abdômen", rest: 60, technique: "4x 2 minutos + Abdominal Canivete 5x15", sets: ["2 min", "2 min", "2 min", "2 min"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Glúteos 3D & Isquiotibiais (Posteriores Completos)",
        notes: "Treino específico para hipertrofia e arredondamento de glúteo máximo, médio e posteriores.",
        exercises: [
          { slotId: "fit4_d3_e1", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 90, technique: "ISOMETRIA: 3s contraindo tudo no topo em cada repetição!", sets: ["15 (3s iso)", "12 (3s iso)", "12 (3s iso)", "10 (3s iso)", "10 (3s iso)"] },
          { slotId: "fit4_d3_e2", name: "Stiff na polia", muscle: "Pernas", rest: 75, technique: "5 séries: 2x15 + 3x12 mantendo tensão constante", sets: ["15", "15", "12", "12", "12"] },
          { slotId: "fit4_d3_e3", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "ISOMETRIA: 3s no pico de contração!", sets: ["12 (3s iso)", "12 (3s iso)", "12 (3s iso)", "12 (3s iso)"] },
          { slotId: "fit4_d3_e4", name: "Cadeira Flexora Em Pé", muscle: "Pernas", rest: 60, technique: "4x12 cada perna sem pausa", sets: ["12", "12", "12", "12"] },
          { slotId: "fit4_d3_e5", name: "Abdução de Quadril", muscle: "Pernas", rest: 60, technique: "Na polia baixa ou Cadeira Abdutora + DROP-SET na última", sets: ["15", "15", "12", "Drop 10-10-10"] },
          { slotId: "fit4_d3_e6", name: "Coice na Polia", muscle: "Pernas", rest: 60, technique: "Foco na divisão glúteo-posterior", sets: ["15", "15", "12", "12"] },
          { slotId: "fit4_d3_e7", name: "Panturrilha Sentado", muscle: "Pernas", rest: 45, technique: "6 séries de 15 repetições", sets: ["15", "15", "15", "15", "15", "15"] }
        ]
      },
      {
        id: "d4",
        label: "Dia 4",
        title: "Glúteo Isolado (2º Estímulo), Core & Cardio Hiit/Liss",
        notes: "Estímulo metabólico extra para glúteos e linha abdominal.",
        exercises: [
          { slotId: "fit4_d4_e1", name: "Levantamento Terra na Polia", muscle: "Pernas", rest: 75, technique: "Foco total na dobradiça de quadril usando os glúteos", sets: ["15", "15", "12", "12"] },
          { slotId: "fit4_d4_e2", name: "Agachamento Sumô na Polia", muscle: "Pernas", rest: 75, technique: "Descer fundo ativando glúteo e interno de coxa", sets: ["15", "15", "12", "12"] },
          { slotId: "fit4_d4_e3", name: "Extensão de Quadril", muscle: "Pernas", rest: 60, technique: "2s de pico de contração em cima", sets: ["15", "15", "15", "15"] },
          { slotId: "fit4_d4_e4", name: "Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "5 séries de 20 repetições (bombeamento)", sets: ["20", "20", "20", "20", "20"] },
          { slotId: "fit4_d4_e5", name: "Abdominal na Polia", muscle: "Abdômen", rest: 45, technique: "BI-SET (+) com Abdominal Oblíquo na Polia", sets: ["20+15", "20+15", "20+15", "20+15"] }
        ]
      }
    ]
  },
  {
    id: "fem_avanc_pro",
    gender: "Feminino",
    level: "Avançado",
    name: "Avançado PRO Feminino • Glúteos & Inferiores Extremos (Módulo 10)",
    duration: "8 Semanas • ABCD/ABCDE (Rest-Pause, Bi-Sets, Iso 3s & RIR 0)",
    description: "Módulo 10 Avançado Feminino do Projeto 60 Dias: Periodização de elite com alta frequência para Glúteos, Isquiotibiais e Quadríceps usando Rest-Pause, Drop-Sets e Cadência 3-1-1.",
    days: [
      {
        id: "d1",
        label: "Dia 1",
        title: "Glúteo Máximo & Isquiotibiais (Força + Rest-Pause)",
        notes: "Cadência 3s na descida • Pausa de 2s a 3s no topo da Elevação Pélvica • Falha real nas Top Sets.",
        exercises: [
          { slotId: "fav_d1_e1", name: "Elevação Pélvica c/ Barra", muscle: "Pernas", rest: 90, technique: "1 Aq + 4 Top Sets + REST-PAUSE na última (falha + 15s + falha)", sets: ["15 (Aq)", "12", "10", "10", "8 + RP"] },
          { slotId: "fav_d1_e2", name: "Stiff", muscle: "Pernas", rest: 90, technique: "Cadência 4-0-1-1 alongando tudo nos posteriores", sets: ["12", "12", "10", "10 (RIR 0)"] },
          { slotId: "fav_d1_e3", name: "Mesa Flexora", muscle: "Pernas", rest: 60, technique: "3s de isometria no topo + DROP-SET triplo na última série", sets: ["12 (3s iso)", "12 (3s iso)", "10 (3s iso)", "Drop 8-8-8"] },
          { slotId: "fav_d1_e4", name: "Afundo Búlgaro", muscle: "Pernas", rest: 90, technique: "Passo mais longo p/ ênfase máxima no glúteo", sets: ["12", "10", "10", "10 (Falha)"] },
          { slotId: "fav_d1_e5", name: "Cadeira Flexora Em Pé", muscle: "Pernas", rest: 60, technique: "REST-PAUSE na última série de cada perna", sets: ["12", "12", "10", "10 + RP"] },
          { slotId: "fav_d1_e6", name: "Coice na Polia", muscle: "Pernas", rest: 45, technique: "BI-SET (+) com Abdução de Quadril na Polia", sets: ["15+15", "12+12", "12+12", "12+12"] }
        ]
      },
      {
        id: "d2",
        label: "Dia 2",
        title: "Dorsal, Deltoides Redondos & Abdômen (Estética V-Taper)",
        notes: "Foco em linha de ombros marcada e costas definidas sem volume excessivo de trapézio.",
        exercises: [
          { slotId: "fav_d2_e1", name: "Pulldown", muscle: "Costas", rest: 60, technique: "BI-SET (+) com Pulley Frente", sets: ["15+12", "15+12", "12+10", "12+10"] },
          { slotId: "fav_d2_e2", name: "Remada Unilateral", muscle: "Costas", rest: 60, technique: "Controle total na polia ou halter", sets: ["12", "12", "10", "10"] },
          { slotId: "fav_d2_e3", name: "Desenvolvimento c/ Halteres", muscle: "Ombros", rest: 75, technique: "4 séries firmes sem roubar", sets: ["12", "12", "10", "10"] },
          { slotId: "fav_d2_e4", name: "Elevação Lateral", muscle: "Ombros", rest: 60, technique: "DROP-SET triplo na última série (10-10-10)", sets: ["15", "15", "12", "12", "Drop 10-10-10"] },
          { slotId: "fav_d2_e5", name: "Crucifixo Inverso Unilateral", muscle: "Ombros", rest: 60, technique: "BI-SET (+) com Facepull para posterior de ombro", sets: ["15+15", "15+15", "12+12", "12+12"] },
          { slotId: "fav_d2_e6", name: "Tríceps Na polia", muscle: "Tríceps", rest: 60, technique: "BI-SET (+) com Rosca Scott na Polia", sets: ["15+12", "12+12", "12+10", "Drop 10-10"] },
          { slotId: "fav_d2_e7", name: "Abdominal na Polia", muscle: "Abdômen", rest: 45, technique: "4x20 + Prancha 4x 2 min", sets: ["20", "20", "20", "20"] }
        ]
      },
      {
        id: "d3",
        label: "Dia 3",
        title: "Quadríceps, Adutores & Panturrilhas (Alta Densidade)",
        notes: "Pré-exaustão na Extensora + Agachamentos profundos e Passadas.",
        exercises: [
          { slotId: "fav_d3_e1", name: "Cadeira Extensora", muscle: "Pernas", rest: 60, technique: "3s de isometria no pico + REST-PAUSE na 4ª e 5ª série", sets: ["15", "12", "12", "10 + RP", "10 + RP"] },
          { slotId: "fav_d3_e2", name: "Agachamento Livre", muscle: "Pernas", rest: 120, technique: "Profundidade total • Cadência 3-1-1", sets: ["15 (Aq)", "12", "10", "10", "8"] },
          { slotId: "fav_d3_e3", name: "Leg Press Pés Paralelos", muscle: "Pernas", rest: 120, technique: "BI-SET (+) com Afundo (Passadas com halteres)", sets: ["12+12", "12+12", "10+12", "10+12"] },
          { slotId: "fav_d3_e4", name: "Agachamento na Polia", muscle: "Pernas", rest: 75, technique: "Sem travar os joelhos no topo (tensão contínua)", sets: ["15", "15", "12", "12"] },
          { slotId: "fav_d3_e5", name: "Cadeira Adutora", muscle: "Pernas", rest: 60, technique: "DROP-SET na última série (12-12-12)", sets: ["15", "15", "15", "Drop 12-12-12"] },
          { slotId: "fav_d3_e6", name: "Panturrilha em Pé", muscle: "Pernas", rest: 45, technique: "6 séries até a falha", sets: ["15", "15", "15", "15", "15", "15"] }
        ]
      },
      {
        id: "d4",
        label: "Dia 4",
        title: "Glúteo Médio/Superior (Projeção) & Detalhamento Posterior",
        notes: "Segundo treino de glúteos da semana focado na parte alta do glúteo e transição glúteo-femoral.",
        exercises: [
          { slotId: "fav_d4_e1", name: "Agachamento Sumô na Polia", muscle: "Pernas", rest: 75, technique: "4 séries pesadas contraindo glúteo na subida", sets: ["15", "12", "12", "10"] },
          { slotId: "fav_d4_e2", name: "Stiff na polia", muscle: "Pernas", rest: 75, technique: "BI-SET (+) com Flexão de Perna na Polia", sets: ["15+12", "12+12", "12+12", "12+12"] },
          { slotId: "fav_d4_e3", name: "Extensão de Quadril", muscle: "Pernas", rest: 60, technique: "Perna estendida na polia baixa c/ 2s de isometria no topo", sets: ["15 (2s iso)", "15 (2s iso)", "12 (2s iso)", "12 (2s iso)"] },
          { slotId: "fav_d4_e4", name: "Cadeira Abdutora", muscle: "Pernas", rest: 60, technique: "DROP-SET triplo na última série (15-12-10)", sets: ["20", "15", "15", "15", "Drop 15-12-10"] },
          { slotId: "fav_d4_e5", name: "Abdominal Oblíquo na Polia", muscle: "Abdômen", rest: 45, technique: "Afina cintura + Cardio final 40 min", sets: ["20", "20", "20", "20"] }
        ]
      }
    ]
  }
];
