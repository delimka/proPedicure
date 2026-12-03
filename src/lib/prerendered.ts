export const wasPrerendered =
  typeof document !== "undefined" && !!document.getElementById("root")?.firstElementChild;

export const skipEntrance = import.meta.env.SSR || wasPrerendered;
