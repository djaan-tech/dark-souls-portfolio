import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  base: "./",
  plugins: [vue()],
  server: {
    fs: {
      deny: [".env", ".env.*", "**/*.{pem,crt,pdf}", "**/.*/**"],
    },
  },
  build: { assetsInlineLimit: 0 },
});
