import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /*
   * The dev server blocks its HMR websocket for hosts other than localhost. When the app is opened
   * from the LAN address (e.g. http://192.168.18.113:3000) the blocked socket stops the page from
   * hydrating, so no click handler (sign-out, menus, filters) runs. Development only; add the new
   * address here if the machine's LAN IP changes.
   */
  allowedDevOrigins: ["192.168.18.113"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
