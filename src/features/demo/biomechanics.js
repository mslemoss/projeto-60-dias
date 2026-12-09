/**
 * Perfis biomecânicos, GIFs e SVG 2D da demonstração
 */

import { normalizeStr } from "../../core/utils.js";
import { SPECIFIC_EXERCISE_GUIDES } from "../../data/exercise-guides.js";

/*************************************************************************
 * 14B-2. MOTOR DE DEMONSTRAÇÃO: GUIAS TÉCNICOS POR EXERCÍCIO + SVG BIOMECÂNICO 2D
 *************************************************************************/
export function getBiomechanicsProfile(exName) {
  const n = normalizeStr(exName);

  // 1. Verifica primeiro guias dedicados exatos por palavra-chave prioritária
  if (n.includes("pulldown")) return SPECIFIC_EXERCISE_GUIDES["pulldown"];
  if (n.includes("pulover") || n.includes("pullover") || n.includes("pull over")) return SPECIFIC_EXERCISE_GUIDES["pulover"];
  if (n.includes("paralela")) return SPECIFIC_EXERCISE_GUIDES["paralelas"];
  if (n.includes("flexao de punho") || n.includes("punho")) return SPECIFIC_EXERCISE_GUIDES["flexao de punho"];
  if (n.includes("flexoes de braco") || n.includes("flexao de braco")) return SPECIFIC_EXERCISE_GUIDES["flexoes de braco"];
  if ((n.includes("crucifixo") && n.includes("inverso")) || n.includes("posterior de ombro")) return SPECIFIC_EXERCISE_GUIDES["crucifixo inverso"];
  if (n.includes("crucifixo") || n.includes("voador") || n.includes("peck deck")) return SPECIFIC_EXERCISE_GUIDES["crucifixo"];
  if (n.includes("crossover")) return SPECIFIC_EXERCISE_GUIDES["crossover"];
  if (n.includes("facepull")) return SPECIFIC_EXERCISE_GUIDES["facepull"];
  if (n.includes("remada alta")) return SPECIFIC_EXERCISE_GUIDES["remada alta"];
  if (n.includes("encolhimento")) return SPECIFIC_EXERCISE_GUIDES["encolhimento"];
  if (n.includes("elevacao pelvica")) return SPECIFIC_EXERCISE_GUIDES["elevacao pelvica"];
  if (n.includes("coice na polia") || n.includes("extensao de quadril") || n.includes("gluteo") || (n.includes("coice") && !n.includes("triceps"))) return SPECIFIC_EXERCISE_GUIDES["coice"];
  if (n.includes("abdutora") || n.includes("abducao")) return SPECIFIC_EXERCISE_GUIDES["abducao"];
  if (n.includes("adutora") || n.includes("aducao")) return SPECIFIC_EXERCISE_GUIDES["adutora"];
  if (n.includes("panturrilha") || n.includes("gemeos")) return SPECIFIC_EXERCISE_GUIDES["panturrilha"];
  if (n.includes("leg press")) return SPECIFIC_EXERCISE_GUIDES["leg press"];
  if (n.includes("afundo") || n.includes("bulgaro") || n.includes("avanco") || n.includes("passada") || n.includes("recuo")) return SPECIFIC_EXERCISE_GUIDES["afundo"];
  if (n.includes("hiperextensao") || n.includes("lombar")) return SPECIFIC_EXERCISE_GUIDES["hiperextensao lombar"];
  if (n.includes("prancha")) return SPECIFIC_EXERCISE_GUIDES["prancha"];
  if (n.includes("canivete") || n.includes("abdominal inferior") || n.includes("infra")) return SPECIFIC_EXERCISE_GUIDES["abdominal canivete"];

  // 2. Categorias biomecânicas gerais revisadas
  if (n.includes("mergulho")) {
    return {
      pattern: "dips_bar",
      title: "Tríceps Mergulho (Banco ou Máquina)",
      muscles: "Tríceps Braquial (Ênfase Lateral/Longa) • Sinergista: Deltoide Anterior e Peitoral",
      setup: "Mãos apoiadas na largura dos ombros com dedos para frente e ombros baixos longe das orelhas.",
      concentric: "Empurre para cima estendendo os cotovelos completamente sem travar secamente no topo.",
      eccentric: "Desça controladamente com os cotovelos apontando para trás (sem abrir para os lados) até ~90°.",
      mistakes: "Deixar os ombros projetarem para frente na descida ou afastar o quadril do apoio.",
      goldenTip: "Mantenha os cotovelos fechados apontando para trás durante toda a execução."
    };
  }
  if (n.includes("frances") || n.includes("testa")) {
    return {
      pattern: "triceps_overhead",
      title: "Extensão de Tríceps Acima da Cabeça / Testa",
      muscles: "Tríceps Braquial (Máxima ênfase na Cabeça Longa)",
      setup: "Cotovelos apontados para cima (ou levemente inclinados para trás) e travados na largura dos ombros.",
      concentric: "Estenda os antebraços acima da cabeça ou à frente mantendo os cotovelos imóveis no espaço.",
      eccentric: "Desça a carga atrás da cabeça ou em direção à testa/topo da cabeça em 2 a 3 segundos alongando bem a cabeça longa do tríceps.",
      mistakes: "Abrir demais os cotovelos para os lados ou movimentar os ombros junto com o peso.",
      goldenTip: "Quanto maior o alongamento atrás da cabeça mantendo os cotovelos fechados, maior a ativação da cabeça longa do tríceps."
    };
  }
  if (n.includes("triceps")) {
    return {
      pattern: "triceps_ext",
      title: "Extensão de Cotovelos na Polia (Tríceps)",
      muscles: "Tríceps Braquial (Cabeças Lateral, Longa e Medial)",
      setup: "Posicione os pés firmes, contraia o abdômen, mantenha o peito aberto e cole os cotovelos na lateral do tronco.",
      concentric: "Estenda completamente os antebraços movendo apenas a articulação do cotovelo e aperte o tríceps por 1 segundo no final (na corda, abra as pontas no final).",
      eccentric: "Retorne de forma controlada (2 a 3 segundos) até os antebraços passarem ligeiramente de 90°, mantendo o cotovelo imóvel no espaço.",
      mistakes: "Mover os cotovelos para frente e para trás na subida ou jogar os ombros por cima da barra para empurrar mais peso.",
      goldenTip: "O cotovelo funciona como uma dobradiça presa no lugar: se o ombro mexer junto, você está roubando a tensão do tríceps."
    };
  }
  if (n.includes("rosca") || n.includes("biceps")) {
    return {
      pattern: "bicep_curl",
      title: "Flexão de Cotovelos (Isolamento de Bíceps)",
      muscles: "Bíceps Braquial, Braquial Anterior e Braquiorradial",
      setup: "Postura ereta, escápulas estabilizadas para trás, ombros baixos e cotovelos alinhados ao lado das costelas (ou apoiados no banco Scott).",
      concentric: "Suba a carga flexionando exclusivamente os cotovelos até a contração máxima e esprema o bíceps por 1 segundo sem avançar os cotovelos à frente.",
      eccentric: "Desça a carga devagar (2 a 3 segundos) resistindo à gravidade até estender quase totalmente o braço embaixo.",
      mistakes: "Dar impulso com a coluna lombar ('gangorra') ou levantar os cotovelos no final usando o deltoide anterior para descansar.",
      goldenTip: "Mantenha os punhos firmes (neutros, nunca dobrados para trás) e controle a descida até o alongamento completo."
    };
  }
  if (n.includes("pulley") || n.includes("puxador") || n.includes("puxada") || n.includes("barra fixa")) {
    return {
      pattern: "lat_pull",
      title: "Puxada Vertical (Adução / Extensão Escapuloumeral)",
      muscles: "Grande Dorsal (Latíssimo do Dorso), Redondo Maior e Bíceps Braquial",
      setup: "Sente-se com as coxas bem travadas no rolo, estufe o peitoral e inicie o movimento deprimindo as escápulas (abaixando os ombros longe das orelhas).",
      concentric: "Traga a barra ou puxador em direção à parte alta do peitoral (clavícula), apontando os cotovelos para baixo e para o quadril.",
      eccentric: "Retorne a carga controladamente em 2 a 3 segundos deixando as escápulas subirem no topo para alongar toda a dorsal, sem soltar o tronco.",
      mistakes: "Puxar a barra atrás da nuca (lesivo para cervical e manguito) ou deitar o corpo todo para trás transformando em remada.",
      goldenTip: "Destrave as escápulas para baixo 1 fração de segundo antes de dobrar os cotovelos."
    };
  }
  if (n.includes("remada") || n.includes("serrote") || n.includes("cavalinho")) {
    return {
      pattern: "horizontal_row",
      title: "Remada Horizontal (Retração Escapular + Extensão)",
      muscles: "Dorsal, Trapézio Médio/Inferior, Romboides e Deltoide Posterior",
      setup: "Mantenha a coluna 100% neutra (na remada curvada/cavalinho, incline o tronco a ~45° empurrando o quadril para trás; na baixa, sente-se sobre os ísquios com peito alto).",
      concentric: "Inicie retraindo as escápulas e puxe a carga em direção à linha do umbigo/abdômen inferior, mantendo os cotovelos próximos ao tronco.",
      eccentric: "Alongue os braços à frente de forma controlada deixando as escápulas abrirem levemente no final sem arredondar a região lombar.",
      mistakes: "Encolher os ombros para as orelhas usando o trapézio superior ou puxar para a altura do pescoço.",
      goldenTip: "Direcione o cotovelo para trás em direção ao seu bolso traseiro para recrutar ao máximo a parte baixa do grande dorsal."
    };
  }
  if (n.includes("supino") || n.includes("peitoral")) {
    return {
      pattern: "chest_press",
      title: "Empurrar Horizontal (Pressão de Peitoral)",
      muscles: "Peitoral Maior, Deltoide Anterior e Tríceps Braquial",
      setup: "Deite-se no banco, feche e abaixe as escápulas contra o estofado ('guarde as escápulas no bolso de trás'), mantenha os pés firmes no chão e punhos retos.",
      concentric: "Empurre a barra ou halteres verticalmente até alinhar acima dos ombros, mantendo o peito estufado (sem descolar os ombros do banco no topo).",
      eccentric: "Desça a carga em 2 a 3 segundos com os cotovelos levemente fechados (45° a 60° em relação ao tronco) até a linha média/inferior do peitoral.",
      mistakes: "Abrir os cotovelos a 90° na linha do pescoço (sobrecarga articular no ombro) ou quicar a barra no peito.",
      goldenTip: "Durante toda a subida, mantenha as costas cravadas no banco; se o ombro subir junto com a barra, o deltoide rouba o estímulo do peito."
    };
  }
  if (n.includes("desenvolvimento") || n.includes("arnold")) {
    return {
      pattern: "overhead_press",
      title: "Desenvolvimento de Ombros (Empurrar Vertical)",
      muscles: "Deltoide Anterior e Lateral • Sinergista: Tríceps Braquial e Serrátil",
      setup: "Sentado no banco (ou a 90°/75°), coluna apoiada, abdômen firme e antebraços na vertical alinhados abaixo dos halteres.",
      concentric: "Empurre os halteres acima da cabeça seguindo o plano escapular (~15°-30° à frente) até quase estender os cotovelos, sem bater os pesos no topo.",
      eccentric: "Desça controladamente em 2 a 3 segundos até a altura das orelhas/queixo mantendo os cotovelos sempre abaixo dos punhos.",
      mistakes: "Arquear excessivamente a lombar para empurrar mais carga ou abrir os cotovelos totalmente para trás.",
      goldenTip: "No Arnold Press, gire os punhos suavemente durante a subida sem jogar os cotovelos para trás da linha dos ombros."
    };
  }
  if (n.includes("elevacao") || n.includes("ombro")) {
    return {
      pattern: "shoulder_raise",
      title: "Elevação de Ombros (Lateral / Frontal)",
      muscles: n.includes("frontal")
        ? "Deltoide Anterior • Estabilizador: Core e Serrátil"
        : "Deltoide Lateral • Estabilizador: Manguito Rotador",
      setup: "Tronco firme, abdômen contraído, escápulas deprimidas e cotovelos levemente destravados no plano escapular (~15° à frente).",
      concentric: "Eleve os pesos até a linha dos ombros (90°) conduzindo o movimento pelos cotovelos, sem elevar o trapézio junto.",
      eccentric: "Desça resistindo ao peso por 2 a 3 segundos e pare a cerca de 10 cm da coxa para não perder a tensão no deltoide.",
      mistakes: "Balançar o quadril para jogar o peso para cima ou subir os ombros junto com o trapézio.",
      goldenTip: "Na elevação lateral, pense em jogar os halteres 'para longe das paredes laterais', e não para o teto."
    };
  }
  if (n.includes("stiff") || n.includes("terra") || n.includes("bom dia")) {
    return {
      pattern: "hip_hinge",
      title: "Dobradiça de Quadril (Hip Hinge • Cadeia Posterior)",
      muscles: "Isquiotibiais (Posterior de Coxa), Glúteo Máximo e Eretores da Espinha",
      setup: "Pés na largura do quadril, coluna neutra, peito aberto, escápulas firmes e joelhos levemente destravados (semiflexionados fixos no Stiff).",
      concentric: "Suba o tronco projetando o quadril para frente e contraindo glúteos e posteriores até ficar ereto (sem jogar as costas para trás no final).",
      eccentric: "Inicie o movimento empurrando o quadril lá para trás (como se fosse fechar uma porta com o glúteo), mantendo a barra/halteres deslizando colados na coxa e canela até sentir o limite de alongamento do posterior.",
      mistakes: "Arredondar a coluna lombar para tentar tocar o chão ou afastar a barra das pernas sobrecarregando os discos vertebrais.",
      goldenTip: "O movimento termina assim que o seu quadril para de ir para trás (geralmente no meio da canela); descer além disso só dobra a sua lombar!"
    };
  }
  if (n.includes("extensora") || n.includes("flexora") || n.includes("flexor") || n.includes("flexao de perna")) {
    return {
      pattern: "knee_isolation",
      title: "Isolamento de Joelho (Extensora / Flexora)",
      muscles: n.includes("extensora")
        ? "Quadríceps Femoral (Reto Femoral, Vasto Lateral, Medial e Intermédio)"
        : "Isquiotibiais (Bíceps Femoral, Semitendíneo e Semimembranáceo)",
      setup: "Alinhe o eixo giratório da máquina exatamente com a linha lateral do seu joelho e posicione o rolo acima do tornozelo. Segure firme nas manoplas colando o quadril no banco.",
      concentric: n.includes("extensora")
        ? "Estenda os joelhos completamente até o topo e segure de 1 a 3 segundos de isometria máxima contraindo o quadríceps."
        : "Flexione os joelhos trazendo o rolo/halter o máximo possível em direção ao posterior da coxa e segure 1 a 2 segundos na contração.",
      eccentric: "Retorne a carga lentamente em 3 segundos até o início do movimento sem deixar as placas baterem.",
      mistakes: "Levantar o quadril do banco na mesa/cadeira flexora ou chutar o peso com impulso na extensora.",
      goldenTip: "Segure com força nas alças laterais puxando seu quadril contra o assento: isso aumenta drasticamente a produção de força da coxa."
    };
  }
  if (n.includes("agachamento") || n.includes("hack")) {
    return {
      pattern: "squat_lunge",
      title: "Agachamento (Livre, Smith, Polia, Sumô ou Bola)",
      muscles: "Quadríceps Femoral, Glúteo Máximo e Adutores Magnos",
      setup: "Pés totalmente apoiados (calcanhar, lateral e dedão formando um tripé firme), abdômen pressurizado (bracing) e coluna neutra.",
      concentric: "Empurre o solo com toda a planta do pé mantendo os joelhos alinhados na direção da ponta dos pés até estender sem travar secamente.",
      eccentric: "Desça controladamente flexionando quadril e joelhos até atingir pelo menos 90° (ou a máxima amplitude com pelve neutra).",
      mistakes: "Deixar os joelhos caírem para dentro (valgo dinâmico) na subida ou tirar os calcanhares do apoio.",
      goldenTip: "Abra levemente os joelhos para fora acompanhando a ponta dos pés durante toda a descida e subida."
    };
  }
  if (n.includes("abdominal") || n.includes("obliquo") || n.includes("supra")) {
    return {
      pattern: "ab_crunch",
      title: "Flexão da Coluna (Isolamento Abdominal)",
      muscles: "Reto Abdominal e Oblíquos Externo/Interno",
      setup: "Na polia alta ajoelhado ou no banco reto: posicione a pelve neutra e concentre-se em aproximar as costelas da bacia.",
      concentric: "Solte todo o ar pela boca enquanto enrola a coluna torácica ('enrolando vértebra por vértebra') e segure 1 segundo espremendo o abdômen.",
      eccentric: "Inspire retornando devagar até alongar a parede abdominal sem perder a tensão.",
      mistakes: "No abdominal na polia, sentar nos calcanhares mexendo o quadril com a coluna reta; no banco, puxar o pescoço com as mãos.",
      goldenTip: "Se a sua coluna não curvar como um 'C', quem está trabalhando é o flexor do quadril (iliopsoas) e não o abdômen!"
    };
  }

  // Fallback seguro
  return SPECIFIC_EXERCISE_GUIDES["pulldown"];
}

