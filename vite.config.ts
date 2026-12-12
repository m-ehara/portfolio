/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from "vite"
import react from "@vitejs/plugin-react"

const ignorePrivateDataPlugin = (): Plugin => ({
  name: "ignore-private-data",
  load: (id) => {
    if (
      process.env.VITE_IGNORE_PRIVATE_DATA === "true" &&
      id.replace(/\\/g, "/").includes("/src/data/private/")
    ) {
      return "export {}"
    }
    return null
  },
})

const cloudflareWebAnalyticsPlugin = (): Plugin => {
  let token = ""
  return {
    name: "cloudflare-web-analytics",
    configResolved: (config) => {
      token = (
        process.env.VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN ??
        config.env.VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN ??
        ""
      ).trim()
    },
    transformIndexHtml: () => {
      if (!token) {
        return []
      }
      return [
        {
          tag: "script",
          attrs: {
            defer: true,
            src: "https://static.cloudflareinsights.com/beacon.min.js",
            "data-cf-beacon": JSON.stringify({ token }),
          },
          injectTo: "body",
        },
      ]
    },
  }
}

export default defineConfig({
  plugins: [react(), ignorePrivateDataPlugin(), cloudflareWebAnalyticsPlugin()],
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./tests/unit/setup.ts",
    include: ["tests/unit/*.test.ts"],
    css: false,
  },
})
