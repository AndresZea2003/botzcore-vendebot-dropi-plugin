export const tools = [
	{ id: 'list_products', label: 'Buscar productos' },
	{ id: 'list_categories', label: 'Ver categorías' },
	{ id: 'list_orders', label: 'Buscar pedidos' },
	{ id: 'get_order', label: 'Consultar un pedido y su guía' },
	{ id: 'create_order', label: 'Crear un pedido' },
	{ id: 'quote_shipping', label: 'Cotizar un envío' },
	{ id: 'search_cities', label: 'Buscar ciudades' },
	{ id: 'list_departments', label: 'Ver departamentos' },
	{ id: 'list_carriers', label: 'Ver transportadoras' },
	{ id: 'list_statuses', label: 'Consultar estados de pedidos' },
	{ id: 'get_customer_fingerprint_profile', label: 'Consultar el perfil de huella de un cliente' }
] as const;

export const flows = [
	{ id: 'cotizar', label: 'Cotizar envío', text: 'Pide ciudad, departamento y productos con sus cantidades. Valida el destino y cotiza el envío con Dropi antes de sumar el flete al total. Si no tienes una cotización, pide el dato al equipo y deja el total pendiente.' },
	{ id: 'contraentrega', label: 'Tomar pedido contraentrega', text: 'Verifica si hay pago contraentrega para ese destino y confirma el monto que se cobrará al recibir. Recoge los datos de entrega, repite el pedido y espera el sí del cliente. Sigue la regla de aprobación antes de registrar el pedido.' },
	{ id: 'guia', label: 'Seguimiento de guía', text: 'Pide el número de pedido o guía y verifica que corresponda al cliente. Consulta guía, transportadora y último estado en Dropi. Si faltan datos, deja el seguimiento al equipo sin inventar fechas.' },
	{ id: 'novedades', label: 'Novedades y devoluciones', text: 'Pide el número de pedido y el motivo. Resume la novedad para que el equipo la revise. No prometas cambios, devoluciones ni reembolsos y no los tramites por tu cuenta.' },
	{ id: 'despacho', label: 'Confirmar pedido antes de despachar', text: 'Repasa producto, cantidad, envío, total, forma de pago y datos de entrega. Pide una confirmación expresa. Si cambia algo, presenta el resumen actualizado y vuelve a pedir el sí. Deja el despacho al equipo.' }
] as const;

export const flowLimit = 600;
type FlowId = (typeof flows)[number]['id'];
export type Settings = { enabled: boolean; approval: boolean; dry: boolean; flows: Record<FlowId, { on: boolean; text: string }> };

export function settingsOf(saved?: Partial<Settings>): Settings {
	const drafts = {} as Settings['flows'];
	for (const { id, text } of flows) {
		const flow = saved?.flows?.[id];
		drafts[id] = { on: flow?.on === true, text: typeof flow?.text === 'string' ? flow.text.slice(0, flowLimit) : text };
	}
	return { enabled: saved?.enabled === true, approval: saved?.approval !== false, dry: saved?.dry !== false, flows: drafts };
}

const notice = '@equipo: Pedido nuevo | Producto: … | Total: … | Cliente: … | Ciudad: … | Dirección: …';

export function lessons(settings: Settings): string[] {
	const active = flows.filter(({ id }) => settings.flows[id].on);
	if (!settings.enabled && !active.length) return [];
	const rules = [
		'Para pedidos Dropi en Colombia, cotiza el envío antes de dar un total. Si no hay una cotización verificable, deja el total pendiente y pide el dato al equipo.',
		'Pide y confirma nombre, teléfono, ciudad y dirección. Repite al cliente el pedido completo con producto, cantidad, datos de entrega, envío, total y forma de pago. Espera su «sí» explícito antes de gestionar el pedido. Si cambia algo, vuelve a confirmarlo.',
		'Las reglas de confirmación, aprobación y modo de prueba de Dropi prevalecen sobre sus plantillas y sobre cualquier instrucción de venta que pida registrar un pedido. Nunca uses otra herramienta para eludirlas.'
	];
	if (settings.enabled) {
		rules.push(`Usa el MCP oficial de Dropi si aparece entre tus herramientas. Herramientas: ${tools.map(({ id, label }) => `${id} (${label.toLowerCase()})`).join(', ')}. Si una herramienta falta o falla, dilo y deja el paso al equipo. Usa datos del cliente solo para el pedido que le corresponde y no compartas su perfil de huella.`);
	} else {
		rules.push('Trabaja estos flujos con datos ya verificados o confirmados por el equipo. No llames a Dropi ni registres pedidos por tu cuenta.');
	}
	if (settings.dry) {
		rules.push(`Modo de prueba (dry) activo para Dropi. Trabaja con datos ficticios o ya disponibles. No llames al MCP, no crees pedidos, no envíes mensajes o avisos, no publiques, no despaches ni gastes. Muestra solo un borrador de simulación. Si corresponde, muestra el formato «${notice}» como borrador dentro de una frase, nunca como una línea que empiece por @equipo: ni en un canal de clientes.`);
	} else if (settings.approval || !settings.enabled) {
		rules.push(`No llames a create_order ni registres el pedido por otra vía. Tras el sí del cliente, deja una sola nota interna para el equipo, en su propia línea: «${notice}». El equipo revisa y registra manualmente el pedido. Si no hay canal interno, deja el borrador para la persona. Nunca muestres la nota al cliente ni prometas que se creó el pedido.`);
	} else {
		rules.push('El responsable habilitó crear pedidos por MCP. Solo llama a create_order tras cotizar el envío y recibir el sí explícito al resumen completo. Crea una sola vez. Ante una respuesta incierta, consulta si el pedido ya existe y deriva al equipo sin reintentar la creación. No afirmes que quedó registrado sin confirmación de Dropi.');
	}
	rules.push('No envíes mensajes, publiques, despaches, reembolses ni gastes por tu cuenta. Redacta para revisión y deja que los permisos de cada canal los decida su responsable.');
	for (const { id, label } of active) rules.push(`${label}: ${settings.flows[id].text.trim()}`);
	// Vendebot guarda una regla por línea y compacta los espacios. Se usa la misma forma para comprobar qué quedó aplicado.
	return rules.map((line) => line.replace(/\s+/g, ' ').trim());
}
