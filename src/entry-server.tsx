import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AppProviders, AppRoutes } from "./App";

/**
 * Renders one page to HTML at build time (scripts/prerender.mjs). Search engines and AI assistants that do not run
 * JavaScript then read the page's text and links; the browser hydrates the same markup.
 */
export function render(url: string): string {
  return renderToString(
    <AppProviders>
      <StaticRouter location={url}>
        <AppRoutes />
      </StaticRouter>
    </AppProviders>,
  );
}
