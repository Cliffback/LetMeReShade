import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const srcDir = here('../src/');

// Point the plugin's own ./versionOptions import at a fixed list so the
// baselines don't change every time the ReShade versions are bumped.
const pinVersionOptions = (): Plugin => ({
  name: 'pin-version-options',
  enforce: 'pre',
  resolveId(source, importer) {
    if (source === './versionOptions' && importer?.startsWith(srcDir)) {
      return here('./mocks/versionOptions.ts');
    }
    return null;
  },
});

export default defineConfig({
  root: here('./harness'),
  cacheDir: here('./.vite'),
  plugins: [pinVersionOptions(), react()],
  resolve: {
    alias: {
      '@decky/api': here('./mocks/decky-api.ts'),
      '@decky/ui': here('./mocks/decky-ui.tsx'),
    },
  },
  build: { target: 'esnext' },
  server: { port: 4173, strictPort: true },
});
