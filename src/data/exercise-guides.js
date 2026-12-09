/**
 * Guias técnicos específicos por exercício
 */

// Dicionário específico por exercício (procedimento técnico real revisado na literatura de musculação)
export const SPECIFIC_EXERCISE_GUIDES = {
  "pulldown": {
    pattern: "straight_pulldown",
    title: "Pulldown na Polia Alta (Extensão de Ombros)",
    muscles: "Grande Dorsal (Latíssimo) e Redondo Maior • Sinergista: Cabeça Longa do Tríceps",
    setup: "De pé diante da polia alta com barra reta ou corda. Incline o tronco levemente à frente (15° a 20°), mantenha a coluna neutra, peito aberto e cotovelos destravados (semiflexionados fixos).",
    concentric: "Desça a barra em formato de arco até tocar a linha das coxas/quadril, usando exclusivamente a extensão do ombro (puxando os braços para baixo com a dorsal, sem dobrar o cotovelo como num tríceps).",
    eccentric: "Retorne a barra controladamente até a altura dos olhos ou testa, permitindo que as escápulas subam levemente para alongar o grande dorsal sem perder a tensão do cabo.",
    mistakes: "Dobrar e esticar o cotovelo transformando o exercício em tríceps pulley, ou jogar o peso do tronco para baixo usando impulso lombar.",
    goldenTip: "Imagine que suas mãos são apenas ganchos e empurre o ar para baixo em direção ao seu bolso usando as axilas."
  },
  "pulover": {
    pattern: "pullover_arc",
    title: "Pulôver no Banco (Extensão de Ombros / Expansão)",
    muscles: "Grande Dorsal, Peitoral Maior (Fibras Inferiores) e Serrátil • Sinergista: Tríceps (Cabeça Longa)",
    setup: "Deite-se no banco com as escápulas firmes, pés bem apoiados no chão e segure o halter acima do peito com os cotovelos levemente destravados (ângulo fixo).",
    concentric: "Puxe o halter de volta em arco até alinhar acima do peitoral, conduzindo a força pelos cotovelos e axilas sem flexionar os braços.",
    eccentric: "Desça o halter para trás da cabeça em arco amplo e controlado por 3 segundos até sentir alongamento profundo das dorsais e caixa torácica, sem arquear excessivamente a lombar.",
    mistakes: "Dobrar os cotovelos demais (transformando em tríceps testa) ou descer rápido perdendo o controle do ombro.",
    goldenTip: "Mantenha o quadril baixo e o abdômen contraído durante toda a descida para proteger a lombar e focar na dorsal/peitoral."
  },
  "paralelas": {
    pattern: "dips_bar",
    title: "Paralelas (Peito / Tríceps em Cadeia Fechada)",
    muscles: "Peitoral Inferior, Tríceps Braquial e Deltoide Anterior",
    setup: "Segure firme nas barras paralelas, estabilize os ombros para baixo (longe das orelhas) e cruze os tornozelos atrás. Incline levemente o tronco à frente para enfatizar peitoral (ou mantenha reto para tríceps).",
    concentric: "Empurre as barras para baixo estendendo os cotovelos até próximo ao topo sem travar secamente a articulação.",
    eccentric: "Desça o corpo de forma controlada até os cotovelos formarem cerca de 90° (ombro alinhado ou levemente abaixo do cotovelo).",
    mistakes: "Deixar os ombros subirem em direção às orelhas na descida ou balançar as pernas para ganhar impulso.",
    goldenTip: "Pense em empurrar as barras para longe do chão mantendo o peito aberto e os ombros sempre deprimidos."
  },
  "flexoes de braco": {
    pattern: "chest_press",
    title: "Flexão de Braços no Solo (Cadeia Fechada)",
    muscles: "Peitoral Maior, Deltoide Anterior e Tríceps • Estabilizador: Core / Abdômen",
    setup: "Mãos apoiadas no chão um pouco mais abertas que a largura dos ombros. Corpo totalmente alinhado dos tornozelos à cabeça, contraindo glúteos e abdômen para não deixar o quadril cair.",
    concentric: "Empurre o chão com força até estender os braços (sem travar secamente os cotovelos no topo), mantendo as escápulas firmes.",
    eccentric: "Desça o peito em direção ao chão com os cotovelos apontando a 45° para trás (formato de seta, nunca 90° abertos na linha do pescoço) até aproximar o tórax do solo.",
    mistakes: "Deixar o quadril afundar (hiperextensão lombar) ou abrir os cotovelos a 90° sobrecarregando o manguito rotador.",
    goldenTip: "Se estiver muito pesado no início, apoie os joelhos no colchonete mantendo o tronco e o quadril alinhados."
  },
  "crucifixo": {
    pattern: "chest_fly",
    title: "Crucifixo / Voador / Peck Deck (Adução Horizontal)",
    muscles: "Peitoral Maior (Fibras Esternais/Claviculares) • Sinergista: Deltoide Anterior",
    setup: "Deitado no banco ou sentado no Peck Deck: escápulas retraídas e coladas no apoio, peito estufado e cotovelos levemente flexionados (ângulo fixo durante todo o movimento).",
    concentric: "Feche os braços em um arco amplo como se estivesse abraçando o tronco de uma árvore até alinhar punhos e cotovelos na frente do centro do peito, espremendo o peitoral por 1 segundo.",
    eccentric: "Abra os braços devagar em 2 a 3 segundos até que os cotovelos cheguem à linha do tronco (sentindo o alongamento peitoral sem forçar a cápsula articular do ombro para trás demais).",
    mistakes: "Dobrar os cotovelos na subida transformando o crucifixo em um supino fechado, ou bater os halteres no topo perdendo tensão.",
    goldenTip: "Concentre-se em aproximar a parte interna dos seus bíceps/cotovelos no topo do movimento, e não apenas encostar as mãos."
  },
  "crossover": {
    pattern: "chest_fly",
    title: "Crossover na Polia (Tensão Contínua)",
    muscles: "Peitoral Maior (Polia Alta = Inferior/Miolo • Polia Baixa = Superior/Clavicular)",
    setup: "Dê um passo à frente para estabilizar a base (uma perna à frente da outra). Tronco firme, peito alto e cotovelos levemente semiflexionados.",
    concentric: "Traga o puxador em arco cruzando até a linha média do corpo (na polia baixa, suba em direção ao centro superior do peito; na polia alta, feche na altura do esterno/abdômen superior).",
    eccentric: "Retorne os cabos lentamente controlando a resistência até a linha dos ombros, sem deixar as placas baterem.",
    mistakes: "Girar o tronco no exercício unilateral ou usar o bíceps dobrando o cotovelo no meio da puxada.",
    goldenTip: "No final da fase concêntrica, segure 1 segundo completo espremendo o peitoral contra a linha média."
  },
  "crucifixo inverso": {
    pattern: "shoulder_raise",
    title: "Crucifixo Inverso (Máquina, Halter ou Banco)",
    muscles: "Deltoide Posterior, Infraespinhal e Trapézio Médio",
    setup: "Tronco apoiado (na máquina/banco inclinado) ou inclinado com coluna neutra. Pegada neutra ou pronada na linha dos ombros, mantendo os ombros longe das orelhas para isolar o posterior de ombro.",
    concentric: "Abra os braços para trás em linha horizontal levando os cotovelos para longe do corpo até alinharem com o tronco.",
    eccentric: "Retorne lentamente à frente sem deixar os pesos tocarem, mantendo tensão constante na parte de trás do ombro.",
    mistakes: "Juntar as escápulas com força usando o meio das costas em vez do deltoide posterior, ou abaixar os cotovelos.",
    goldenTip: "Pense em afastar as paredes laterais com a ponta dos cotovelos, mantendo os ombros longe das orelhas."
  },
  "facepull": {
    pattern: "horizontal_row",
    title: "Facepull na Polia Alta com Corda",
    muscles: "Deltoide Posterior, Manguito Rotador (Rotadores Externos) e Trapézio Médio",
    setup: "Polia ajustada na altura do rosto/testa com a corda. Segure as pontas da corda e dê um passo para trás para esticar o cabo.",
    concentric: "Puxe o centro da corda em direção à sua testa/olhos enquanto abre os cotovelos altos e gira os punhos para trás (rotação externa de ombro, terminando na pose de duplo bíceps).",
    eccentric: "Estenda os braços à frente de forma controlada em 2 segundos sem curvar a coluna.",
    mistakes: "Puxar a corda para o peito/pescoço com cotovelos baixos ou inclinar o corpo todo para trás usando o peso corporal.",
    goldenTip: "No final da puxada, seus polegares devem apontar para trás e as mãos devem ficar ao lado das orelhas."
  },
  "remada alta": {
    pattern: "shoulder_raise",
    title: "Remada Alta (Polia ou Barra)",
    muscles: "Deltoide Lateral e Trapézio Superior",
    setup: "Em pé, pegada pronada na largura dos ombros (evite pegada fechada demais para proteger o impacto subacromial). Postura ereta.",
    concentric: "Puxe a barra/cabo verticalmente rente ao corpo liderando o movimento pelos cotovelos até que eles atinjam a linha dos ombros (90°).",
    eccentric: "Desça a carga devagar até estender os braços na frente das coxas.",
    mistakes: "Subir as mãos acima do queixo com pegada muito estreita (causa pinçamento no ombro) ou dar impulso com o quadril.",
    goldenTip: "Os cotovelos devem estar sempre mais altos do que os punhos durante toda a subida."
  },
  "encolhimento": {
    pattern: "shoulder_raise",
    title: "Encolhimento de Ombros (Halteres ou Barra)",
    muscles: "Trapézio Superior e Elevador da Escápula",
    setup: "Em pé com halteres ao lado do corpo ou barra à frente das coxas. Braços totalmente estendidos e cabeça olhando para frente.",
    concentric: "Eleve os ombros verticalmente em direção às orelhas o máximo que conseguir e segure 2 segundos no topo da contração.",
    eccentric: "Desça os ombros lentamente deixando o peso alongar a região cervical/trapézio.",
    mistakes: "Fazer movimentos circulares ('girar' os ombros, o que desgasta a articulação sem gerar força vertical) ou dobrar os cotovelos.",
    goldenTip: "Nunca gire os ombros; a linha de força da gravidade é 100% vertical (sobe reto, segura 2s e desce reto)."
  },
  "flexao de punho": {
    pattern: "wrist_curl",
    title: "Flexão de Punho (Antebraço)",
    muscles: "Flexores do Punho e Antebraço (Flexor Radial e Ulnar do Carpo)",
    setup: "Sente-se no banco com os antebraços apoiados sobre as coxas ou sobre o banco, deixando apenas os punhos e mãos livres além da borda, com pegada supinada (palmas para cima).",
    concentric: "Flexione os punhos para cima enrolando a barra/halteres o máximo possível sem tirar os antebraços do apoio.",
    eccentric: "Desça lentamente abrindo levemente os dedos na ponta final para alongar os flexores e retorne à pegada firme.",
    mistakes: "Levantar os cotovelos do apoio ou usar cargas altas demais que forcem o tendão sem amplitude real.",
    goldenTip: "Amplitude total no punho e cadência controlada rendem muito mais estímulo no antebraço do que carga excessiva."
  },
  "elevacao pelvica": {
    pattern: "glute_dominant",
    title: "Elevação Pélvica / Extensão de Quadril",
    muscles: "Glúteo Máximo (Foco Principal) • Sinergista: Isquiotibiais",
    setup: "Apoie a borda inferior das escápulas (meio das costas) no banco. Barra acolchoada sobre a dobra do quadril. Pés firmes no chão na largura dos ombros, de modo que no topo os joelhos formem exatamente 90°.",
    concentric: "Empurre o chão pelos calcanhares e suba o quadril contraindo fortemente os glúteos até o tronco ficar paralelo ao chão. Mantenha o queixo próximo ao peito (olhando para frente) e faça 1 a 3s de isometria no topo.",
    eccentric: "Desça o quadril controladamente sem arquear a lombar (mova o tronco e a pelve em bloco único).",
    mistakes: "Olhar para o teto jogando a cabeça para trás (o que hiperestende a lombar e tira a tensão do glúteo) ou colocar os pés muito longe/perto.",
    goldenTip: "Mantenha o olhar fixo para frente e faça uma leve retroversão pélvica ('encaixe o quadril') no topo para máxima contração do glúteo."
  },
  "coice": {
    pattern: "kickback_cable",
    title: "Glúteo Coice / Perna Estendida na Polia",
    muscles: "Glúteo Máximo • Estabilizador: Glúteo Médio da perna de apoio e Core",
    setup: "Prenda a tornozeleira na polia baixa. Segure na estrutura, incline o tronco a cerca de 30°-45° à frente com abdômen firme e joelho de apoio levemente destravado.",
    concentric: "Estenda o quadril levando a perna para trás (mantendo o joelho estendido ou levemente flexionado conforme a ficha) até alinhar com a extensão máxima do glúteo, sem girar a bacia.",
    eccentric: "Retorne a perna devagar até passar ligeiramente à frente da perna de apoio, mantendo tensão contínua no cabo.",
    mistakes: "Subir a perna alto demais arqueando a coluna lombar ('gangorrar' o tronco) em vez de mover apenas a articulação do quadril.",
    goldenTip: "A amplitude real da extensão do quadril é curta (~30° para trás); passou disso, quem está mexendo é a sua coluna lombar!"
  },
  "abducao": {
    pattern: "abductor_adductor",
    title: "Cadeira Abdutora / Abdução de Quadril",
    muscles: "Glúteo Médio e Glúteo Mínimo (Porção Superior/Lateral do Glúteo)",
    setup: "Na cadeira abdutora, apoie os pés nos pedais e ajuste a abertura inicial no limite máximo confortável. Na polia baixa, fique de lado para a torre com a tornozeleira na perna de fora.",
    concentric: "Afaste as pernas para fora empurrando com a lateral dos joelhos/tornozelos e segure 1 a 2 segundos na abertura máxima.",
    eccentric: "Feche as pernas lentamente em 2 a 3 segundos resistindo ao peso, sem deixar as placas baterem.",
    mistakes: "Dar trancos curtos e rápidos com excesso de carga ou tirar os pés do apoio perdendo a estabilidade pélvica.",
    goldenTip: "Com o tronco apoiado no encosto você foca mais no glúteo médio; inclinando o tronco levemente à frente (com coluna reta) você aumenta o recrutamento das fibras superiores do glúteo máximo."
  },
  "adutora": {
    pattern: "abductor_adductor",
    title: "Cadeira Adutora",
    muscles: "Adutores da Coxa (Adutor Longo, Magno, Curto e Grácil - Parte Interna da Coxa)",
    setup: "Sente-se com a lombar e o quadril totalmente encostados no banco. Regule a trava dos apoios na maior abertura confortável para o seu alongamento.",
    concentric: "Feche as pernas de forma firme até aproximar os apoios internos e segure 1 segundo apertando a parte interna das coxas.",
    eccentric: "Deixe a máquina abrir suas pernas de maneira muito controlada (2 a 3 segundos), sentindo o alongamento controlado dos adutores.",
    mistakes: "Soltar o peso de uma vez na abertura (risco de estiramento na virilha) ou usar amplitude curta demais.",
    goldenTip: "Os adutores respondem excelente a amplitudes completas e controle rigoroso no pico de abertura."
  },
  "leg press": {
    pattern: "leg_press",
    title: "Leg Press 45° (Pés Paralelos ou Abduzidos)",
    muscles: "Quadríceps Femoral, Glúteo Máximo e Adutores (na variação abduzida)",
    setup: "Sente-se encaixando bem o quadril e a lombar no encosto. Posicione os pés na plataforma na largura dos ombros (ou mais abertos e apontados para fora na variação abduzida/sumô).",
    concentric: "Empurre a plataforma com toda a planta dos pés (foco em calcanhar e meio do pé) até quase estender os joelhos — nunca trave os joelhos no topo.",
    eccentric: "Desça a plataforma em 2 a 3 segundos flexionando os joelhos até ~90° ou máxima amplitude sem descolar o cóccix/lombar do banco.",
    mistakes: "Desencostar o quadril do assento no fundo da descida (arredondando a lombar) ou travar os joelhos secamente no topo.",
    goldenTip: "Mantenha os joelhos alinhados com a ponta dos pés durante todo o trajeto e segure firme nas alças laterais para travar o quadril no banco."
  },
  "afundo": {
    pattern: "lunge_split",
    title: "Afundo / Avanço / Búlgaro / Passada",
    muscles: "Quadríceps Femoral e Glúteo Máximo • Estabilizador: Glúteo Médio e Core",
    setup: "Base afastada anteroposteriormente (no Búlgaro, peito do pé traseiro apoiado no banco). Tronco firme e levemente inclinado à frente (~10°-15°) se quiser maior ênfase em glúteo.",
    concentric: "Empurre o solo pelo meio do pé e calcanhar da perna da frente até estender joelho e quadril sem dar tranco.",
    eccentric: "Desça verticalmente levando o joelho de trás em direção ao chão de forma controlada até formar ~90° em ambos os joelhos.",
    mistakes: "Deixar o joelho da frente cair para dentro (valgo) ou empurrar usando apenas a ponta do pé da frente.",
    goldenTip: "Concentre cerca de 80% da força no calcanhar da perna da frente para proteger o joelho e ativar máximo quadríceps e glúteo."
  },
  "panturrilha": {
    pattern: "calf_raise",
    title: "Panturrilha (Sentado, em Pé ou no Leg Press)",
    muscles: "Tríceps Sural (Em pé/Leg = Gastrocnêmio • Sentado c/ joelho dobrado = Sóleo)",
    setup: "Apoie apenas a parte anterior da planta dos pés (metatarsos) na plataforma, deixando os calcanhares livres. Joelhos estendidos (em pé/Leg) ou a 90° (sentado).",
    concentric: "Suba na ponta dos pés o máximo possível e faça uma pausa obrigatória de 1 a 2 segundos no topo contraindo a panturrilha.",
    eccentric: "Desça os calcanhares abaixo do nível da plataforma lentamente e segure 1 segundo no alongamento máximo embaixo (para dissipar o reflexo elástico do tendão de Aquiles).",
    mistakes: "Fazer repetições curtas e rápidas 'quicando' embaixo usando apenas a mola do tendão sem trabalhar o músculo.",
    goldenTip: "A pausa de 1 segundo lá embaixo no alongamento e 1 segundo lá em cima no pico é o segredo para desenvolver panturrilhas."
  },
  "hiperextensao lombar": {
    pattern: "hip_hinge",
    title: "Hiperextensão Lombar no Banco Romano (45°)",
    muscles: "Eretores da Espinha (Lombar), Glúteo Máximo e Isquiotibiais",
    setup: "Ajuste o apoio do banco 45° logo abaixo da crista ilíaca (ossos do quadril), permitindo que você dobre na articulação do quadril. Braços cruzados no peito.",
    concentric: "Suba o tronco contraindo glúteos e paravertebrais apenas até que o seu tronco fique 100% alinhado com as pernas (formando uma linha reta).",
    eccentric: "Desça o tronco de forma controlada flexionando o quadril até cerca de 60°-75°.",
    mistakes: "Subir além da linha reta jogando as costas para trás (hiperextensão excessiva que comprime os discos lombares).",
    goldenTip: "O nome correto biomecânico é 'Extensão até a Neutralidade': pare exatamente quando seu corpo formar uma linha reta dos calcanhares aos ombros!"
  },
  "prancha": {
    pattern: "core_iso",
    title: "Prancha Abdominal Isométrica no Solo",
    muscles: "Transverso do Abdômen, Reto Abdominal, Oblíquos e Estabilizadores Escapulares",
    setup: "Apoie os antebraços no chão com os cotovelos alinhados exatamente abaixo dos ombros e as pontas dos pés no solo.",
    concentric: "Mantenha o corpo inteiro em linha reta estática: contraia forte os glúteos, puxe o umbigo para dentro e empurre o chão com os cotovelos.",
    eccentric: "Sustente a isometria respirando de maneira curta e contínua pelo tempo prescrito no cronômetro sem deixar a lombar ceder.",
    mistakes: "Deixar o quadril cair em direção ao chão (gerando dor lombar) ou levantar o quadril alto demais formando uma cabana.",
    goldenTip: "Contrair os glúteos e os quadríceps durante a prancha aumenta em mais de 40% a estabilidade e a ativação do abdômen profundo."
  },
  "abdominal canivete": {
    pattern: "ab_leg_raise",
    title: "Abdominal Canivete / Infra no Banco",
    muscles: "Reto Abdominal (Porção Infra e Supra) e Oblíquos",
    setup: "Deitado em decúbito dorsal (no colchonete ou banco reto), pernas estendidas ou levemente destravadas e lombar pressionada contra o apoio.",
    concentric: "Eleve simultaneamente as pernas e o tronco em direção ao centro (ou traga os joelhos/pernas em direção ao peito no infra), soltando todo o ar e tirando o quadril levemente do apoio.",
    eccentric: "Retorne pernas e tronco devagar em 2 a 3 segundos sem deixar a lombar desencostar e arquear no ponto mais baixo.",
    mistakes: "Descer as pernas rápido arqueando a lombar (sobrecarregando o psoas e a coluna) ou dar tranco com os braços.",
    goldenTip: "Se sentir a lombar descolar do banco/chão ao descer as pernas, reduza um pouco o ângulo de descida mantendo o abdômen travado."
  }
};

// Detecta o padrão biomecânico e instruções com base no nome do exercício (Ordem de prioridade corrigida!)
