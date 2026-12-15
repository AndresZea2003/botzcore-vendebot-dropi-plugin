# Dropi para Vendebot

Plugin de dropshipping en Colombia para Vendebot Plus. Abre el panel de Dropi en el navegador del negocio y enseña a cada bot cómo cotizar envíos, tomar pedidos y consultar su estado.

## Usar Dropi

- **Dropi a la vista.** Abre `https://app.dropi.co` en el Chrome o Edge de un equipo con el motor de botzcore encendido. Inicia sesión tú mismo en el visor de Vendebot.
- **El bot y Dropi.** Escoge un bot y guarda «Este bot usa Dropi» para enseñarle las herramientas y reglas. La misma sección contiene los pasos para configurar el servidor oficial en la cuenta de Codex que usa el bot. El inicio de Claude Code en botzcore excluye los MCP de la cuenta.
- **Flujos de dropshipping.** Puedes activar y editar cinco plantillas por bot. Vendebot guarda tus ajustes y aplica las plantillas activas como reglas del bot, incluso si trabajas con datos confirmados por tu equipo sin conectar el MCP.

«Modo de prueba» y «Aprobar cada pedido» vienen encendidos. En modo de prueba el bot prepara un borrador con datos de ejemplo. Al pasar a consultas reales con aprobación activa, el bot verifica el envío y los datos del cliente, espera su confirmación y deja una nota interna para que el equipo registre el pedido. La configuración inicial de Codex excluye `create_order`.

## Compilar

La carpeta del plugin Navegador debe estar al lado de esta (`../botzcore-vendebot-navegador-plugin`). Vite compila `src/ui.ts` en `built/ui.js`. El `ui.ts` de la raíz entrega ese módulo a botzcore. El ejecutable de `engine/` reutiliza la biblioteca del Navegador y botzcore lo arranca con un perfil propio para Dropi.

```powershell
bunx svelte-check --tsconfig ./tsconfig.json
bunx vite build --bypass-lock
```

El script `scripts/dev.ts` usa el puerto local `47227` por defecto. Consulta [NOTAS-CODEX.md](NOTAS-CODEX.md) para conocer el alcance de las verificaciones y el comportamiento de cada motor de IA.