// Coleção verificada de GIFs animados reais (gifdotreino.com + gymvisual.com, com fallback automático para SVG 2D offline)
function getGifDoTreinoUrl(exName, pattern) {
  const n = normalizeStr(exName || "");

  // Abdômen, Core & Lombar
  if (n.includes("prancha")) return "https://gymvisual.com/img/p/9/0/3/8/9038.gif";
  if (n.includes("hiperextensao") || n.includes("lombar")) return "https://gymvisual.com/img/p/2/0/8/2/5/20825.gif";
  if (n.includes("canivete")) return "https://gymvisual.com/img/p/5/2/4/5/5245.gif";
  if (n.includes("obliquo")) return "https://gymvisual.com/img/p/2/1/6/2/0/21620.gif";
  if (n.includes("abdominal na polia")) return "https://gymvisual.com/img/p/2/5/2/2/2/25222.gif";
  if (n.includes("abdominal inferior")) return "https://gymvisual.com/img/p/5/8/5/9/5859.gif";
  if (n.includes("abdominal") && n.includes("peso")) return "https://gymvisual.com/img/p/5/5/5/4/5554.gif";
  if (n.includes("abdominal")) return "https://www.gifdotreino.com/Exercicios/Mobilidade/Contra%C3%A7%C3%A3o%20abdominal.gif";

  // Peitoral
  if (n.includes("flexoes de braco") || n.includes("flexao de braco")) return "https://www.gifdotreino.com/Exercicios/Calistenia/Flex%C3%A3o.gif";
  if (n.includes("paralela")) return "https://www.gifdotreino.com/Exercicios/Peitoral/Paralelas.gif";
  if (n.includes("pulover") || n.includes("pullover") || n.includes("pull over")) return "https://www.gifdotreino.com/Exercicios/Peitoral/Pullover%20com%20haltere.gif";
  if (n.includes("crossover") && n.includes("polia baixa")) return "https://gymvisual.com/img/p/4/9/1/2/4912.gif";
  if (n.includes("crossover") && n.includes("unilateral")) return "https://gymvisual.com/img/p/6/5/2/9/6529.gif";
  if (n.includes("crossover")) return "https://www.gifdotreino.com/Exercicios/Peitoral/Cross%20over%20polia%20Alta.gif";
  if (n.includes("supino declinado")) return "https://gymvisual.com/img/p/4/7/6/4/4764.gif";
  if (n.includes("supino inclinado") && n.includes("smith")) return "https://gymvisual.com/img/p/1/4/1/6/5/14165.gif";
  if (n.includes("supino") && n.includes("smith")) return "https://gymvisual.com/img/p/1/7/5/5/7/17557.gif";
  if (n.includes("supino inclinado") && n.includes("halter")) return "https://www.gifdotreino.com/Exercicios/Peitoral/Supino%20Inclinado%20com%20Halteres.gif";
  if (n.includes("supino inclinado")) return "https://gymvisual.com/img/p/4/7/7/8/4778.gif";
  if (n.includes("supino reto") && n.includes("halter")) return "https://gymvisual.com/img/p/5/0/2/2/5022.gif";
  if (n.includes("supino")) return "https://www.gifdotreino.com/Exercicios/Peitoral/Supino%20Reto.gif";
  if (n.includes("crucifixo") && n.includes("maquina") && n.includes("inverso")) return "https://gymvisual.com/img/p/5/3/3/9/5339.gif";
  if (n.includes("crucifixo") && n.includes("inverso")) return "https://www.gifdotreino.com/Exercicios/Ombros/Crucifixo%20inverso%20unilateral%20com%20cabo.gif";
  if ((n.includes("crucifixo") && n.includes("maquina")) || n.includes("voador")) return "https://gymvisual.com/img/p/5/7/4/0/5740.gif";
  if (n.includes("crucifixo inclinado") && n.includes("cabo")) return "https://gymvisual.com/img/p/4/2/4/1/7/42417.gif";
  if (n.includes("crucifixo inclinado")) return "https://gymvisual.com/img/p/1/0/2/8/1/10281.gif";
  if (n.includes("crucifixo reto") && n.includes("halter")) return "https://gymvisual.com/img/p/1/0/2/8/0/10280.gif";
  if (n.includes("crucifixo")) return "https://www.gifdotreino.com/Exercicios/Peitoral/Crucifixo%20com%20halteres.gif";

  // Costas & Dorsal
  if (n.includes("facepull")) return "https://gymvisual.com/img/p/2/4/8/0/6/24806.gif";
  if (n.includes("barra fixa")) return "https://gymvisual.com/img/p/5/3/8/6/5386.gif";
  if (n.includes("puxador") && n.includes("supinado")) return "https://gymvisual.com/img/p/5/4/0/7/5407.gif";
  if (n.includes("puxador") && n.includes("triangulo")) return "https://gymvisual.com/img/p/5/7/5/7/5757.gif";
  if (n.includes("pulldown") && n.includes("corda")) return "https://www.gifdotreino.com/Exercicios/Costas/Pulldown%20com%20corda.gif";
  if (n.includes("pulldown")) return "https://gymvisual.com/img/p/3/8/5/7/5/38575.gif";
  if (n.includes("puxador alto aberto")) return "https://gymvisual.com/img/p/9/7/4/0/9740.gif";
  if (n.includes("puxador") || n.includes("pulley frente")) return "https://www.gifdotreino.com/Exercicios/Costas/Puxada%20Alta.gif";
  if (n.includes("remada alta")) return "https://www.gifdotreino.com/Exercicios/Trap%C3%A9zio/Remada%20Alta%20Com%20Barra%20W.gif";
  if (n.includes("remada cavalinho")) return "https://gymvisual.com/img/p/5/3/4/4/5344.gif";
  if (n.includes("remada baixa") && n.includes("barra reta")) return "https://gymvisual.com/img/p/7/3/2/6/7326.gif";
  if (n.includes("remada baixa")) return "https://gymvisual.com/img/p/1/2/5/7/5/12575.gif";
  if (n.includes("remada serrote")) return "https://gymvisual.com/img/p/1/0/4/0/3/10403.gif";
  if (n.includes("remada unilateral") && n.includes("halter")) return "https://gymvisual.com/img/p/5/3/2/6/5326.gif";
  if (n.includes("remada unilateral")) return "https://gymvisual.com/img/p/1/4/1/6/3/14163.gif";
  if (n.includes("remada curvada") && n.includes("supinada")) return "https://gymvisual.com/img/p/6/6/0/8/6608.gif";
  if (n.includes("remada curvada") && n.includes("pronada")) return "https://gymvisual.com/img/p/1/0/6/1/9/10619.gif";
  if (n.includes("remada curvada") && n.includes("halter")) return "https://gymvisual.com/img/p/1/0/0/6/9/10069.gif";
  if (n.includes("remada")) return "https://www.gifdotreino.com/Exercicios/Costas/Remada%20Curvada%20com%20Barra.gif";
  if (n.includes("terra") && n.includes("polia")) return "https://gymvisual.com/img/p/4/8/9/0/4890.gif";
  if (n.includes("terra")) return "https://gymvisual.com/img/p/2/0/8/3/1/20831.gif";

  // Ombros & Trapézio
  if (n.includes("encolhimento") && n.includes("halter")) return "https://www.gifdotreino.com/Exercicios/Trap%C3%A9zio/Encolhimento%20com%20Halteres.gif";
  if (n.includes("encolhimento")) return "https://gymvisual.com/img/p/4/8/3/1/4831.gif";
  if (n.includes("arnold")) return "https://gymvisual.com/img/p/8/7/3/9/8739.gif";
  if (n.includes("desenvolvimento") && n.includes("90")) return "https://gymvisual.com/img/p/5/1/4/5/5145.gif";
  if (n.includes("desenvolvimento") && n.includes("sentado")) return "https://gymvisual.com/img/p/5/1/4/6/5146.gif";
  if (n.includes("desenvolvimento")) return "https://www.gifdotreino.com/Exercicios/Ombros/Desenvolvimento%20de%20Ombro%20no%20Banco%20com%20Halteres.gif";
  if (n.includes("elevacao lateral") && n.includes("polia")) return "https://gymvisual.com/img/p/4/2/6/0/6/42606.gif";
  if (n.includes("elevacao lateral") && n.includes("halter")) return "https://www.gifdotreino.com/Exercicios/Ombros/Eleva%C3%A7%C3%A3o%20lateral%20alternada%20com%20halteres.gif";
  if (n.includes("elevacao lateral")) return "https://gymvisual.com/img/p/5/1/3/7/5137.gif";
  if (n.includes("elevacao frontal") && n.includes("polia")) return "https://gymvisual.com/img/p/4/8/9/5/4895.gif";
  if (n.includes("elevacao frontal") && n.includes("barra")) return "https://gymvisual.com/img/p/4/7/7/2/4772.gif";
  if (n.includes("elevacao frontal")) return "https://www.gifdotreino.com/Exercicios/Ombros/Eleva%C3%A7%C3%A3o%20Frontal%20Alternada%20Com%20Halteres.gif";

  // Bíceps & Antebraço
  if (n.includes("punho")) return "https://www.gifdotreino.com/Exercicios/Antebra%C3%A7os/Flex%C3%A3o%20de%20Punho%20com%20Halteres.gif";
  if (n.includes("scott") && n.includes("maquina")) return "https://gymvisual.com/img/p/1/2/5/7/4/12574.gif";
  if (n.includes("scott") && n.includes("polia")) return "https://gymvisual.com/img/p/2/8/2/8/9/28289.gif";
  if (n.includes("scott")) return "https://www.gifdotreino.com/Exercicios/B%C3%ADceps/Rosca%20Scott%20com%20Barra%20W.gif";
  if (n.includes("rosca concentrada") && n.includes("polia")) return "https://gymvisual.com/img/p/7/2/4/4/7244.gif";
  if (n.includes("rosca concentrada")) return "https://gymvisual.com/img/p/2/8/1/1/8/28118.gif";
  if (n.includes("rosca unilateral") && n.includes("polia")) return "https://gymvisual.com/img/p/4/8/8/9/4889.gif";
  if (n.includes("rosca martelo") || n.includes("rosca cabo corda")) return "https://gymvisual.com/img/p/4/8/9/9/4899.gif";
  if (n.includes("rosca inversa") && n.includes("barra w")) return "https://gymvisual.com/img/p/2/4/7/5/8/24758.gif";
  if (n.includes("rosca inversa")) return "https://gymvisual.com/img/p/4/9/3/9/4939.gif";
  if (n.includes("rosca alternada")) return "https://gymvisual.com/img/p/5/0/1/8/5018.gif";
  if (n.includes("rosca direta") && n.includes("barra w")) return "https://gymvisual.com/img/p/5/1/8/8/5188.gif";
  if (n.includes("rosca")) return "https://www.gifdotreino.com/Exercicios/B%C3%ADceps/Rosca%20Direta%20com%20Barra.gif";

  // Tríceps
  if (n.includes("frances") && n.includes("unilateral")) return "https://www.gifdotreino.com/Exercicios/Tr%C3%ADceps/Extens%C3%A3o%20de%20tr%C3%ADceps%20com%20haltere%20em%20prona%C3%A7%C3%A3o%20com%20um%20bra%C3%A7o.gif";
  if (n.includes("frances")) return "https://gymvisual.com/img/p/4/9/2/7/4927.gif";
  if (n.includes("testa") && n.includes("corda")) return "https://gymvisual.com/img/p/2/1/6/1/9/21619.gif";
  if (n.includes("testa")) return "https://www.gifdotreino.com/Exercicios/Tr%C3%ADceps/Extens%C3%A3o%20de%20Tr%C3%ADceps%20Testa%20Declinado%20Fechado.gif";
  if (n.includes("triceps") && n.includes("inverso")) return "https://gymvisual.com/img/p/2/4/7/8/6/24786.gif";
  if (n.includes("triceps") && n.includes("coice")) return "https://gymvisual.com/img/p/5/0/7/4/5074.gif";
  if (n.includes("mergulho")) return "https://gymvisual.com/img/p/5/5/3/7/5537.gif";
  if (n.includes("triceps") && (n.includes("barra") || n.includes("na polia")) && !n.includes("corda")) return "https://gymvisual.com/img/p/2/7/6/2/8/27628.gif";
  if (n.includes("triceps")) return "https://www.gifdotreino.com/Exercicios/Tr%C3%ADceps/Tr%C3%ADceps%20pulley%20corda.gif";

  // Pernas, Glúteos & Panturrilhas
  if ((n.includes("panturrilha") || n.includes("gemeos")) && n.includes("leg press")) return "https://gymvisual.com/img/p/6/6/5/4/6654.gif";
  if ((n.includes("panturrilha") || n.includes("gemeos")) && n.includes("sentad")) return "https://www.gifdotreino.com/Exercicios/Panturrilhas/Eleva%C3%A7%C3%A3o%20de%20Panturrilha%20Sentado%20com%20Alavanca.gif";
  if (n.includes("panturrilha") || n.includes("gemeos")) return "https://www.gifdotreino.com/Exercicios/Panturrilhas/Panturrilhas%20em%20P%C3%A9.gif";
  if (n.includes("leg press") && n.includes("abduz")) return "https://gymvisual.com/img/p/1/8/3/2/5/18325.gif";
  if (n.includes("leg press")) return "https://www.gifdotreino.com/Exercicios/Pernas/Leg%20Press.gif";
  if (n.includes("extensora")) return "https://www.gifdotreino.com/Exercicios/Pernas/Cadeira%20extensora.gif";
  if (n.includes("mesa flexora") || n.includes("flexor deitado")) return "https://gymvisual.com/img/p/5/3/2/3/5323.gif";
  if (n.includes("flexor sentado")) return "https://gymvisual.com/img/p/1/0/4/8/2/10482.gif";
  if (n.includes("flexora") || n.includes("flexor") || n.includes("flexao de perna")) return "https://www.gifdotreino.com/Exercicios/Pernas/Cadeira%20flexora.gif";
  if (n.includes("stiff") && n.includes("polia")) return "https://gymvisual.com/img/p/1/4/8/2/3/14823.gif";
  if (n.includes("stiff") && n.includes("barra")) return "https://www.gifdotreino.com/Exercicios/Pernas/Stiff%20com%20barra.gif";
  if (n.includes("stiff")) return "https://gymvisual.com/img/p/5/1/7/3/5173.gif";
  if (n.includes("agachamento") && n.includes("sumo") && n.includes("polia")) return "https://gymvisual.com/img/p/9/8/1/3/9813.gif";
  if (n.includes("agachamento") && n.includes("sumo")) return "https://gymvisual.com/img/p/2/0/2/7/8/20278.gif";
  if (n.includes("agachamento") && n.includes("smith")) return "https://gymvisual.com/img/p/5/4/9/4/5494.gif";
  if (n.includes("agachamento") && n.includes("polia")) return "https://gymvisual.com/img/p/4/1/8/0/4/41804.gif";
  if (n.includes("agachamento") && n.includes("bola")) return "https://gymvisual.com/img/p/7/0/2/9/7029.gif";
  if (n.includes("agachamento")) return "https://www.gifdotreino.com/Exercicios/Pernas/Agachamento%20Barra.gif";
  if (n.includes("bulgaro")) return "https://gymvisual.com/img/p/1/4/7/3/2/14732.gif";
  if (n.includes("avanco") && n.includes("smith")) return "https://gymvisual.com/img/p/1/4/9/5/5/14955.gif";
  if (n.includes("passada") && n.includes("halter")) return "https://gymvisual.com/img/p/2/3/7/4/1/23741.gif";
  if (n.includes("passada")) return "https://gymvisual.com/img/p/2/3/7/0/9/23709.gif";
  if (n.includes("afundo") || n.includes("avanco")) return "https://www.gifdotreino.com/Exercicios/Pernas/Afundo%20com%20Halteres.gif";
  if (n.includes("extensao de quadril")) return "https://www.gifdotreino.com/Exercicios/Gl%C3%BAteos/Extens%C3%A3o%20de%20Quadril%20com%20Cabo.gif";
  if (n.includes("coice na polia") || n.includes("gluteo") || (n.includes("coice") && !n.includes("triceps"))) return "https://www.gifdotreino.com/Exercicios/Gl%C3%BAteos/Gluteos%20Coice%20nilateral%20Polia%20Baixa.gif";
  if (n.includes("elevacao pelvica")) return "https://www.gifdotreino.com/Exercicios/Gl%C3%BAteos/Eleva%C3%A7%C3%A3o%20P%C3%A9lvica%20Com%20Barra.gif";
  if (n.includes("adutora")) return "https://gymvisual.com/img/p/2/4/9/4/6/24946.gif";
  if (n.includes("abdutora") || n.includes("abducao")) return "https://www.gifdotreino.com/Exercicios/Gl%C3%BAteos/Abdu%C3%A7%C3%A3o%20Lateral%20do%20Quadril%20com%20Alavanca.gif";
  return null;
}

