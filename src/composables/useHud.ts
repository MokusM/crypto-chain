import { computed, ref, watch } from 'vue';
import { onKeyStroke, useEventListener } from '@vueuse/core';
import type { HudEmit, HudProps } from '../components/hud';

export function useHud<Panel extends string>(props: HudProps, emit: HudEmit) {
	const panel = ref<Panel | 'auto' | null>(null);

	const close = () => {
		panel.value = null;
	};

	const toggle = (name: Panel | 'auto') => {
		panel.value = panel.value === name ? null : name;
	};

	watch(
		() => props.spinning,
		(spinning) => {
			if (spinning) close();
		},
	);

	onKeyStroke('Escape', close);

	useEventListener(document, 'pointerdown', (event) => {
		if (!panel.value || !(event.target instanceof Element)) return;
		if (!event.target.closest('[data-hud-panel], [aria-controls]')) close();
	});

	const statusText = computed(() => (props.freeSpinsLeft === null ? '' : `Free spins left: ${props.freeSpinsLeft}`));

	return {
		panel,
		toggle,
		statusText,
		spin: () => {
			close();
			emit('spin');
		},
		choose: (action: 'home' | 'info') => {
			close();
			if (action === 'home') emit('home');
			else emit('info');
		},
		toggleAutoplay: () => {
			if (props.autoplayLeft > 0) emit('stop-autoplay');
			else toggle('auto');
		},
		pickAutoplay: (count: number) => {
			close();
			emit('autoplay', count);
		},
	};
}
