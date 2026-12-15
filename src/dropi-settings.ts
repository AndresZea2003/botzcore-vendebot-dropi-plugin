import type { PluginKit } from './kit.ts';
import { flows, lessons, settingsOf, type Settings } from './dropi-rules.ts';

type Stored = { current: Settings; next: Settings };
export type Saved = { raw: string | undefined; settings: Settings; differs: boolean };

async function keyOf(bot: string): Promise<string> {
	const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(bot)));
	return `bot-${Array.from(bytes.subarray(0, 12), (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}

const same = (left: string[], right: string[]) => left.length === right.length && left.every((line, index) => line === right[index]);

export async function loadSettings(kit: PluginKit, bot: string): Promise<Saved> {
	const raw = await kit.kept.get(await keyOf(bot));
	const stored = raw === undefined ? undefined : JSON.parse(raw) as Stored | null;
	const taught = kit.vendebot.bots.taught(bot);
	const current = settingsOf(stored?.current);
	const next = stored?.next && settingsOf(stored.next);
	// Guardar preferencias y enseñar son dos operaciones. Si se interrumpe entre ellas, las reglas indican qué versión llegó al bot.
	if (next && same(lessons(next), taught)) return { raw, settings: next, differs: false };
	return { raw, settings: current, differs: !same(lessons(current), taught) };
}

export async function saveSettings(kit: PluginKit, bot: string, saved: Saved, draft: Settings): Promise<Saved> {
	const next = settingsOf(draft);
	for (const { id, label } of flows) {
		if (next.flows[id].on && !next.flows[id].text.trim()) throw new Error(`Escribe las instrucciones de «${label}» o apaga esa plantilla.`);
	}
	const key = await keyOf(bot);
	const raw = JSON.stringify({ current: saved.settings, next } satisfies Stored);
	if ([...raw].length > 16_000) throw new Error('Las plantillas son demasiado largas. Acorta alguna y vuelve a guardar.');
	const lines = lessons(next);
	const save = async () => {
		if (await kit.kept.get(key) !== saved.raw) throw new Error('Los ajustes cambiaron en otra pestaña o equipo. Revisa tus cambios y vuelve a guardar.');
		await kit.kept.put(key, raw);
		// Comprueba el guardado antes de enseñar. Algunos entornos solo dejan escribir a quien administra el negocio.
		if (await kit.kept.get(key) !== raw) throw new Error('Vendebot no guardó los ajustes. Revisa que tengas permiso para cambiarlos.');
		if (!same(kit.vendebot.bots.taught(bot), lines)) await kit.vendebot.bots.teach(bot, lines);
		return { raw, settings: next, differs: false };
	};
	// En el mismo navegador, espera a la otra pestaña antes de comparar lo guardado y cambiar las reglas.
	return navigator.locks ? navigator.locks.request(`vendebot-dropi-${key}`, save) : save();
}
