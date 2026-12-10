/**
 * Contraste de cores (WCAG): usado para o texto colorido (text-accent etc.) ficar legível
 * sobre o fundo do tema, qualquer que seja a cor de destaque escolhida pelo usuário.
 */

const linear = v => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};

export function luminance([r, g, b]) {
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

export function contrastRatio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** "71 114 255" -> [71, 114, 255] */
export function parseChannels(channels) {
  return String(channels).trim().split(/\s+/).map(Number);
}

/**
 * Clareia a cor (em fundo escuro) ou escurece (em fundo claro), em passos de 5%,
 * até atingir o contraste mínimo com o fundo. Se já passa, devolve a própria cor.
 */
export function readableOn(color, background, minRatio = 4.5) {
  if (contrastRatio(color, background) >= minRatio) return color.slice();
  const target = luminance(background) > 0.5 ? [0, 0, 0] : [255, 255, 255];
  for (let t = 0.05; t <= 1.0001; t += 0.05) {
    const mixed = color.map((c, i) => Math.round(c + (target[i] - c) * t));
    if (contrastRatio(mixed, background) >= minRatio) return mixed;
  }
  return target;
}
