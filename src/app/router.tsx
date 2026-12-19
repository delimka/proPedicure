import { createBrowserRouter } from "react-router-dom";
import { wasPrerendered } from "@/lib/prerendered";
import { routes } from "./routes";

export const router = createBrowserRouter(routes, {
  // the browser already scrolled to the anchor in the prerendered HTML
  hydrationData: wasPrerendered && window.location.hash ? {} : undefined,
});

export function routerReady() {
  if (router.state.initialized) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const unsubscribe = router.subscribe((state) => {
      if (!state.initialized) return;
      unsubscribe();
      resolve();
    });
  });
}
