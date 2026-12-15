import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

// La parte de página del plugin: un solo módulo (built/ui.js, que el ui.ts de la raíz entrega al CLI de botzcore) con todo dentro. Lo que enseña y maneja el navegador es del
// plugin Navegador, de su carpeta de al lado (src/ui.ts dice qué): aquí solo va lo de Dropi.
export default defineConfig({
	// `__NAVEGADOR_PUENTE__`: solo al trabajar en él (scripts/dev.ts), por dónde la página habla con el programa sin motor.
	define: { 'process.env.NODE_ENV': JSON.stringify('production'), __NAVEGADOR_PUENTE__: JSON.stringify(process.env.NAVEGADOR_PUENTE ?? '') },
	// Conserva light-dark() dentro de la raíz en sombra, donde los reemplazos de :root no se aplican.
	plugins: [tailwindcss({ optimize: false }), svelte({ compilerOptions: { css: 'injected', runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true) } })],
	// Vite compila el visor real. Para comprobar los tipos de Dropi basta su interfaz pública, sin cargar el Vite del repositorio vecino.
	resolve: { alias: { '#navegador-view': fileURLToPath(new URL('../botzcore-vendebot-navegador-plugin/src/Page.svelte', import.meta.url)) } },
	server: { fs: { strict: false } },
	build: {
		target: 'es2023',
		cssTarget: ['chrome131', 'safari18', 'firefox120'],
		outDir: 'built',
		emptyOutDir: true,
		lib: { entry: 'src/ui.ts', formats: ['es'], fileName: () => 'ui.js' },
		rolldownOptions: { output: { codeSplitting: false } }
	}
});
