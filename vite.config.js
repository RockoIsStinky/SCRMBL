import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  base: "/SCRMBL/",
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        leaderboards: resolve(__dirname, "leaderboard/leaderboards.html"),
      },
    },
  },
});
