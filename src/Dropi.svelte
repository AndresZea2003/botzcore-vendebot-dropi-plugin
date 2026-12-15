<script lang="ts">
	import BotIcon from '@lucide/svelte/icons/bot';
	import ListChecks from '@lucide/svelte/icons/list-checks';
	import Monitor from '@lucide/svelte/icons/monitor';
	import { onMount, tick } from 'svelte';
	import icon from '../icon.svg?raw';
	import DropiBrowser from './DropiBrowser.svelte';
	import DropiGuide from './DropiGuide.svelte';
	import { flowLimit, flows, settingsOf, tools, type Settings } from './dropi-rules.ts';
	import { loadSettings, saveSettings, type Saved } from './dropi-settings.ts';
	import type { Bot, PluginKit } from './kit.ts';

	let { kit }: { kit: PluginKit } = $props();
	const tabs = [
		{ id: 'panel', label: 'Dropi a la vista', icon: Monitor },
		{ id: 'bot', label: 'El bot y Dropi', icon: BotIcon },
		{ id: 'flujos', label: 'Flujos', icon: ListChecks }
	] as const;
	const uid = $props.id();
	let view = $state<(typeof tabs)[number]['id']>('panel');
	let tablist = $state<HTMLElement>();
	let bots = $state<Bot[]>([]);
	let selection = $state('');
	const bot = $derived(bots.find(({ id }) => id === selection)?.id ?? bots[0]?.id);
	let draft = $state<Settings>(settingsOf());
	let saved = $state.raw<Saved>();
	let busy = $state(false);
	let loading = $state(false);
	let error = $state('');
	let status = $state('');
	let ticket = 0;
	const dirty = $derived(saved && JSON.stringify(draft) !== JSON.stringify(saved.settings));

	onMount(() => kit.vendebot.bots.watch((all) => (bots = all)));
	$effect(() => {
		void read(bot);
		return () => { ticket++; };
	});

	async function read(id: string | undefined) {
		const mine = ++ticket;
		saved = undefined;
		error = '';
		status = '';
		loading = !!id;
		if (!id) return;
		try {
			const found = await loadSettings(kit, id);
			if (mine !== ticket) return;
			saved = found;
			draft = settingsOf(found.settings);
		} catch {
			if (mine === ticket) error = 'No se pudieron leer los ajustes de este bot.';
		} finally {
			if (mine === ticket) loading = false;
		}
	}

	async function save(event: SubmitEvent) {
		event.preventDefault();
		if (!bot || !saved || busy) return;
		const [id, mine] = [bot, ticket];
		busy = true;
		error = '';
		status = '';
		try {
			const result = await saveSettings(kit, id, saved, draft);
			if (mine !== ticket) return;
			saved = result;
			draft = settingsOf(result.settings);
			status = 'Cambios guardados.';
		} catch (wrong) {
			const found = await loadSettings(kit, id).catch(() => undefined);
			if (mine !== ticket) return;
			saved = found;
			error = wrong instanceof Error ? wrong.message : 'No se pudieron guardar los cambios.';
		} finally {
			busy = false;
		}
	}

	async function tabKeys(event: KeyboardEvent, index: number) {
		let next: number;
		switch (event.key) {
			case 'ArrowRight': next = (index + 1) % tabs.length; break;
			case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
			case 'Home': next = 0; break;
			case 'End': next = tabs.length - 1; break;
			default: return;
		}
		event.preventDefault();
		view = tabs[next].id;
		await tick();
		tablist?.querySelectorAll('button')[next]?.focus();
	}
</script>

