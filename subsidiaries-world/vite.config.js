import { defineConfig } from 'vite';
// The build goes straight into the group site, which serves it from /subsidiaries-world/.
export default defineConfig({ base: '/subsidiaries-world/', appType: 'mpa', build: { outDir: '../public/subsidiaries-world', emptyOutDir: true, chunkSizeWarningLimit: 1200, rollupOptions: { input: ['index.html', 'ar/index.html'] } } });
