import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves this repository under /MEA-BOKO/.
// Cloudflare Pages serves the app from the site root (/).
const base = process.env.GITHUB_ACTIONS ? "/MEA-BOKO/" : "/";

export default defineConfig({
  plugins: [react()],
  base,
});
