// motion libraries are only needed once the visitor starts moving the page,
// so they stay off the network while the first screen loads
const events = ["scroll", "wheel", "touchstart", "pointermove", "pointerdown", "keydown"] as const;
const queue: Array<() => void> = [];
let fired = false;
let listening = false;

function fireFirstInteraction() {
  if (fired) return;
  fired = true;
  for (const event of events) window.removeEventListener(event, fireFirstInteraction);
  queue.splice(0).forEach((run) => run());
}

export function onFirstInteraction(run: () => void): () => void {
  if (fired || window.scrollY > 0) {
    fireFirstInteraction();
    run();
    return () => {};
  }
  queue.push(run);
  if (!listening) {
    listening = true;
    for (const event of events)
      window.addEventListener(event, fireFirstInteraction, { passive: true });
  }
  return () => {
    const index = queue.indexOf(run);
    if (index >= 0) queue.splice(index, 1);
  };
}
