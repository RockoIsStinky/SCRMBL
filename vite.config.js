import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  base: "/SCRMBL/",
  server: {
    watch: {
      usePolling: true,
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        leaderboards: resolve(__dirname, "leaderboard/index.html"),
        seedlookup: resolve(__dirname, "seedlookup/index.html"),
      },
    },
  },
});
