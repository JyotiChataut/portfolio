export const state = {
  scroll: 0,
  px: 0.5,
  py: 0.5,
  bands: new Set<Element>(),
};

export function registerBand(el: Element) {
  state.bands.add(el);
}

export function unregisterBand(el: Element) {
  state.bands.delete(el);
}

let initialized = false;
let cleanup: (() => void) | null = null;

export function initInput() {
  if (initialized) return cleanup ?? (() => {});

  initialized = true;

  const updateScroll = () => {
    state.scroll =
      window.scrollY /
      Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  };

  const onPointerMove = (e: PointerEvent) => {
    state.px = e.clientX / window.innerWidth;
    state.py = 1 - e.clientY / window.innerHeight;
  };

  updateScroll();
  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("resize", updateScroll);
  const finePointer = window.matchMedia("(pointer: fine)");
  if (finePointer.matches) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }

  cleanup = () => {
    window.removeEventListener("scroll", updateScroll);
    window.removeEventListener("resize", updateScroll);
    window.removeEventListener("pointermove", onPointerMove);
    initialized = false;
    cleanup = null;
  };

  return cleanup;
}
