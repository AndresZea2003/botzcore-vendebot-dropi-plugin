declare module '#navegador-view' {
	import type { Component } from 'svelte';
	const Page: Component<{ bare?: boolean; compact?: boolean }>;
	export default Page;
}
