/**
 * Perfis biomecânicos por padrão de movimento
 */

const BIOMECHANICAL_PROFILES = {
  vertical_pull: {
    patternLabel: "Puxada Vertical / Extensão Dorsal",
    primary: "Grande Dorsal (Latíssimo do Dorso) e Redondo Maior",
    secondary: "Bíceps Braquial, Romboides e Trapézio Inferior",
    setup: "Ajuste o apoio de joelhos ou posicione-se firme diante da polia alta. Deprima as escápulas (abaixe os ombros longe das orelhas) antes de iniciar a flexão dos cotovelos.",
    concentric: "Puxe a barra/cabo conduzindo o movimento pelos cotovelos em direção ao quadril ou linha clavicular, estufando o peitoral e esmagando a dorsal por 1 segundo.",
    eccentric: "Retorne controlando o peso por 2 a 3 segundos alongando completamente as dorsais no topo, sem relaxar a tensão articular dos ombros.",
    mistakes: "Dar tranco com a lombar para trás, encolher o trapézio junto ao pescoço ou puxar apenas com a força dos antebraços."
  },
  horizontal_row: {
    patternLabel: "Remada Horizontal / Retração Escapular",
    primary: "Meio das Costas (Romboides, Trapézio Médio) e Grande Dorsal",
    secondary: "Deltoide Posterior, Eretores da Espinha e Bíceps",
    setup: "Mantenha a coluna neutra, abdômen travado (bracing) e peito aberto. Se for na polia baixa ou curvado, destrave levemente os joelhos.",
    concentric: "Traga o puxador ou barra na direção da linha umbilical, unindo fortemente as escápulas atrás como se quisesse prender uma moeda entre elas.",
    eccentric: "Deixe o cabo/peso alongar as escápulas à frente de forma controlada (3 segundos), sentindo a abertura da caixa dorsal sem curvar a lombar.",
    mistakes: "Arredondar a coluna lombar, usar impulso excessivo do tronco (roubo pendular) ou encurtar a fase final da remada."
  },
  chest_press: {
    patternLabel: "Empurrar Horizontal / Adução de Peitoral",
    primary: "Peitoral Maior (Porções Clavicular, Esternal e Costal)",
    secondary: "Deltoide Anterior e Tríceps Braquial",
    setup: "Retraia e deprima as escápulas contra o banco (ou estabilize o tronco em pé no crossover). Mantenha os cotovelos cerca de 45° a 60° em relação ao tronco.",
    concentric: "Empurre ou cruze a resistência aproximando os úmeros da linha central do peito, contraindo intensamente o peitoral no topo sem perder o arco escapular.",
    eccentric: "Desça ou abra os braços em 3 segundos sentindo o alongamento profundo das fibras peitorais até a linha segura do ombro.",
    mistakes: "Alinhar os cotovelos a 90° com a linha do ombro (sobrecarga no manguito), desencostar as costas/glúteos do banco ou bater os halteres no topo."
  },
  bicep_curl: {
    patternLabel: "Flexão de Cotovelo / Isolamento de Bíceps",
    primary: "Bíceps Braquial (Cabeça Longa e Curta) e Braquial",
    secondary: "Braquiorradial e Flexores do Antebraço",
    setup: "Trave os cotovelos ao lado do tronco ou apoiados totalmente no banco Scott / coxa. Mantenha os punhos firmes e ombros baixos.",
    concentric: "Flexione os cotovelos levando a carga até a contração máxima, realizando supinação ativa (girando o mindinho para cima quando aplicável).",
    eccentric: "Desça resistindo à gravidade ou à tensão do cabo por 2 a 3 segundos até próximo da extensão completa, sem relaxar o bíceps embaixo.",
    mistakes: "Jogar os cotovelos para frente usando o deltoide anterior, balançar a lombar ou despencar o peso na fase negativa."
  },
  tricep_ext: {
    patternLabel: "Extensão de Cotovelo / Isolamento de Tríceps",
    primary: "Tríceps Braquial (Cabeças Lateral, Longa e Medial)",
    secondary: "Ancôneo e Estabilizadores do Punho",
    setup: "Fixe os úmeros (parte superior do braço) imóveis — seja colados às costelas na polia ou apontados para cima no Testa/Francês.",
    concentric: "Movimente exclusivamente o antebraço até travar a extensão completa do cotovelo, segurando 1 segundo de contração máxima no tríceps.",
    eccentric: "Retorne devagar permitindo que o antebraço passe levemente de 90° para alongar as fibras do tríceps sem abrir os cotovelos.",
    mistakes: "Transformar o exercício num 'supino fechado' jogando o corpo sobre a barra, abrir os cotovelos para os lados ou fazer repetições curtas."
  },
  shoulder_raise: {
    patternLabel: "Abdução / Desenvolvimento de Deltoides",
    primary: "Deltoides (Porções Lateral, Anterior ou Posterior) / Trapézio",
    secondary: "Trapézio Superior, Serrátil Anterior e Manguito Rotador",
    setup: "Postura firme, abdômen contraído, leve inclinação do tronco à frente (nas elevações) e cotovelos suavemente destravados.",
    concentric: "Eleve os braços projetando os cotovelos para longe do corpo até a linha dos ombros (ou empurre acima da cabeça nos desenvolvimentos).",
    eccentric: "Controle a descida em 2 a 3 segundos interrompendo o movimento poucos centímetros antes de descansar totalmente o peso nas coxas.",
    mistakes: "Usar impulso de joelhos e quadril, elevar as mãos muito acima dos cotovelos nas elevações laterais ou tensionar o pescoço."
  },
  squat_lunge: {
    patternLabel: "Dominância de Joelho (Agachamento / Leg / Passada)",
    primary: "Quadríceps (Vasto Lateral, Medial, Intermédio e Reto Femoral)",
    secondary: "Glúteo Máximo, Adutores Magnos e Core",
    setup: "Pés firmes na largura dos ombros (ou afastados no Sumô), pontas dos pés alinhadas com a trajetória dos joelhos, coluna neutra e peito alto.",
    concentric: "Empurre o solo ou a plataforma pelo meio do pé e calcanhar, estendendo joelhos e quadril simultaneamente sem dar tranco nos joelhos no topo.",
    eccentric: "Desça controladamente por 3 segundos mantendo os joelhos alinhados com a ponta dos pés até atingir pelo menos 90° (ou quebrar a paralela).",
    mistakes: "Valgo dinâmico (joelhos caindo para dentro), tirar os calcanhares do apoio ou retroverter a pelve ('butt wink') no fundo do movimento."
  },
  leg_isolation: {
    patternLabel: "Isolamento Uniarticular de Membros Inferiores",
    primary: "Quadríceps (Extensora) / Isquiotibiais (Flexoras) / Glúteo Médio & Adutores",
    secondary: "Estabilizadores do Joelho e Pelve",
    setup: "Alinhe o eixo de rotação da máquina ou polia exatamente com a linha da sua articulação (joelho ou quadril) e mantenha o quadril colado no banco.",
    concentric: "Execute o arco completo de movimento e segure no pico de contração (de 1 a 3 segundos conforme prescrição da ficha).",
    eccentric: "Retorne lentamente sem deixar as placas de peso baterem, mantendo tensão contínua no músculo alvo.",
    mistakes: "Levantar o quadril do assento na Mesa/Cadeira Flexora ou chutar o peso com explosão descontrolada na Extensora."
  },
  hip_hinge: {
    patternLabel: "Dobradiça de Quadril (Stiff / Terra / Elevação Pélvica)",
    primary: "Isquiotibiais (Femorais), Glúteo Máximo e Eretores da Espinha",
    secondary: "Core, Trapézio e Adutor Magno",
    setup: "Escápulas firmes, coluna 100% neutra, barra ou cabo colado às pernas e joelhos apenas destravados (semi-flexionados no Stiff).",
    concentric: "Projete o quadril para frente contraindo fortemente os glúteos e femorais até ficar ereto (ou alinhar o tronco na Elevação Pélvica).",
    eccentric: "Empurre o quadril para trás como se fosse fechar uma porta com o glúteo, sentindo o alongamento profundo atrás da coxa com a coluna reta.",
    mistakes: "Curvar a coluna lombar (formato de 'C'), afastar a barra/cabo das canelas ou hiperestender a lombar no topo do movimento."
  },
  core_abs: {
    patternLabel: "Flexão Espinhal & Estabilização Anti-Extensão (Core)",
    primary: "Reto Abdominal, Oblíquos Internos/Externos e Transverso",
    secondary: "Serrátil e Flexores Profundos do Tronco",
    setup: "Trave a pelve em leve retroversão e posicione a corda da polia alta ao lado da cabeça (ou antebraços alinhados abaixo dos ombros na prancha).",
    concentric: "Solte todo o ar pela boca enquanto enrola a coluna torácica levando as costelas na direção do quadril (foco no encurtamento abdominal).",
    eccentric: "Inspire retornando vértebra por vértebra até alongar o abdômen, sem perder a tensão da parede abdominal.",
    mistakes: "Movimentar apenas o quadril usando o iliopsoas (braços e tronco retos como uma gangorra) ou puxar a nuca com as mãos."
  }
};

// Classifica automaticamente qualquer exercício em seu padrão biomecânico
