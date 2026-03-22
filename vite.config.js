import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // ⚠️ Important: base must start and end correctly
  base: "/movies-imbd/",   // ← GitHub repo name with slashes

  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",

      includeAssets: [
        "favicon.ico",
        "pwa-192x192.png",
        "pwa-512x512.png"
      ],

      manifest: {
        name: "movies-app",
        short_name: "movies-app",
        description: "Secure Password Generator PWA",
        theme_color: "#0f172a",
        background_color: "#0f172a",
        display: "standalone",
        start_url: "/fitness/",
        scope: "/fitness/",

        icons: [
          {
            src: "/gym-app/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "/gym-app/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png"
          }
        ]
      }
    })
  ]
});
