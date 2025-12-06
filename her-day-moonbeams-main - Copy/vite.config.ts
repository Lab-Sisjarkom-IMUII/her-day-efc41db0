import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env so we can use VITE_ALLOWED_HOSTS when running `vite` in different modes
  const env = loadEnv(mode, process.cwd(), '');
  const allowedHostsEnv = env.VITE_ALLOWED_HOSTS || '';
  const allowedHosts = allowedHostsEnv
    ? allowedHostsEnv.split(',').map((s) => s.trim()).filter(Boolean)
    : [
        // fallback single host useful for quick testing
        'congregationally-nonadjudicative-torri.ngrok-free.dev',
      ];

  // Accept CORS from full origins when provided via VITE_ALLOWED_HOSTS_ORIGINS
  const allowedOriginsEnv = env.VITE_ALLOWED_HOSTS_ORIGINS || '';
  const allowedOrigins = allowedOriginsEnv
    ? allowedOriginsEnv.split(',').map((s) => s.trim()).filter(Boolean)
    : [
        'https://congregationally-nonadjudicative-torri.ngrok-free.dev',
      ];

  const port = Number(env.DEV_SERVER_PORT || env.VITE_DEV_SERVER_PORT || 8080);

  return {
    server: {
      host: '::',
      port,
      // Allow access from specific hostnames (used by Vite's host check)
      allowedHosts,
      // Configure CORS origins for browser requests (use full origin URLs)
      cors: {
        origin: allowedOrigins,
        credentials: true,
      },
    },
    plugins: [react(), mode === 'development' && componentTagger()].filter(Boolean),
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    // Support TypeScript service worker files in development
    optimizeDeps: {
      exclude: ['service-worker.ts'],
    },
  };
});
