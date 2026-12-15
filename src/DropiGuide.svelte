<script lang="ts">
	import { tools } from './dropi-rules.ts';

	const endpoint = 'https://mcp.dropi.co/mcp';
	const allowed = tools.filter(({ id }) => id !== 'create_order').map(({ id }) => id);
	const config = `[mcp_servers.dropi]\nurl = "${endpoint}"\nenabled_tools = ${JSON.stringify(allowed)}`;
	const query = 'import { Database } from `bun:sqlite`; const db = new Database(process.argv[1], { readonly: true, create: false }); console.table(db.query(`SELECT id, name, harness FROM bodies ORDER BY id`).all());';
	const locate = {
		windows: '$dropiData = if ($env:BOTZCORE_ENGINE_DATA) { $env:BOTZCORE_ENGINE_DATA } elseif ($env:HOME) { Join-Path $env:HOME ".botzcore" } else { Join-Path $env:USERPROFILE ".botzcore" }\n' + `bun -e '${query}' (Join-Path $dropiData 'engine/bodies.sqlite')`,
		unix: 'dropi_data="${BOTZCORE_ENGINE_DATA:-$HOME/.botzcore}"\n' + `bun -e '${query}' "$dropi_data/engine/bodies.sqlite"`
	};
	const commands = {
		windows: '$env:CODEX_HOME = Join-Path $dropiData "bodies/PEGA_EL_ID_AQUI"\nJoin-Path $env:CODEX_HOME "config.toml"',
		unix: 'export CODEX_HOME="$dropi_data/bodies/PEGA_EL_ID_AQUI"\nprintf \'%s\\n\' "$CODEX_HOME/config.toml"'
	};
	const signIn = 'codex mcp login dropi';
	let platform = $state<'windows' | 'unix'>('windows');
	let feedback = $state('');

	async function copy(text: string) {
		try {
			await navigator.clipboard.writeText(text);
			feedback = 'Copiado.';
		} catch {
			feedback = 'Selecciona el texto y cópialo con tu teclado.';
		}
	}
</script>

{#snippet copying(text: string, label: string)}
	<div class="command">
		<button type="button" class="btn btn-ghost" aria-label={`Copiar ${label}`} onclick={() => copy(text)}>Copiar</button>
		<pre><code>{text}</code></pre>
	</div>
{/snippet}

<details>
	<summary>Conectar el MCP de Dropi</summary>
	<div class="guide">
		<p><strong>Codex.</strong> En la conversación del bot, abre el selector de modelo y mira qué cuenta aparece en «Con qué responde». Configura el MCP para esa cuenta en el equipo donde responde.</p>
		<p><strong>Claude Code.</strong> Vendebot lo inicia con el MCP de la cuenta bloqueado. Puedes usar el panel y las plantillas con datos confirmados por tu equipo.</p>
		<label class="platform">Terminal <select bind:value={platform}><option value="windows">Windows · PowerShell</option><option value="unix">macOS o Linux</option></select></label>
		<ol>
			<li>
				<p>En el equipo del bot, abre una terminal con Bun y lista las cuentas del motor. Busca la cuenta de Codex por su nombre. Si el motor usa otra carpeta de datos, usa la que le indicó quien lo instaló.</p>
				{@render copying(locate[platform], 'el comando para listar las cuentas')}
			</li>
			<li>
				<p>En esa misma terminal, cambia <code>PEGA_EL_ID_AQUI</code> por el ID de la cuenta. Usa la carpeta que indica <code>CODEX_HOME</code> en el siguiente paso.</p>
				{@render copying(commands[platform], 'la ruta de la cuenta')}
			</li>
			<li>
				<p>En <code>config.toml</code> de esa carpeta, agrega este bloque o actualiza el de Dropi si ya existe. La lista permite consultar y cotizar. La creación de pedidos queda bloqueada.</p>
				{@render copying(config, 'la configuración de Dropi')}
			</li>
			<li>
				<p>Verifica en la misma terminal que aparezca <code>dropi</code>. Si Dropi pide vincular la cuenta por OAuth, ejecuta el segundo comando y completa el acceso. El método de acceso de Dropi está por verificar.</p>
				{@render copying('codex mcp list', 'el comando para verificar el registro')}
				{@render copying(signIn, 'el comando para vincular la cuenta')}
				<p>Abre una conversación nueva con el bot cuando esté conectado. Para usar las consultas reales, guarda «Este bot usa Dropi» encendido y «Modo de prueba» apagado. Mantén «Aprobar cada pedido» activado para que tu equipo registre los pedidos.</p>
			</li>
		</ol>
		<details class="automatic">
			<summary>Permitir que Codex cree pedidos</summary>
			<p>Si decides habilitarlo, usa una cuenta de Codex dedicada a este bot. Agrega <code>"create_order"</code> a <code>enabled_tools</code> en esa cuenta y guarda «Aprobar cada pedido» y «Modo de prueba» apagados. Codex puede ofrecer la herramienta a todos los bots que compartan esa cuenta.</p>
		</details>
		<p class="feedback" role="status">{feedback}</p>
	</div>
</details>

<style>
	details { border-block: 1px solid var(--color-line); padding: 0.75rem 0; }
	summary { width: fit-content; min-height: 2rem; cursor: pointer; font-weight: 650; }
	.guide { padding-bottom: 0.25rem; }
	p { max-width: 72ch; margin: 0.4rem 0 0.75rem; color: var(--color-muted); }
	strong, code { color: var(--color-ink); }
	.platform { display: flex; gap: 0.55rem; flex-wrap: wrap; align-items: center; margin-block: 1rem; }
	select { min-height: 2.5rem; border: 1px solid var(--color-line-strong); border-radius: 0.5rem; background: var(--color-surface); padding: 0 0.5rem; }
	ol { list-style: decimal; padding-inline-start: 1.5rem; }
	li { padding-inline-start: 0.25rem; margin-bottom: 1rem; }
	.command { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: start; gap: 0.4rem; margin-block: 0.55rem; padding: 0.4rem; border: 1px solid var(--color-line); border-radius: 0.625rem; background: var(--color-surface); }
	pre { grid-area: 1 / 1; min-width: 0; margin: 0; padding: 0.5rem; white-space: pre-wrap; overflow-wrap: anywhere; font-size: 0.875rem; user-select: text; }
	.command button { grid-area: 1 / 2; }
	.automatic { max-width: 72ch; border-bottom: 0; }
	.feedback { margin: 0; }
</style>
