# Dropi 0.1.0

## Qué quedó hecho

- «Dropi a la vista» usa el visor y el programa del Navegador. Abre `https://app.dropi.co` en el perfil local de Dropi y la persona inicia sesión dentro del visor. La vista respeta la página que quedó abierta al volver de otra pestaña de Vendebot.
- «El bot y Dropi» trae una guía copiable para configurar el MCP en Codex y describe las once herramientas. Los ajustes se guardan por bot. `teach` aplica las reglas para cotizar antes de dar un total, verificar los datos, repetir el pedido y esperar el sí del cliente.
- «Modo de prueba» y «Aprobar cada pedido» vienen encendidos. Con el modo de prueba encendido se enseña a preparar un borrador sin llamadas ni avisos. En modo real con aprobación encendida, se enseña a dejar la línea `@equipo: Pedido nuevo | Producto: … | Total: … | Cliente: … | Ciudad: … | Dirección: …` para que el equipo revise y registre el pedido. Dropi no implementa un canal de envío. La entrega de esa línea depende del canal donde trabaje el bot.
- Las cinco plantillas tienen interruptor y texto editable por bot. `kit.kept` guarda las preferencias y `teach` reemplaza las líneas de Dropi, conservando las demás reglas del bot. Si se interrumpe el guardado, se contrasta lo guardado con lo que alcanzó a aplicar Vendebot.

## Cómo responde cada motor de IA

Se leyó la copia local de botzcore (`1931dc42`) y su referencia local `origin/main` (`d9be78c7`), sin actualizarla. En `engine/src/brain/mod.rs` y `engine/src/brain/bodies.rs`, el motor usa la cuenta asignada al bot si existe en esa máquina. Si falta, usa la primera cuenta local. `engine/src/main.rs` y `engine/src/folders/mod.rs` sitúan cada cuenta en `<datos del motor>/bodies/<id de la cuenta>`. La raíz es `BOTZCORE_ENGINE_DATA` o `~/.botzcore`. La carpeta de trabajo del bot es `<datos del motor>/workspaces/<id del bot>`.

- **Claude Code.** `engine/src/brain/claude.rs` arranca `claude --print --output-format stream-json` con `CLAUDE_CONFIG_DIR` igual a la carpeta de la cuenta y `ANTHROPIC_CONFIG_DIR` en su subcarpeta `anthropic`. Usa `--strict-mcp-config` sin pasar `--mcp-config` y `--setting-sources ""`. Un servidor MCP configurado en la cuenta de Claude Code **no llega al bot** con ese arranque. El visor y las plantillas con datos confirmados por el equipo quedan disponibles.
- **Codex.** `engine/src/brain/codex.rs` fija `CODEX_HOME` a la carpeta de la cuenta. La ruta normal usa el intermediario del motor y `codex app-server` (`engine/src/brain/served.rs`). La ruta sin intermediario usa `codex exec --json`. El intermediario hereda `CODEX_HOME`. En `origin/main`, `ALONE` desactiva aplicaciones conectadas, plugins, hooks y memorias, y no borra ni desactiva `mcp_servers`. Según el código, un MCP en el `config.toml` de esa cuenta puede llegar al bot. Queda por comprobar el acceso con Dropi en una sesión real y en contextos con permisos restringidos.

La configuración inicial de Codex permite consultas y cotización e impide usar `create_order` mediante la lista `enabled_tools`. Habilitar la creación exige editar esa lista en la cuenta de Codex y guardar apagados los dos interruptores de seguridad. Los interruptores y las plantillas modifican las instrucciones del bot. El plugin no controla los permisos del MCP externo ni configura las cuentas. Si varios bots responden con la misma cuenta de Codex, pueden recibir las mismas herramientas configuradas allí.

## Archivos

- Identidad y desarrollo actualizados en `plugin.json`, `icon.svg`, `README.md`, `package.json`, `bun.lock`, `scripts/dev.ts` y `vite.config.ts`.
- Página, estilos y entrada en `src/Dropi.svelte`, `src/dropi.css`, `src/ui.ts` y `src/outside.ts`. En `src/kit.ts` se quitaron ejemplos de WhatsApp del contrato compartido.
- Visor en `src/DropiBrowser.svelte`, `src/dropi-browser.ts` y `src/navegador-view.d.ts`. Vite compila el visor real del repositorio vecino. La declaración expone sus propiedades a `svelte-check` y evita que el verificador intente escribir una caché en el repositorio vecino.
- Guía y reglas en `src/DropiGuide.svelte`, `src/dropi-rules.ts` y `src/dropi-settings.ts`.
- Quitados `src/Whatsapp.svelte`, `src/ContactPicker.svelte`, `src/relay.svelte.ts`, `src/parts.ts` y `src/whatsapp.css`. `engine/` conserva el lanzador heredado del Navegador, con sus nombres y comentarios originales. Dropi no llama a las operaciones de WhatsApp.

## Qué se verificó y qué falta

- `bunx svelte-check --tsconfig ./tsconfig.json` terminó con 0 errores y 0 advertencias. `bunx vite build --bypass-lock` generó `built/ui.js`.
- Pruebas locales en memoria verificaron los valores iniciales, las líneas enseñadas, el formato del aviso, el estado separado por bot, el rechazo de guardados desactualizados y la recuperación ante fallos de `kept` y `teach`. La consulta de cuentas de la guía se comprobó con una tabla ficticia.
- Rust no se modificó y no se ejecutaron sus comprobaciones. No se arrancaron servidores, no se abrió ningún navegador y no se probaron canales, sitios ni cuentas reales.
- **Visor sin calibrar.** `src/dropi-browser.ts` concentra la URL de entrada. No hay selectores ni automatización del sitio. Falta verificar la carga, el inicio de sesión manual, las redirecciones y la interacción visual real dentro de Vendebot.
- **MCP sin probar.** Falta confirmar el método de autenticación que ofrece Dropi, la carga del servidor por Codex y una consulta de solo lectura desde un bot de Vendebot. El comando de OAuth se muestra como paso condicional. Tampoco se verificaron la entrega de la nota por otros canales ni los resultados de una conversación real.
