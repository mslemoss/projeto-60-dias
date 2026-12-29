/**
 * Teclado e foco nos diálogos (modais): Esc fecha, o foco entra ao abrir, fica preso dentro
 * enquanto aberto (Tab) e volta para o botão que abriu. Os modais abrem/fecham só alternando
 * a classe "hidden", então basta observar essa classe: nenhum código de abertura precisa mudar.
 */

const DIALOG_SELECTOR = '[role="dialog"], [role="alertdialog"]';
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

const isOpen = el => !el.classList.contains("hidden");
const openDialogs = (root = document) => [...root.querySelectorAll(DIALOG_SELECTOR)].filter(isOpen);
const isHiddenInDetails = el => {
  const closed = el.closest("details:not([open])");
  return Boolean(closed && !(el.matches("summary") && el.parentElement === closed));
};
const visibleFocusables = dialog =>
  [...dialog.querySelectorAll(FOCUSABLE)].filter(el => !el.closest(".hidden") && !isHiddenInDetails(el));

const lastFocusBeforeOpen = new WeakMap();

function onDialogToggled(dialog) {
  if (isOpen(dialog)) {
    if (!lastFocusBeforeOpen.has(dialog)) {
      lastFocusBeforeOpen.set(dialog, document.activeElement);
      const first = visibleFocusables(dialog)[0];
      if (first) first.focus({ preventScroll: true });
    }
  } else if (lastFocusBeforeOpen.has(dialog)) {
    const back = lastFocusBeforeOpen.get(dialog);
    lastFocusBeforeOpen.delete(dialog);
    if (back && back.isConnected && typeof back.focus === "function") back.focus({ preventScroll: true });
  }
}

export function handleDialogKeydown(event, root = document) {
  const dialogs = openDialogs(root);
  const top = dialogs[dialogs.length - 1];
  if (!top) return;

  if (event.key === "Escape") {
    if (top.hasAttribute("data-no-escape")) return;
    const closeBtn = [...top.querySelectorAll("button[data-onclick]")].find(b => /^close\w*\(/.test(b.getAttribute("data-onclick")));
    if (closeBtn) {
      closeBtn.click();
      event.preventDefault();
    }
    return;
  }

  if (event.key === "Tab") {
    const items = visibleFocusables(top);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (!top.contains(document.activeElement)) {
      first.focus();
      event.preventDefault();
    } else if (event.shiftKey && document.activeElement === first) {
      last.focus();
      event.preventDefault();
    } else if (!event.shiftKey && document.activeElement === last) {
      first.focus();
      event.preventDefault();
    }
  }
}

let installed = false;
export function installDialogA11y(root = document) {
  if (installed) return;
  installed = true;
  root.addEventListener("keydown", e => handleDialogKeydown(e, root));
  const observer = new MutationObserver(mutations => {
    mutations.forEach(m => {
      if (m.type === "attributes" && m.target.matches && m.target.matches(DIALOG_SELECTOR)) onDialogToggled(m.target);
    });
  });
  root.querySelectorAll(DIALOG_SELECTOR).forEach(d => observer.observe(d, { attributes: true, attributeFilter: ["class"] }));
}
