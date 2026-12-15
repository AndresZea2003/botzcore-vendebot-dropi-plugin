import { browsing } from '../../botzcore-vendebot-navegador-plugin/src/browsing.svelte.ts';

export const dropiPage = 'https://app.dropi.co';

// La entrada de Dropi queda aquí para no acoplar el visor al sitio. El inicio de sesión y sus redirecciones los maneja la persona en la página.
export const openDropi = () => browsing.go(dropiPage);