// Constrói a demonstração animada (GIF real gifdotreino.com com fallback automático para SVG 2D)
export function buildBiomechanicsSVG(pattern, exName) {
  const commonDefs = `
    <defs>
      <radialGradient id="jointGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#10B981" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#10B981" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="muscleActiveGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#10B981"/>
        <stop offset="100%" stop-color="#06B6D4"/>
      </linearGradient>
    </defs>
    <line x1="20" y1="192" x2="300" y2="192" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>
    <line x1="40" y1="30" x2="40" y2="192" stroke="#1E293B" stroke-width="1" stroke-dasharray="3 3"/>
    <line x1="160" y1="30" x2="160" y2="192" stroke="#1E293B" stroke-width="1" stroke-dasharray="3 3"/>
    <line x1="280" y1="30" x2="280" y2="192" stroke="#1E293B" stroke-width="1" stroke-dasharray="3 3"/>
  `;

  let illustration = "";

  switch (pattern) {
    case "lat_pull":
      illustration = `
        <rect x="68" y="20" width="12" height="172" rx="3" fill="#334155"/>
        <line x1="74" y1="24" x2="180" y2="24" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
        <circle cx="175" cy="26" r="6" fill="#F59E0B"/>
        <rect x="148" y="145" width="48" height="8" rx="3" fill="#475569"/>
        <line x1="172" y1="153" x2="172" y2="192" stroke="#475569" stroke-width="6"/>
        <circle cx="176" cy="76" r="11" fill="#94A3B8"/>
        <line x1="175" y1="88" x2="172" y2="145" stroke="url(#muscleActiveGrad)" stroke-width="12" stroke-linecap="round" class="bio-muscle-pulse"/>
        <line x1="172" y1="145" x2="142" y2="148" stroke="#64748B" stroke-width="9" stroke-linecap="round"/>
        <line x1="142" y1="148" x2="142" y2="190" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
        <g class="bio-anim-group" style="transform-origin: 175px 96px; animation: bioPullDown var(--bio-duration, 2.6s) ease-in-out infinite;">
          <line x1="175" y1="26" x2="175" y2="62" stroke="#F59E0B" stroke-width="2.5" stroke-dasharray="4 2"/>
          <line x1="152" y1="62" x2="198" y2="62" stroke="#E2E8F0" stroke-width="5" stroke-linecap="round"/>
          <line x1="175" y1="96" x2="160" y2="62" stroke="#10B981" stroke-width="7" stroke-linecap="round"/>
          <line x1="175" y1="96" x2="190" y2="62" stroke="#06B6D4" stroke-width="7" stroke-linecap="round"/>
        </g>
        <text x="195" y="118" fill="#10B981" font-size="9" font-weight="bold">DORSAL ATIVO</text>
      `;
      break;

    case "straight_pulldown":
      illustration = `
        <rect x="75" y="20" width="12" height="172" rx="3" fill="#334155"/>
        <circle cx="87" cy="34" r="6" fill="#F59E0B"/>
        <circle cx="195" cy="68" r="11" fill="#94A3B8"/>
        <line x1="192" y1="80" x2="205" y2="136" stroke="url(#muscleActiveGrad)" stroke-width="12" stroke-linecap="round" class="bio-muscle-pulse"/>
        <line x1="205" y1="136" x2="195" y2="190" stroke="#64748B" stroke-width="9" stroke-linecap="round"/>
        <g class="bio-anim-group" style="transform-origin: 192px 86px; animation: bioCurlArm var(--bio-duration, 2.6s) ease-in-out infinite;">
          <line x1="87" y1="34" x2="142" y2="75" stroke="#F59E0B" stroke-width="2" stroke-dasharray="4 2"/>
          <line x1="192" y1="86" x2="142" y2="75" stroke="#10B981" stroke-width="8" stroke-linecap="round"/>
          <circle cx="142" cy="75" r="5" fill="#E2E8F0"/>
        </g>
        <text x="125" y="48" fill="#10B981" font-size="9" font-weight="bold">ARCO COM BRAÇO ESTENDIDO</text>
      `;
      break;

    case "pullover_arc":
      illustration = `
        <rect x="92" y="138" width="135" height="10" rx="4" fill="#475569"/>
        <line x1="112" y1="148" x2="112" y2="192" stroke="#475569" stroke-width="6"/>
        <line x1="204" y1="148" x2="204" y2="192" stroke="#475569" stroke-width="6"/>
        <circle cx="110" cy="124" r="10" fill="#94A3B8"/>
        <line x1="124" y1="128" x2="196" y2="128" stroke="url(#muscleActiveGrad)" stroke-width="13" stroke-linecap="round" class="bio-muscle-pulse"/>
        <line x1="196" y1="128" x2="228" y2="145" stroke="#64748B" stroke-width="9" stroke-linecap="round"/>
        <line x1="228" y1="145" x2="228" y2="190" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
        <g class="bio-anim-group" style="transform-origin: 138px 125px; animation: bioPulloverArc var(--bio-duration, 2.8s) ease-in-out infinite;">
          <line x1="138" y1="125" x2="138" y2="70" stroke="#10B981" stroke-width="8" stroke-linecap="round"/>
          <rect x="128" y="60" width="20" height="12" rx="4" fill="#F59E0B"/>
        </g>
        <path d="M 85 78 Q 112 52 145 64" fill="none" stroke="#10B981" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="108" y="42" fill="#10B981" font-size="9" font-weight="bold">ARCO DO PULÔVER (DORSAL/PEITO)</text>
      `;
      break;

    case "dips_bar":
      illustration = `
        <line x1="115" y1="88" x2="115" y2="192" stroke="#475569" stroke-width="6"/>
        <line x1="205" y1="88" x2="205" y2="192" stroke="#475569" stroke-width="6"/>
        <line x1="100" y1="88" x2="220" y2="88" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
        <g class="bio-anim-group" style="animation: bioDipMove var(--bio-duration, 2.5s) ease-in-out infinite;">
          <circle cx="160" cy="48" r="11" fill="#94A3B8"/>
          <rect x="145" y="62" width="30" height="54" rx="8" fill="url(#muscleActiveGrad)" class="bio-muscle-pulse"/>
          <line x1="148" y1="68" x2="115" y2="88" stroke="#10B981" stroke-width="7" stroke-linecap="round"/>
          <line x1="172" y1="68" x2="205" y2="88" stroke="#06B6D4" stroke-width="7" stroke-linecap="round"/>
          <line x1="152" y1="116" x2="152" y2="158" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
          <line x1="168" y1="116" x2="168" y2="158" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
        </g>
        <text x="95" y="28" fill="#10B981" font-size="9" font-weight="bold">PARALELAS / MERGULHO (OMBROS BAIXOS)</text>
      `;
      break;

    case "horizontal_row":
      illustration = `
        <rect x="62" y="40" width="12" height="152" rx="3" fill="#334155"/>
        <circle cx="76" cy="118" r="6" fill="#F59E0B"/>
        <circle cx="195" cy="74" r="11" fill="#94A3B8"/>
        <line x1="195" y1="86" x2="195" y2="145" stroke="url(#muscleActiveGrad)" stroke-width="12" stroke-linecap="round" class="bio-muscle-pulse"/>
        <line x1="195" y1="145" x2="130" y2="145" stroke="#64748B" stroke-width="9" stroke-linecap="round"/>
        <line x1="130" y1="145" x2="115" y2="188" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
        <g class="bio-anim-group" style="animation: bioRowBack var(--bio-duration, 2.6s) ease-in-out infinite;">
          <line x1="76" y1="118" x2="162" y2="118" stroke="#F59E0B" stroke-width="2.5" stroke-dasharray="4 2"/>
          <polygon points="158,110 158,126 168,118" fill="#E2E8F0"/>
          <line x1="195" y1="96" x2="164" y2="118" stroke="#10B981" stroke-width="8" stroke-linecap="round"/>
        </g>
        <text x="130" y="55" fill="#10B981" font-size="9" font-weight="bold">RETRAÇÃO ESCAPULAR</text>
      `;
      break;

    case "chest_press":
      illustration = `
        <rect x="95" y="138" width="135" height="10" rx="4" fill="#475569"/>
        <line x1="115" y1="148" x2="115" y2="192" stroke="#475569" stroke-width="6"/>
        <line x1="205" y1="148" x2="205" y2="192" stroke="#475569" stroke-width="6"/>
        <circle cx="112" cy="124" r="10" fill="#94A3B8"/>
        <line x1="126" y1="128" x2="198" y2="128" stroke="url(#muscleActiveGrad)" stroke-width="13" stroke-linecap="round" class="bio-muscle-pulse"/>
        <line x1="198" y1="128" x2="232" y2="145" stroke="#64748B" stroke-width="9" stroke-linecap="round"/>
        <line x1="232" y1="145" x2="232" y2="190" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
        <g class="bio-anim-group" style="animation: bioPressUp var(--bio-duration, 2.6s) ease-in-out infinite;">
          <line x1="145" y1="125" x2="145" y2="75" stroke="#10B981" stroke-width="8" stroke-linecap="round"/>
          <rect x="128" y="64" width="34" height="12" rx="4" fill="#F59E0B"/>
          <circle cx="145" cy="70" r="3" fill="#FFF"/>
        </g>
        <text x="108" y="45" fill="#10B981" font-size="9" font-weight="bold">ESCÁPULAS TRAVADAS NO APOIO</text>
      `;
      break;

    case "chest_fly":
      illustration = `
        <rect x="142" y="75" width="36" height="85" rx="8" fill="#334155"/>
        <circle cx="160" cy="64" r="12" fill="#94A3B8"/>
        <ellipse cx="160" cy="96" rx="22" ry="11" fill="url(#muscleActiveGrad)" class="bio-muscle-pulse"/>
        <g class="bio-anim-group" style="transform-origin: 140px 96px; animation: bioSwingArm var(--bio-duration, 2.6s) ease-in-out infinite;">
          <path d="M 140 96 Q 105 88 92 108" fill="none" stroke="#10B981" stroke-width="8" stroke-linecap="round"/>
          <circle cx="92" cy="108" r="7" fill="#F59E0B"/>
        </g>
        <g class="bio-anim-group" style="transform-origin: 180px 96px; animation: bioCurlArm var(--bio-duration, 2.6s) ease-in-out infinite;">
          <path d="M 180 96 Q 215 88 228 108" fill="none" stroke="#06B6D4" stroke-width="8" stroke-linecap="round"/>
          <circle cx="228" cy="108" r="7" fill="#F59E0B"/>
        </g>
        <path d="M 98 70 Q 160 35 222 70" fill="none" stroke="#10B981" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="100" y="38" fill="#10B981" font-size="9" font-weight="bold">ADUÇÃO EM ARCO (ABRAÇO)</text>
      `;
      break;

    case "bicep_curl":
      illustration = `
        <circle cx="160" cy="54" r="12" fill="#94A3B8"/>
        <line x1="160" y1="68" x2="160" y2="132" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
        <line x1="160" y1="132" x2="152" y2="190" stroke="#64748B" stroke-width="9" stroke-linecap="round"/>
        <line x1="160" y1="132" x2="170" y2="190" stroke="#475569" stroke-width="9" stroke-linecap="round"/>
        <line x1="160" y1="76" x2="160" y2="112" stroke="url(#muscleActiveGrad)" stroke-width="9" stroke-linecap="round" class="bio-muscle-pulse"/>
        <circle cx="160" cy="112" r="8" fill="url(#jointGlow)"/>
        <g class="bio-anim-group" style="transform-origin: 160px 112px; animation: bioCurlArm var(--bio-duration, 2.4s) ease-in-out infinite;">
          <line x1="160" y1="112" x2="198" y2="132" stroke="#10B981" stroke-width="7" stroke-linecap="round"/>
          <circle cx="202" cy="134" r="8" fill="#F59E0B"/>
        </g>
        <text x="180" y="82" fill="#10B981" font-size="9" font-weight="bold">COTOVELO FIXO</text>
      `;
      break;

    case "wrist_curl":
      illustration = `
        <rect x="82" y="138" width="96" height="12" rx="4" fill="#475569"/>
        <line x1="102" y1="150" x2="102" y2="192" stroke="#475569" stroke-width="6"/>
        <line x1="158" y1="150" x2="158" y2="192" stroke="#475569" stroke-width="6"/>
        <line x1="92" y1="130" x2="176" y2="130" stroke="url(#muscleActiveGrad)" stroke-width="11" stroke-linecap="round" class="bio-muscle-pulse"/>
        <circle cx="176" cy="130" r="7" fill="url(#jointGlow)"/>
        <g class="bio-anim-group" style="transform-origin: 176px 130px; animation: bioWristFlex var(--bio-duration, 2.0s) ease-in-out infinite;">
          <line x1="176" y1="130" x2="210" y2="130" stroke="#10B981" stroke-width="7" stroke-linecap="round"/>
          <circle cx="212" cy="130" r="8" fill="#F59E0B"/>
        </g>
        <text x="90" y="88" fill="#10B981" font-size="9" font-weight="bold">FLEXÃO COMPLETA DO PUNHO</text>
      `;
      break;

    case "triceps_ext":
      illustration = `
        <rect x="218" y="25" width="12" height="167" rx="3" fill="#334155"/>
        <circle cx="212" cy="36" r="6" fill="#F59E0B"/>
        <circle cx="145" cy="54" r="12" fill="#94A3B8"/>
        <line x1="145" y1="68" x2="145" y2="132" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
        <line x1="145" y1="132" x2="140" y2="190" stroke="#64748B" stroke-width="9" stroke-linecap="round"/>
        <line x1="145" y1="74" x2="148" y2="110" stroke="url(#muscleActiveGrad)" stroke-width="9" stroke-linecap="round" class="bio-muscle-pulse"/>
        <circle cx="148" cy="110" r="7" fill="url(#jointGlow)"/>
        <g class="bio-anim-group" style="transform-origin: 148px 110px; animation: bioTricepsExt var(--bio-duration, 2.4s) ease-in-out infinite;">
          <line x1="148" y1="110" x2="184" y2="96" stroke="#06B6D4" stroke-width="7" stroke-linecap="round"/>
          <line x1="212" y1="36" x2="184" y2="96" stroke="#F59E0B" stroke-width="2" stroke-dasharray="4 2"/>
          <circle cx="184" cy="96" r="6" fill="#F59E0B"/>
        </g>
        <text x="65" y="108" fill="#06B6D4" font-size="9" font-weight="bold">EXTENSÃO TOTAL</text>
      `;
      break;

    case "triceps_overhead":
      illustration = `
        <rect x="136" y="138" width="48" height="10" rx="4" fill="#475569"/>
        <line x1="160" y1="148" x2="160" y2="192" stroke="#475569" stroke-width="6"/>
        <circle cx="160" cy="68" r="11" fill="#94A3B8"/>
        <line x1="160" y1="80" x2="160" y2="138" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
        <line x1="160" y1="88" x2="160" y2="52" stroke="url(#muscleActiveGrad)" stroke-width="9" stroke-linecap="round" class="bio-muscle-pulse"/>
        <circle cx="160" cy="52" r="7" fill="url(#jointGlow)"/>
        <g class="bio-anim-group" style="transform-origin: 160px 52px; animation: bioTricepsExt var(--bio-duration, 2.4s) ease-in-out infinite;">
          <line x1="160" y1="52" x2="128" y2="62" stroke="#10B981" stroke-width="7" stroke-linecap="round"/>
          <circle cx="124" cy="64" r="8" fill="#F59E0B"/>
        </g>
        <text x="88" y="28" fill="#10B981" font-size="9" font-weight="bold">COTOVELOS APONTADOS P/ CIMA</text>
      `;
      break;

    case "shoulder_raise":
      illustration = `
        <circle cx="160" cy="54" r="12" fill="#94A3B8"/>
        <rect x="144" y="70" width="32" height="60" rx="8" fill="#475569"/>
        <line x1="150" y1="130" x2="146" y2="190" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
        <line x1="170" y1="130" x2="174" y2="190" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
        <circle cx="142" cy="76" r="8" fill="#10B981" class="bio-muscle-pulse"/>
        <circle cx="178" cy="76" r="8" fill="#10B981" class="bio-muscle-pulse"/>
        <g class="bio-anim-group" style="transform-origin: 142px 76px; animation: bioSwingArm var(--bio-duration, 2.5s) ease-in-out infinite;">
          <line x1="142" y1="76" x2="128" y2="125" stroke="#10B981" stroke-width="7" stroke-linecap="round"/>
          <rect x="120" y="122" width="14" height="8" rx="2" fill="#F59E0B"/>
        </g>
        <g class="bio-anim-group" style="transform-origin: 178px 76px; animation: bioCurlArm var(--bio-duration, 2.5s) ease-in-out infinite;">
          <line x1="178" y1="76" x2="192" y2="125" stroke="#10B981" stroke-width="7" stroke-linecap="round"/>
          <rect x="186" y="122" width="14" height="8" rx="2" fill="#F59E0B"/>
        </g>
        <text x="110" y="34" fill="#10B981" font-size="9" font-weight="bold">LINHA DE 90° DOS OMBROS</text>
      `;
      break;

    case "overhead_press":
      illustration = `
        <rect x="136" y="138" width="48" height="10" rx="4" fill="#475569"/>
        <line x1="160" y1="148" x2="160" y2="192" stroke="#475569" stroke-width="6"/>
        <circle cx="160" cy="68" r="11" fill="#94A3B8"/>
        <rect x="144" y="82" width="32" height="56" rx="8" fill="#475569"/>
        <circle cx="142" cy="88" r="8" fill="url(#muscleActiveGrad)" class="bio-muscle-pulse"/>
        <circle cx="178" cy="88" r="8" fill="url(#muscleActiveGrad)" class="bio-muscle-pulse"/>
        <g class="bio-anim-group" style="animation: bioOverheadPress var(--bio-duration, 2.5s) ease-in-out infinite;">
          <line x1="142" y1="88" x2="128" y2="54" stroke="#10B981" stroke-width="7" stroke-linecap="round"/>
          <line x1="178" y1="88" x2="192" y2="54" stroke="#06B6D4" stroke-width="7" stroke-linecap="round"/>
          <rect x="116" y="46" width="24" height="10" rx="3" fill="#F59E0B"/>
          <rect x="180" y="46" width="24" height="10" rx="3" fill="#F59E0B"/>
        </g>
        <text x="102" y="24" fill="#10B981" font-size="9" font-weight="bold">EMPURRAR VERTICAL ACIMA DA CABEÇA</text>
      `;
      break;

    case "hip_hinge":
      illustration = `
        <line x1="155" y1="122" x2="162" y2="156" stroke="url(#muscleActiveGrad)" stroke-width="11" stroke-linecap="round" class="bio-muscle-pulse"/>
        <line x1="162" y1="156" x2="158" y2="190" stroke="#64748B" stroke-width="9" stroke-linecap="round"/>
        <circle cx="155" cy="122" r="9" fill="url(#jointGlow)"/>
        <g class="bio-anim-group" style="transform-origin: 155px 122px; animation: bioHingeBody var(--bio-duration, 2.8s) ease-in-out infinite;">
          <line x1="155" y1="122" x2="162" y2="68" stroke="#10B981" stroke-width="12" stroke-linecap="round"/>
          <circle cx="165" cy="54" r="11" fill="#94A3B8"/>
          <line x1="162" y1="76" x2="168" y2="132" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>
          <circle cx="168" cy="136" r="9" fill="#F59E0B"/>
        </g>
        <text x="65" y="118" fill="#10B981" font-size="9" font-weight="bold">QUADRIL PROJETA P/ TRÁS</text>
      `;
      break;

    case "glute_dominant":
      illustration = `
        <rect x="65" y="122" width="46" height="68" rx="6" fill="#334155"/>
        <line x1="212" y1="128" x2="212" y2="190" stroke="#64748B" stroke-width="10" stroke-linecap="round"/>
        <g class="bio-anim-group" style="transform-origin: 105px 124px; animation: bioPressUp var(--bio-duration, 2.6s) ease-in-out infinite;">
          <circle cx="88" cy="108" r="10" fill="#94A3B8"/>
          <line x1="102" y1="124" x2="164" y2="128" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
          <circle cx="164" cy="130" r="12" fill="url(#muscleActiveGrad)" class="bio-muscle-pulse"/>
          <circle cx="164" cy="116" r="8" fill="#F59E0B"/>
          <line x1="164" y1="128" x2="212" y2="128" stroke="url(#muscleActiveGrad)" stroke-width="11" stroke-linecap="round"/>
        </g>
        <text x="108" y="54" fill="#10B981" font-size="9" font-weight="bold">CONTRAÇÃO DE PICO NO GLÚTEO</text>
      `;
      break;

    case "kickback_cable":
      illustration = `
        <rect x="75" y="25" width="12" height="167" rx="3" fill="#334155"/>
        <circle cx="87" cy="176" r="6" fill="#F59E0B"/>
        <circle cx="148" cy="60" r="11" fill="#94A3B8"/>
        <line x1="142" y1="72" x2="162" y2="122" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
        <line x1="138" y1="80" x2="92" y2="95" stroke="#64748B" stroke-width="6" stroke-linecap="round"/>
        <line x1="162" y1="122" x2="156" y2="190" stroke="#64748B" stroke-width="9" stroke-linecap="round"/>
        <circle cx="162" cy="122" r="11" fill="url(#muscleActiveGrad)" class="bio-muscle-pulse"/>
        <g class="bio-anim-group" style="transform-origin: 162px 122px; animation: bioKickBack var(--bio-duration, 2.4s) ease-in-out infinite;">
          <line x1="162" y1="122" x2="188" y2="184" stroke="#10B981" stroke-width="9" stroke-linecap="round"/>
          <line x1="87" y1="176" x2="188" y2="180" stroke="#F59E0B" stroke-width="2" stroke-dasharray="4 2"/>
          <circle cx="188" cy="182" r="6" fill="#F59E0B"/>
        </g>
        <text x="172" y="95" fill="#10B981" font-size="9" font-weight="bold">EXTENSÃO DE QUADRIL (~30°)</text>
      `;
      break;

    case "abductor_adductor":
      illustration = `
        <rect x="115" y="138" width="90" height="12" rx="4" fill="#475569"/>
        <circle cx="160" cy="60" r="12" fill="#94A3B8"/>
        <rect x="142" y="76" width="36" height="58" rx="8" fill="#475569"/>
        <ellipse cx="160" cy="134" rx="22" ry="10" fill="url(#muscleActiveGrad)" class="bio-muscle-pulse"/>
        <g class="bio-anim-group" style="animation: bioAbductOpenL var(--bio-duration, 2.4s) ease-in-out infinite;">
          <line x1="145" y1="138" x2="132" y2="188" stroke="#10B981" stroke-width="10" stroke-linecap="round"/>
          <rect x="122" y="156" width="8" height="22" rx="3" fill="#F59E0B"/>
        </g>
        <g class="bio-anim-group" style="animation: bioAbductOpen var(--bio-duration, 2.4s) ease-in-out infinite;">
          <line x1="175" y1="138" x2="188" y2="188" stroke="#06B6D4" stroke-width="10" stroke-linecap="round"/>
          <rect x="190" y="156" width="8" height="22" rx="3" fill="#F59E0B"/>
        </g>
        <text x="102" y="34" fill="#10B981" font-size="9" font-weight="bold">CONTROLE TOTAL NA ABERTURA/FECHO</text>
      `;
      break;

    case "leg_press":
      illustration = `
        <line x1="110" y1="174" x2="230" y2="66" stroke="#334155" stroke-width="8" stroke-linecap="round"/>
        <rect x="76" y="138" width="58" height="14" rx="4" fill="#475569"/>
        <circle cx="76" cy="124" r="11" fill="#94A3B8"/>
        <line x1="86" y1="134" x2="122" y2="144" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
        <g class="bio-anim-group" style="animation: bioLegPressPush var(--bio-duration, 2.6s) ease-in-out infinite;">
          <line x1="122" y1="144" x2="162" y2="110" stroke="url(#muscleActiveGrad)" stroke-width="11" stroke-linecap="round" class="bio-muscle-pulse"/>
          <line x1="162" y1="110" x2="196" y2="82" stroke="#10B981" stroke-width="9" stroke-linecap="round"/>
          <line x1="186" y1="68" x2="210" y2="92" stroke="#F59E0B" stroke-width="8" stroke-linecap="round"/>
        </g>
        <text x="86" y="42" fill="#10B981" font-size="9" font-weight="bold">EMPURRE PELO CALCANHAR (SEM TRAVAR)</text>
      `;
      break;

    case "lunge_split":
      illustration = `
        <circle cx="152" cy="48" r="11" fill="#94A3B8"/>
        <g class="bio-anim-group" style="animation: bioSquatBody var(--bio-duration, 2.8s) ease-in-out infinite;">
          <line x1="152" y1="62" x2="152" y2="120" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
          <line x1="152" y1="120" x2="192" y2="146" stroke="url(#muscleActiveGrad)" stroke-width="11" stroke-linecap="round" class="bio-muscle-pulse"/>
          <line x1="192" y1="146" x2="192" y2="190" stroke="#10B981" stroke-width="9" stroke-linecap="round"/>
          <line x1="152" y1="120" x2="112" y2="152" stroke="#64748B" stroke-width="10" stroke-linecap="round"/>
          <line x1="112" y1="152" x2="96" y2="188" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
        </g>
        <text x="102" y="28" fill="#10B981" font-size="9" font-weight="bold">FORÇA NO CALCANHAR DA FRENTE</text>
      `;
      break;

    case "knee_isolation":
      illustration = `
        <rect x="108" y="80" width="12" height="58" rx="4" fill="#475569"/>
        <rect x="108" y="132" width="58" height="10" rx="4" fill="#475569"/>
        <line x1="125" y1="142" x2="125" y2="192" stroke="#475569" stroke-width="6"/>
        <circle cx="128" cy="64" r="11" fill="#94A3B8"/>
        <line x1="126" y1="78" x2="126" y2="130" stroke="#64748B" stroke-width="12" stroke-linecap="round"/>
        <line x1="126" y1="130" x2="174" y2="130" stroke="url(#muscleActiveGrad)" stroke-width="11" stroke-linecap="round" class="bio-muscle-pulse"/>
        <circle cx="174" cy="130" r="8" fill="url(#jointGlow)"/>
        <g class="bio-anim-group" style="transform-origin: 174px 130px; animation: bioKneeExt var(--bio-duration, 2.5s) ease-in-out infinite;">
          <line x1="174" y1="130" x2="178" y2="182" stroke="#10B981" stroke-width="9" stroke-linecap="round"/>
          <circle cx="182" cy="176" r="7" fill="#F59E0B"/>
        </g>
        <text x="178" y="88" fill="#10B981" font-size="9" font-weight="bold">ISOMETRIA NO PICO</text>
      `;
      break;

    case "calf_raise":
      illustration = `
        <rect x="122" y="176" width="58" height="16" rx="3" fill="#475569"/>
        <g class="bio-anim-group" style="animation: bioPressUp var(--bio-duration, 2.2s) ease-in-out infinite;">
          <circle cx="160" cy="48" r="11" fill="#94A3B8"/>
          <line x1="160" y1="62" x2="160" y2="118" stroke="#64748B" stroke-width="12" stroke-linecap="round"/>
          <line x1="160" y1="118" x2="160" y2="168" stroke="url(#muscleActiveGrad)" stroke-width="11" stroke-linecap="round" class="bio-muscle-pulse"/>
          <line x1="146" y1="174" x2="176" y2="166" stroke="#F59E0B" stroke-width="6" stroke-linecap="round"/>
        </g>
        <text x="90" y="34" fill="#10B981" font-size="9" font-weight="bold">PAUSA 1S EM CIMA E 1S EMBAIXO</text>
      `;
      break;

    case "core_iso":
      illustration = `
        <g class="bio-anim-group" style="animation: bioMusclePulse 1.8s ease-in-out infinite;">
          <circle cx="228" cy="128" r="10" fill="#94A3B8"/>
          <line x1="216" y1="134" x2="148" y2="146" stroke="url(#muscleActiveGrad)" stroke-width="13" stroke-linecap="round"/>
          <line x1="148" y1="146" x2="82" y2="162" stroke="#10B981" stroke-width="10" stroke-linecap="round"/>
          <line x1="210" y1="136" x2="210" y2="186" stroke="#F59E0B" stroke-width="7" stroke-linecap="round"/>
          <line x1="210" y1="186" x2="232" y2="186" stroke="#F59E0B" stroke-width="6" stroke-linecap="round"/>
          <line x1="82" y1="162" x2="82" y2="188" stroke="#64748B" stroke-width="7" stroke-linecap="round"/>
        </g>
        <line x1="78" y1="118" x2="235" y2="96" stroke="#10B981" stroke-width="1.5" stroke-dasharray="4 3"/>
        <text x="92" y="86" fill="#10B981" font-size="9" font-weight="bold">ALINHAMENTO NEUTRO DO CORE</text>
      `;
      break;

    case "ab_leg_raise":
      illustration = `
        <rect x="65" y="168" width="190" height="10" rx="4" fill="#334155"/>
        <circle cx="96" cy="152" r="10" fill="#94A3B8"/>
        <line x1="108" y1="158" x2="164" y2="158" stroke="url(#muscleActiveGrad)" stroke-width="12" stroke-linecap="round" class="bio-muscle-pulse"/>
        <circle cx="164" cy="158" r="7" fill="url(#jointGlow)"/>
        <g class="bio-anim-group" style="transform-origin: 164px 158px; animation: bioLegRaise var(--bio-duration, 2.4s) ease-in-out infinite;">
          <line x1="164" y1="158" x2="232" y2="158" stroke="#10B981" stroke-width="10" stroke-linecap="round"/>
          <circle cx="234" cy="158" r="5" fill="#F59E0B"/>
        </g>
        <text x="90" y="76" fill="#10B981" font-size="9" font-weight="bold">ELEVAÇÃO CONTROLADA (LOMBAR FIXA)</text>
      `;
      break;

    case "ab_crunch":
      illustration = `
        <rect x="78" y="25" width="10" height="167" rx="3" fill="#334155"/>
        <circle cx="92" cy="36" r="6" fill="#F59E0B"/>
        <line x1="165" y1="145" x2="165" y2="188" stroke="#64748B" stroke-width="10" stroke-linecap="round"/>
        <line x1="165" y1="188" x2="205" y2="188" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
        <g class="bio-anim-group" style="transform-origin: 165px 145px; animation: bioCurlArm var(--bio-duration, 2.4s) ease-in-out infinite;">
          <line x1="165" y1="145" x2="158" y2="90" stroke="url(#muscleActiveGrad)" stroke-width="12" stroke-linecap="round" class="bio-muscle-pulse"/>
          <circle cx="155" cy="74" r="11" fill="#94A3B8"/>
          <line x1="92" y1="36" x2="145" y2="76" stroke="#F59E0B" stroke-width="2" stroke-dasharray="4 2"/>
        </g>
        <text x="148" y="52" fill="#10B981" font-size="9" font-weight="bold">CURVAR A COLUNA (ENROLAR)</text>
      `;
      break;

    case "squat_lunge":
    default:
      illustration = `
        <line x1="158" y1="190" x2="146" y2="142" stroke="#64748B" stroke-width="9" stroke-linecap="round"/>
        <g class="bio-anim-group" style="transform-origin: 146px 142px; animation: bioSquatBody var(--bio-duration, 2.8s) ease-in-out infinite;">
          <line x1="146" y1="142" x2="176" y2="112" stroke="url(#muscleActiveGrad)" stroke-width="12" stroke-linecap="round" class="bio-muscle-pulse"/>
          <line x1="176" y1="112" x2="164" y2="58" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
          <circle cx="162" cy="44" r="11" fill="#94A3B8"/>
          <rect x="138" y="54" width="48" height="10" rx="4" fill="#F59E0B"/>
        </g>
        <text x="188" y="132" fill="#10B981" font-size="9" font-weight="bold">QUADRÍCEPS + GLÚTEO</text>
      `;
      break;
  }

  const svgMarkup = `
    <svg viewBox="0 0 320 210" class="w-full h-full max-h-[220px] select-none">
      ${commonDefs}
      ${illustration}
    </svg>
  `;
  const gifUrl = getGifDoTreinoUrl(exName, pattern);
  if (gifUrl) {
    const safeAlt = String(exName || pattern || "Exercício").replace(/"/g, "&quot;");
    return `
      <div class="w-full flex flex-col items-center justify-center gap-1">
        <img src="${gifUrl}" alt="${safeAlt}" loading="lazy" referrerpolicy="no-referrer" class="w-full h-[205px] object-contain rounded-xl bg-white p-1.5 shadow-inner" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.classList.remove('hidden');" />
        <div class="hidden w-full">${svgMarkup}</div>
        <span class="text-[10px] text-slate-400 font-semibold">GIF animado • ${gifUrl.includes("gymvisual.com") ? "gymvisual.com" : "gifdotreino.com"}</span>
      </div>
    `;
  }
  return svgMarkup;
}
