import { onKeyStroke, useEventListener } from '@vueuse/core';

export function useSpinKeys(spin: () => void) {
	useEventListener(document, 'click', (event) => {
		if (event.detail === 0 || !(event.target instanceof Element)) return;
		const button = event.target.closest<HTMLButtonElement>('[data-hud] button');
		button?.blur();
	});

	onKeyStroke([' ', 'Enter'], (event) => {
		if (event.target instanceof HTMLButtonElement || event.repeat) return;
		event.preventDefault();
		spin();
	});
}
