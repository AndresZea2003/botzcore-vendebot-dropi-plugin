<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import Page from '#navegador-view';
	import { browsing } from '../../botzcore-vendebot-navegador-plugin/src/browsing.svelte.ts';
	import { openDropi } from './dropi-browser.ts';
	import type { PluginKit } from './kit.ts';

	let { kit }: { kit: PluginKit } = $props();
	let opening = $state(false);
	let started = false;
	const ready = $derived(browsing.standing === 'open' && !browsing.stalled);

	onMount(() => browsing.watch(kit));

	async function open() {
		if (opening) return;
		opening = true;
		try {
			await openDropi();
		} finally {
			opening = false;
		}
	}

	$effect(() => {
		if (started || !ready) return;
		const active = browsing.tabs.find((tab) => tab.active);
		if (!active) return;
		started = true;
		// Al volver de otra pestaña de Vendebot se conserva el panel o el inicio de sesión en curso.
		if (!active.url || active.url === 'about:blank') untrack(() => void open());
	});
</script>

<div class="browser-heading">
	<p>Inicia sesión en el navegador de tu negocio para usar tu panel de Dropi aquí.</p>
	<button class="btn" type="button" disabled={!ready || opening} onclick={open}>{opening ? 'Abriendo Dropi…' : 'Ir al inicio de Dropi'}</button>
</div>
<div class="viewer"><Page bare compact /></div>

<style>
	.browser-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.625rem 1rem; padding: 0 0.5rem 0.75rem; }
	p { margin: 0; color: var(--color-muted); }
	.viewer { height: clamp(17rem, 70vh, 52rem); border: 1px solid var(--color-line); border-radius: 0.875rem; background: var(--color-surface); padding: 0.5rem 0 0; }
</style>
