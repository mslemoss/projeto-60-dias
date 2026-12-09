/**
 * Detecção de padrão de movimento e SVG biomecânico (versão base)
 */

function getMovementPatternKey(exerciseName, muscleGroup = "") {
  const n = exerciseName.toLowerCase();
  if (/pulley|puxador|pulldown|barra fixa/.test(n)) return "vertical_pull";
  if (/remada|cavalinho/.test(n)) return "horizontal_row";
  if (/supino|crucifixo reto|crucifixo inclinado|crossover|paralelas/.test(n)) return "chest_press";
  if (/rosca|punho/.test(n)) return "bicep_curl";
  if (/tríceps|triceps/.test(n)) return "tricep_ext";
  if (/desenvolvimento|elevação lateral|elevação frontal|crucifixo.*inverso|facepull|encolhimento|remada alta/.test(n)) return "shoulder_raise";
  if (/stiff|terra|elevação pélvica|hiperextensão|extensão de quadril|coice/.test(n)) return "hip_hinge";
  if (/extensora|flexora|flexor|flexão de perna|adutora|abdutora|abdução|panturrilha/.test(n)) return "leg_isolation";
  if (/agachamento|leg press|avanço|afundo|passada/.test(n)) return "squat_lunge";
  if (/abdominal|prancha|oblíquo|canivete/.test(n)) return "core_abs";

  // Fallback pelo grupo muscular
  if (muscleGroup === "Costas") return "horizontal_row";
  if (muscleGroup === "Peito") return "chest_press";
  if (muscleGroup === "Bíceps") return "bicep_curl";
  if (muscleGroup === "Tríceps") return "tricep_ext";
  if (muscleGroup === "Ombros") return "shoulder_raise";
  if (muscleGroup === "Abdômen") return "core_abs";
  return "squat_lunge";
}

// Gerador de Animação SVG Cinesiológica 2D para cada padrão de movimento
export let currentBioSpeed = "2.4s";

// Setter para outros módulos (bindings importados são somente leitura)
export function setCurrentBioSpeed(value) {
  currentBioSpeed = value;
}

