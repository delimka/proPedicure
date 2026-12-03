let revealedAll = false;

export const isAllRevealed = () => revealedAll;
const listeners = new Set<() => void>();

export function revealAllSections() {
  if (revealedAll) return;
  revealedAll = true;
  listeners.forEach((listener) => listener());
}

export function subscribeToReveal(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
