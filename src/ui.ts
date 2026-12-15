import { mount, unmount } from 'svelte';
import Dropi from './Dropi.svelte';
import styles from './dropi.css?inline';
import type { PluginParts } from './kit.ts';
import { outside, pointed } from './outside.ts';

let sheet: CSSStyleSheet | undefined;
function sheeted(): CSSStyleSheet {
	if (sheet) return sheet;
	// El visor usa el tamaño base de Vendebot, salvo en las condiciones que miden la ventana.
	const css = styles.replace(/(@(?:media|container)[^{]*)|(-?(?:\d+\.?\d*|\.\d+))rem\b/g, (_, condition: string | undefined, size: string) => condition ?? `calc(${size} * var(--vb-rem, 14px))`);
	// Las propiedades registradas del visor necesitan estar fuera de la sombra y solo se añaden una vez.
	const registered = css.match(/@property\s+[^{]+\{[^}]*\}/g) ?? [];
	if (registered.length && !document.getElementById('vendebot-navegador-properties')) {
		const style = document.createElement('style');
		style.id = 'vendebot-navegador-properties';
		style.textContent = registered.join('\n');
		document.head.append(style);
	}
	sheet = new CSSStyleSheet();
	sheet.replaceSync(css);
	return sheet;
}

const parts: PluginParts = {
	page(into, kit) {
		if (outside(kit)) return pointed(into, kit);
		const host = document.createElement('div');
		host.style.height = '100%';
		const root = host.attachShadow({ mode: 'open' });
		root.adoptedStyleSheets = [sheeted()];
		const target = document.createElement('div');
		target.className = 'navegador';
		target.style.height = '100%';
		root.append(target);
		into.append(host);
		const app = mount(Dropi, { target, props: { kit } });
		return () => {
			void unmount(app);
			host.remove();
		};
	}
};

export default parts;
