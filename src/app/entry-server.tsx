import type { ReactNode } from "react";
import { renderToPipeableStream, renderToString } from "react-dom/server";
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router-dom";
import i18n from "@/i18n/config";
import { languages } from "@/i18n/languages";
import { fetchServices, serviceKeys } from "@/features/services/api";
import { PUBLIC_PATHS } from "@/features/services/service-pages";
import { env } from "@/lib/env";
import { localizePath, splitLanguage } from "@/lib/paths";
import { createQueryClient } from "@/lib/query-client";
import { buildHead, takeServerMeta } from "@/lib/seo-head";
import { siteConfig } from "@/lib/site-config";
import type { Service } from "@/features/services/catalog";
import { AppProviders } from "./providers";
import { routes } from "./routes";

export const prerenderPaths = () =>
  languages.flatMap((l) => PUBLIC_PATHS.map((path) => localizePath(path, l.code)));

export async function loadServices(): Promise<Service[] | null> {
  if (!env.isBackendConfigured) return null;
  try {
    return await fetchServices(false);
  } catch (error) {
    console.warn("prerender: could not load services, prices fall back to the client", error);
    return null;
  }
}

// the stream waits for lazy pages and sections; its bytes can split multibyte characters,
// so the html itself comes from a second, synchronous pass
async function toHtml(node: ReactNode) {
  await new Promise<void>((resolve, reject) => {
    const stream = renderToPipeableStream(node, {
      onAllReady: () => {
        stream.abort();
        resolve();
      },
      onShellError: reject,
      onError: (error) => reject(error instanceof Error ? error : new Error(String(error))),
    });
  });
  return renderToString(node);
}

export async function render(url: string, services: Service[] | null) {
  const { lang } = splitLanguage(url);
  await i18n.changeLanguage(lang);

  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request(`http://localhost${url}`));
  if (context instanceof Response) throw new Error(`prerender: ${url} answered with a redirect`);
  const router = createStaticRouter(handler.dataRoutes, context);

  const client = createQueryClient();
  if (services) client.setQueryData(serviceKeys.list("public"), services);

  takeServerMeta();
  const html = await toHtml(
    <AppProviders client={client}>
      <StaticRouterProvider router={router} context={context} hydrate={false} />
    </AppProviders>,
  );
  const meta = takeServerMeta();
  if (!meta) throw new Error(`prerender: ${url} did not call useSeo`);

  return { html, lang, head: buildHead(meta, siteConfig.url) };
}
