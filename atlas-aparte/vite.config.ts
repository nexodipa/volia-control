import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Atlas aparte: aplicación estática (sin servidor ni base de datos) que se publica en su propio Worker y APK.
export default defineConfig({
  root: import.meta.dirname,
  plugins: [react()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react")) return "vendor-react";
          if (id.includes("volia-system-catalog") || id.includes("fichas-data") || id.includes("volia-portfolio-guide")) {
            return "volia-portfolio";
          }
          if (id.includes("osteo-catalog")) return "osteo-catalog";
          if (id.includes("osteo-labs")) return "osteo-labs";
          if (id.includes("osteo-surgery-sim") || id.includes("SurgicalInstruments")) return "osteo-surgery-sim";
          if (id.includes("osteo-principles") || id.includes("OsteoDiagrams")) return "osteo-principles";
          if (/[/\\]lib[/\\]osteo-(regions|region|atlas|tibia|femur|humerus|clavicle|ankle|hand|hip)\./.test(id)) {
            return "osteo-regions";
          }
        },
      },
    },
  },
});