function generateBiomechanicalSVG(patternKey) {
  const dur = currentBioSpeed;
  const baseGrid = `
    <defs>
      <pattern id="bioGrid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1E293B" stroke-width="0.8"/>
      </pattern>
    </defs>
    <rect width="260" height="210" rx="12" fill="url(#bioGrid)" />
    <line x1="20" y1="192" x2="240" y2="192" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
  `;

  switch (patternKey) {
    case "vertical_pull":
      return `
        <svg viewBox="0 0 260 210" class="w-full h-full">
          ${baseGrid}
          <!-- Estrutura da Polia Alta -->
          <line x1="65" y1="18" x2="65" y2="192" stroke="#475569" stroke-width="5"/>
          <line x1="65" y1="18" x2="145" y2="18" stroke="#475569" stroke-width="5"/>
          <circle cx="145" cy="18" r="6" fill="#06B6D4"/>
          <!-- Banco -->
          <rect x="120" y="148" width="50" height="8" rx="3" fill="#475569"/>
          <line x1="145" y1="156" x2="145" y2="192" stroke="#475569" stroke-width="4"/>
          <!-- Tronco e Pernas -->
          <line x1="145" y1="95" x2="145" y2="148" stroke="#94A3B8" stroke-width="10" stroke-linecap="round"/>
          <!-- Grande Dorsal Brilhando -->
          <path d="M136 98 L154 98 L149 140 L141 140 Z" fill="#10B981" class="svg-muscle-active"/>
          <circle cx="145" cy="76" r="11" fill="#E2E8F0"/>
          <line x1="145" y1="148" x2="115" y2="152" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
          <line x1="115" y1="152" x2="115" y2="190" stroke="#64748B" stroke-width="7" stroke-linecap="round"/>
          <!-- Grupo Animado: Cabo + Barra + Braços Puxando -->
          <g style="animation: bioPullDown ${dur} ease-in-out infinite;">
            <line x1="145" y1="18" x2="145" y2="52" stroke="#06B6D4" stroke-width="2.5" stroke-dasharray="3 2"/>
            <line x1="108" y1="52" x2="182" y2="52" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/>
            <!-- Braços e Bíceps Sinergistas -->
            <line x1="140" y1="94" x2="114" y2="52" stroke="#10B981" stroke-width="6" stroke-linecap="round"/>
            <line x1="150" y1="94" x2="176" y2="52" stroke="#10B981" stroke-width="6" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case "horizontal_row":
      return `
        <svg viewBox="0 0 260 210" class="w-full h-full">
          ${baseGrid}
          <!-- Coluna da Polia Baixa/Média -->
          <line x1="45" y1="30" x2="45" y2="192" stroke="#475569" stroke-width="6"/>
          <circle cx="45" cy="115" r="6" fill="#06B6D4"/>
          <!-- Atleta Sentado -->
          <rect x="145" y="152" width="55" height="8" rx="3" fill="#475569"/>
          <line x1="170" y1="160" x2="170" y2="192" stroke="#475569" stroke-width="5"/>
          <line x1="165" y1="152" x2="95" y2="150" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
          <!-- Tronco e Dorsal Ativo -->
          <line x1="165" y1="92" x2="165" y2="152" stroke="#94A3B8" stroke-width="12" stroke-linecap="round"/>
          <rect x="159" y="98" width="12" height="40" rx="5" fill="#10B981" class="svg-muscle-active"/>
          <circle cx="165" cy="74" r="11" fill="#E2E8F0"/>
          <!-- Braço e Cabo Animados Horizontalmente -->
          <g style="animation: bioRowHorizontal ${dur} ease-in-out infinite;">
            <line x1="45" y1="115" x2="140" y2="115" stroke="#06B6D4" stroke-width="2.5" stroke-dasharray="4 2"/>
            <circle cx="140" cy="115" r="5" fill="#F59E0B"/>
            <line x1="165" y1="98" x2="140" y2="115" stroke="#10B981" stroke-width="7" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case "chest_press":
      return `
        <svg viewBox="0 0 260 210" class="w-full h-full">
          ${baseGrid}
          <!-- Banco de Supino -->
          <rect x="65" y="136" width="120" height="9" rx="4" fill="#475569"/>
          <line x1="85" y1="145" x2="85" y2="192" stroke="#475569" stroke-width="5"/>
          <line x1="165" y1="145" x2="165" y2="192" stroke="#475569" stroke-width="5"/>
          <!-- Corpo Deitado e Peitoral Ativo -->
          <circle cx="80" cy="122" r="10" fill="#E2E8F0"/>
          <line x1="95" y1="128" x2="165" y2="128" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
          <!-- Peitoral Maior Destacado -->
          <ellipse cx="115" cy="123" rx="16" ry="7" fill="#10B981" class="svg-muscle-active"/>
          <line x1="165" y1="128" x2="195" y2="152" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
          <line x1="195" y1="152" x2="195" y2="190" stroke="#64748B" stroke-width="7" stroke-linecap="round"/>
          <!-- Barra/Halter + Braço Empurrando -->
          <g style="animation: bioBenchPress ${dur} ease-in-out infinite;">
            <line x1="112" y1="122" x2="112" y2="85" stroke="#10B981" stroke-width="7" stroke-linecap="round"/>
            <rect x="96" y="68" width="32" height="12" rx="4" fill="#06B6D4"/>
            <circle cx="112" cy="74" r="8" fill="#F59E0B"/>
          </g>
        </svg>
      `;

    case "bicep_curl":
      return `
        <svg viewBox="0 0 260 210" class="w-full h-full">
          ${baseGrid}
          <!-- Polia Baixa Opcional -->
          <circle cx="195" cy="182" r="7" fill="#06B6D4"/>
          <!-- Corpo em Pé Estável -->
          <circle cx="115" cy="52" r="12" fill="#E2E8F0"/>
          <line x1="115" y1="68" x2="115" y2="132" stroke="#94A3B8" stroke-width="12" stroke-linecap="round"/>
          <line x1="115" y1="132" x2="115" y2="190" stroke="#64748B" stroke-width="10" stroke-linecap="round"/>
          <!-- Úmero Fixo + Bíceps Brilhando -->
          <line x1="118" y1="74" x2="118" y2="114" stroke="#94A3B8" stroke-width="8" stroke-linecap="round"/>
          <ellipse cx="123" cy="94" rx="6" ry="13" fill="#10B981" class="svg-muscle-active"/>
          <!-- Antebraço + Halter/Cabo Rotacionando no Cotovelo (118, 114) -->
          <g style="transform-origin: 118px 114px; animation: bioBicepCurl ${dur} ease-in-out infinite;">
            <line x1="118" y1="114" x2="156" y2="118" stroke="#10B981" stroke-width="7" stroke-linecap="round"/>
            <circle cx="160" cy="118" r="8" fill="#F59E0B"/>
            <line x1="160" y1="118" x2="195" y2="182" stroke="#06B6D4" stroke-width="2" stroke-dasharray="3 3"/>
          </g>
        </svg>
      `;

    case "tricep_ext":
      return `
        <svg viewBox="0 0 260 210" class="w-full h-full">
          ${baseGrid}
          <!-- Torre da Polia Alta -->
          <line x1="190" y1="22" x2="190" y2="192" stroke="#475569" stroke-width="6"/>
          <line x1="150" y1="22" x2="190" y2="22" stroke="#475569" stroke-width="5"/>
          <circle cx="150" cy="22" r="6" fill="#06B6D4"/>
          <!-- Atleta em Pé Levemente Inclinado -->
          <circle cx="105" cy="54" r="12" fill="#E2E8F0"/>
          <line x1="105" y1="68" x2="100" y2="132" stroke="#94A3B8" stroke-width="12" stroke-linecap="round"/>
          <line x1="100" y1="132" x2="100" y2="190" stroke="#64748B" stroke-width="10" stroke-linecap="round"/>
          <!-- Úmero Fixo + Tríceps Ativo -->
          <line x1="105" y1="74" x2="108" y2="114" stroke="#94A3B8" stroke-width="8" stroke-linecap="round"/>
          <ellipse cx="100" cy="94" rx="6" ry="13" fill="#10B981" class="svg-muscle-active"/>
          <!-- Antebraço Estendendo para Baixo -->
          <g style="transform-origin: 108px 114px; animation: bioTricepPush ${dur} ease-in-out infinite;">
            <line x1="108" y1="114" x2="144" y2="95" stroke="#10B981" stroke-width="7" stroke-linecap="round"/>
            <circle cx="146" cy="94" r="6" fill="#F59E0B"/>
            <line x1="150" y1="22" x2="146" y2="94" stroke="#06B6D4" stroke-width="2.5" stroke-dasharray="3 2"/>
          </g>
        </svg>
      `;

    case "shoulder_raise":
      return `
        <svg viewBox="0 0 260 210" class="w-full h-full">
          ${baseGrid}
          <!-- Visão Frontal Deltoides -->
          <circle cx="130" cy="52" r="12" fill="#E2E8F0"/>
          <rect x="114" y="68" width="32" height="62" rx="8" fill="#64748B"/>
          <line x1="122" y1="130" x2="122" y2="190" stroke="#475569" stroke-width="9" stroke-linecap="round"/>
          <line x1="138" y1="130" x2="138" y2="190" stroke="#475569" stroke-width="9" stroke-linecap="round"/>
          <!-- Deltoides Brilhando -->
          <circle cx="110" cy="74" r="9" fill="#10B981" class="svg-muscle-active"/>
          <circle cx="150" cy="74" r="9" fill="#10B981" class="svg-muscle-active"/>
          <!-- Braço Esquerdo Subindo -->
          <g style="transform-origin: 110px 74px; animation: bioLateralRaise ${dur} ease-in-out infinite;">
            <line x1="110" y1="74" x2="104" y2="124" stroke="#10B981" stroke-width="6" stroke-linecap="round"/>
            <circle cx="103" cy="128" r="6" fill="#F59E0B"/>
          </g>
          <!-- Braço Direito Subindo -->
          <g style="transform-origin: 150px 74px; animation: bioTricepPush ${dur} ease-in-out infinite;">
            <line x1="150" y1="74" x2="156" y2="124" stroke="#10B981" stroke-width="6" stroke-linecap="round"/>
            <circle cx="157" cy="128" r="6" fill="#F59E0B"/>
          </g>
        </svg>
      `;

    case "leg_isolation":
      return `
        <svg viewBox="0 0 260 210" class="w-full h-full">
          ${baseGrid}
          <!-- Cadeira Extensora / Flexora -->
          <line x1="95" y1="82" x2="95" y2="142" stroke="#475569" stroke-width="8" stroke-linecap="round"/>
          <line x1="95" y1="142" x2="150" y2="142" stroke="#475569" stroke-width="8" stroke-linecap="round"/>
          <line x1="115" y1="142" x2="115" y2="192" stroke="#475569" stroke-width="6"/>
          <!-- Tronco e Coxa com Quadríceps/Femoral Ativo -->
          <circle cx="102" cy="64" r="11" fill="#E2E8F0"/>
          <line x1="102" y1="78" x2="102" y2="136" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
          <line x1="102" y1="136" x2="152" y2="136" stroke="#10B981" stroke-width="11" stroke-linecap="round" class="svg-muscle-active"/>
          <!-- Articulação do Joelho (152, 136) + Perna Animada -->
          <g style="transform-origin: 152px 136px; animation: bioLegExt ${dur} ease-in-out infinite;">
            <line x1="152" y1="136" x2="158" y2="184" stroke="#E2E8F0" stroke-width="8" stroke-linecap="round"/>
            <circle cx="162" cy="180" r="7" fill="#06B6D4"/>
          </g>
        </svg>
      `;

    case "hip_hinge":
      return `
        <svg viewBox="0 0 260 210" class="w-full h-full">
          ${baseGrid}
          <!-- Polia Baixa / Barra no Solo -->
          <circle cx="185" cy="185" r="7" fill="#06B6D4"/>
          <!-- Pernas Semi-Flexionadas com Femorais e Glúteo Brilhando -->
          <line x1="115" y1="190" x2="110" y2="122" stroke="#10B981" stroke-width="10" stroke-linecap="round" class="svg-muscle-active"/>
          <circle cx="108" cy="120" r="9" fill="#10B981" class="svg-muscle-active"/>
          <!-- Tronco Fazendo Dobradiça de Quadril em (110, 122) -->
          <g style="transform-origin: 110px 122px; animation: bioHipHinge ${dur} ease-in-out infinite;">
            <line x1="110" y1="122" x2="115" y2="68" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
            <circle cx="118" cy="52" r="11" fill="#E2E8F0"/>
            <line x1="115" y1="74" x2="132" y2="126" stroke="#F59E0B" stroke-width="6" stroke-linecap="round"/>
            <circle cx="132" cy="130" r="8" fill="#06B6D4"/>
          </g>
        </svg>
      `;

    case "core_abs":
      return `
        <svg viewBox="0 0 260 210" class="w-full h-full">
          ${baseGrid}
          <!-- Torre da Polia Alta para Abdominal -->
          <line x1="195" y1="20" x2="195" y2="192" stroke="#475569" stroke-width="5"/>
          <circle cx="195" cy="25" r="6" fill="#06B6D4"/>
          <!-- Atleta Ajoelhado -->
          <line x1="95" y1="188" x2="125" y2="188" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
          <line x1="125" y1="188" x2="125" y2="138" stroke="#64748B" stroke-width="9" stroke-linecap="round"/>
          <!-- Tronco e Abdômen Flexionando em (125, 138) -->
          <g style="transform-origin: 125px 138px; animation: bioCrunch ${dur} ease-in-out infinite;">
            <line x1="125" y1="138" x2="130" y2="82" stroke="#10B981" stroke-width="12" stroke-linecap="round" class="svg-muscle-active"/>
            <circle cx="132" cy="66" r="11" fill="#E2E8F0"/>
            <line x1="132" y1="76" x2="152" y2="72" stroke="#F59E0B" stroke-width="5" stroke-linecap="round"/>
            <line x1="195" y1="25" x2="152" y2="72" stroke="#06B6D4" stroke-width="2" stroke-dasharray="3 2"/>
          </g>
        </svg>
      `;

    case "squat_lunge":
    default:
      return `
        <svg viewBox="0 0 260 210" class="w-full h-full">
          ${baseGrid}
          <!-- Pés e Tíbias -->
          <line x1="115" y1="190" x2="132" y2="150" stroke="#94A3B8" stroke-width="9" stroke-linecap="round"/>
          <!-- Grupo Superior + Coxas Descem no Agachamento -->
          <g style="animation: bioSquat ${dur} ease-in-out infinite;">
            <!-- Coxa (Quadríceps & Glúteos Brilhando) -->
            <line x1="132" y1="150" x2="102" y2="125" stroke="#10B981" stroke-width="12" stroke-linecap="round" class="svg-muscle-active"/>
            <circle cx="100" cy="125" r="8" fill="#10B981" class="svg-muscle-active"/>
            <!-- Tronco -->
            <line x1="102" y1="125" x2="118" y2="70" stroke="#E2E8F0" stroke-width="11" stroke-linecap="round"/>
            <circle cx="122" cy="54" r="11" fill="#E2E8F0"/>
            <!-- Barra nas Costas / Carga -->
            <circle cx="114" cy="72" r="9" fill="#06B6D4"/>
            <circle cx="114" cy="72" r="4" fill="#F59E0B"/>
          </g>
        </svg>
      `;
  }
}
