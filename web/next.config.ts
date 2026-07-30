import type { NextConfig } from "next";

/**
 * Next.js 16.2.10 ships its RSC runtime (react-server-dom-webpack) built
 * against React canary 19.3.0-canary-3f0b9e61-20260317, vendored under
 * `next/dist/compiled/react(-dom)`.
 *
 * The project's installed React (node_modules/react) is a different version.
 * Next only aliases react/react-dom to the vendored canary for specific
 * webpack layers (app-pages-browser, ssr, rsc). Modules that end up in the
 * DEFAULT layer (e.g. the `framework` chunk) still resolve to the installed
 * React, producing TWO React instances in the client bundle. React context
 * (LayoutRouterContext, workStore, …) does not cross instance boundaries,
 * which surfaces as:
 *   - "invariant expected layout router to be mounted" (client)
 *   - "Invariant: Expected workStore to be initialized" (prerender)
 *
 * The aliases below force every layer to resolve react/react-dom to the same
 * vendored canary instance Next's RSC runtime uses, guaranteeing a single
 * React across the whole bundle.
 */
const VENDORED_REACT = "next/dist/compiled/react";
const VENDORED_REACT_DOM = "next/dist/compiled/react-dom";
const SSR_REACT = "next/dist/server/route-modules/app-page/vendored/ssr/react";
const SSR_REACT_DOM =
  "next/dist/server/route-modules/app-page/vendored/ssr/react-dom";

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    const reactAliases = isServer
      ? {
          "react$": SSR_REACT,
          "react/jsx-runtime$": `${SSR_REACT}-jsx-runtime`,
          "react/jsx-dev-runtime$": `${SSR_REACT}-jsx-dev-runtime`,
          "react/compiler-runtime$": `${SSR_REACT}-compiler-runtime`,
          "react-dom$": SSR_REACT_DOM,
        }
      : {
          "react$": VENDORED_REACT,
          "react/jsx-runtime$": `${VENDORED_REACT}/jsx-runtime`,
          "react/jsx-dev-runtime$": `${VENDORED_REACT}/jsx-dev-runtime`,
          "react/compiler-runtime$": `${VENDORED_REACT}/compiler-runtime`,
          "react-dom$": VENDORED_REACT_DOM,
          "react-dom/client$": `${VENDORED_REACT_DOM}/client`,
        };

    config.resolve = config.resolve ?? {};
    config.resolve.alias = {
      ...(config.resolve.alias as Record<string, string | string[]>),
      ...reactAliases,
    };
    return config;
  },
};

export default nextConfig;
