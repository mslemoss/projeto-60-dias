/**
 * Plano B de imagens que falham ao carregar (antes eram atributos inline no HTML).
 * Usadas por data-onerror="imageFallbackPlaceholder(this)" e data-onerror="imageFailedShowNext(this)".
 */

const PLACEHOLDER_SVG =
  "data:image/svg+xml;utf8," +
  "<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22640%22 height=%22360%22>" +
  "<rect width=%22100%25%22 height=%22100%25%22 fill=%22%230A0E16%22/>" +
  "<text x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 " +
  "fill=%22%234772FF%22 font-family=%22sans-serif%22 font-size=%2224%22>Demonstração de Execução</text></svg>";

// Troca por um quadro com texto (só uma vez, para não entrar em laço se o próprio quadro falhar)
export function imageFallbackPlaceholder(img) {
  img.removeAttribute("data-onerror");
  img.src = PLACEHOLDER_SVG;
}

// Esconde a imagem e mostra o conteúdo reserva que vem logo depois dela
export function imageFailedShowNext(img) {
  img.style.display = "none";
  const next = img.nextElementSibling;
  if (next) next.classList.remove("hidden");
}