<main class="dropi">
	<header class="heading">
		<span class="brand" aria-hidden="true">{@html icon}</span>
		<div><h1>Dropi</h1><p>Dropshipping en Colombia</p></div>
	</header>

	<div class="views" role="tablist" aria-label="Secciones de Dropi" bind:this={tablist}>
		{#each tabs as tab, index (tab.id)}
			<button type="button" role="tab" id={`${uid}-tab-${tab.id}`} aria-controls={`${uid}-${tab.id}`} aria-selected={view === tab.id} tabindex={view === tab.id ? 0 : -1} onclick={() => (view = tab.id)} onkeydown={(event) => tabKeys(event, index)}>
				<tab.icon size={17} aria-hidden="true" />{tab.label}
			</button>
		{/each}
	</div>

	<div class="pane" role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-panel`} tabindex="0" hidden={view !== 'panel'}>
		{#if view === 'panel'}<DropiBrowser {kit} />{/if}
	</div>

	<form class="settings" onsubmit={save} hidden={view === 'panel'}>
		{#if bots.length}
			<label class="bot-select">
				Bot
				<select value={bot} disabled={busy} onchange={(event) => (selection = event.currentTarget.value)}>
					{#each bots as item (item.id)}<option value={item.id}>{item.name}</option>{/each}
				</select>
			</label>
		{:else}
			<p class="muted">Crea un bot en Vendebot para guardar sus ajustes y plantillas de Dropi.</p>
		{/if}

		{#if bot && !saved}
			{#if loading}<p role="status" class="muted">Cargando los ajustes del bot…</p>{/if}
			{#if error}
				<p role="alert" class="message">{error}</p>
				<button type="button" class="btn" onclick={() => read(bot)}>Volver a cargar</button>
			{/if}
		{/if}

		<div class="pane" role="tabpanel" id={`${uid}-bot`} aria-labelledby={`${uid}-tab-bot`} tabindex="0" hidden={view !== 'bot'}>
			{#if saved}
				<fieldset class="toggles" disabled={busy} aria-label="Ajustes de Dropi para el bot">
					<label class="toggle-row">
						<span><strong>Este bot usa Dropi</strong><small>Le enseña qué puede consultar y cómo tomar pedidos.</small></span>
						<input type="checkbox" role="switch" bind:checked={draft.enabled} />
					</label>
					<label class="toggle-row">
						<span><strong>Aprobar cada pedido</strong><small>El bot deja el pedido para revisión. Tu equipo lo registra en Dropi.</small></span>
						<input type="checkbox" role="switch" bind:checked={draft.approval} />
					</label>
					<label class="toggle-row">
						<span><strong>Modo de prueba</strong><small>Trabaja con borradores y datos de ejemplo. Sin llamar a Dropi ni enviar avisos.</small></span>
						<input type="checkbox" role="switch" bind:checked={draft.dry} />
					</label>
				</fieldset>
				{#if draft.enabled && !draft.dry && !draft.approval}
					<p class="message">Este bot podrá crear pedidos tras el sí del cliente si habilitaste esa herramienta en su cuenta de Codex.</p>
				{/if}
			{/if}
			<DropiGuide />
			<details class="tool-list">
				<summary>Herramientas de Dropi</summary>
				<dl>{#each tools as tool (tool.id)}<div><dt>{tool.label}</dt><dd><code>{tool.id}</code></dd></div>{/each}</dl>
			</details>
		</div>

		<div class="pane" role="tabpanel" id={`${uid}-flujos`} aria-labelledby={`${uid}-tab-flujos`} tabindex="0" hidden={view !== 'flujos'}>
			{#if saved}
				<p class="muted">Enciende las plantillas que quieras enseñar a este bot. Puedes cambiar el texto antes de guardar.</p>
				<fieldset class="flows" disabled={busy} aria-label="Plantillas de dropshipping">
					{#each flows as flow (flow.id)}
						<div class="flow">
							<label class="toggle-row"><strong>{flow.label}</strong><input type="checkbox" role="switch" bind:checked={draft.flows[flow.id].on} /></label>
							<textarea rows="3" maxlength={flowLimit} aria-label={`Instrucciones para ${flow.label}`} bind:value={draft.flows[flow.id].text}></textarea>
						</div>
					{/each}
				</fieldset>
			{/if}
		</div>

		{#if saved}
			{#if saved.differs}<p class="message" role="status">Las reglas del bot difieren de estos ajustes. Guarda para aplicar las reglas de Dropi.</p>{/if}
			<footer class="actions">
				<button type="submit" class="btn btn-primary" disabled={busy || (!dirty && !saved.differs)}>{busy ? 'Guardando…' : 'Guardar cambios'}</button>
				{#if error}<p class="message" role="alert">{error}</p>{:else}<p class="muted" role="status">{dirty ? 'Tienes cambios sin guardar.' : status}</p>{/if}
			</footer>
		{/if}
	</form>
</main>

<style>
	.dropi { height: 100%; overflow: auto; padding: clamp(0.75rem, 3vw, 2rem); color: var(--color-ink); }
	.heading, .views, .pane, .settings { max-width: 88rem; margin-inline: auto; }
	.heading { display: flex; align-items: center; gap: 0.875rem; margin-bottom: 1.25rem; }
	.brand { display: block; width: 2.875rem; flex: none; }
	.brand :global(svg) { width: 100%; height: auto; }
	h1 { margin: 0; font-size: 1.65rem; line-height: 1.1; letter-spacing: -0.025em; font-weight: 700; }
	.heading p { margin: 0.2rem 0 0; color: var(--color-muted); }
	.views { display: flex; gap: 0.25rem 0.85rem; flex-wrap: wrap; border-bottom: 1px solid var(--color-line); margin-bottom: 1.25rem; }
	.views button { display: inline-flex; gap: 0.5rem; align-items: center; min-height: 2.75rem; padding: 0.25rem 0.5rem; margin-bottom: -1px; border-bottom: 2px solid transparent; color: var(--color-muted); font-weight: 620; cursor: pointer; }
	.views button:hover { color: var(--color-ink); }
	.views button[aria-selected='true'] { color: var(--color-ink); border-bottom-color: var(--color-good); }
	.pane[hidden], .settings[hidden] { display: none; }
	.settings { max-width: 60rem; margin-inline: 0 auto; }
	.bot-select { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1.1rem; font-weight: 650; }
	select { min-height: 2.5rem; min-width: min(12rem, 60%); max-width: min(100%, 26rem); border: 1px solid var(--color-line-strong); border-radius: 0.5rem; background: var(--color-surface); padding: 0 0.55rem; }
	fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
	.toggles { margin-bottom: 1.25rem; }
	.toggle-row { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding-block: 0.65rem; cursor: pointer; }
	.toggles .toggle-row + .toggle-row, .flow + .flow { border-top: 1px solid var(--color-line); }
	.toggle-row strong, .toggle-row small { display: block; }
	.toggle-row small { color: var(--color-muted); font-size: 0.875rem; margin-top: 0.125rem; }
	input[role='switch'] { flex: none; width: 1.25rem; height: 1.25rem; margin: 0 0.25rem; appearance: auto; accent-color: var(--color-good); cursor: pointer; }
	.flow { padding-bottom: 0.85rem; }
	textarea { display: block; width: 100%; min-height: 4.25rem; resize: vertical; border: 1px solid var(--color-line-strong); border-radius: 0.5rem; background: var(--color-surface); padding: 0.65rem; }
	.muted { color: var(--color-muted); margin: 0.3rem 0 0.75rem; }
	.message { margin: 0.65rem 0; color: var(--color-ink); }
	.tool-list { border-bottom: 1px solid var(--color-line); padding: 0.75rem 0; }
	summary { width: fit-content; min-height: 2rem; cursor: pointer; font-weight: 650; }
	dl { margin: 0.4rem 0 0; }
	dl div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.2rem 1.25rem; padding-block: 0.45rem; border-top: 1px solid var(--color-line); }
	dd { color: var(--color-muted); overflow-wrap: anywhere; }
	.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 0.9rem; padding-block: 1rem; }
	.actions p { margin: 0; }
	.views button:focus-visible, .pane:focus-visible, textarea:focus-visible, select:focus-visible, input:focus-visible, summary:focus-visible { outline: 2px solid var(--color-good); outline-offset: 2px; }
</style>
