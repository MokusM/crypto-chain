import { onBeforeUnmount, onMounted, type Ref } from 'vue';
import { useEventListener } from '@vueuse/core';

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function useFocusTrap(container: Readonly<Ref<HTMLElement | null>>) {
	let previous: Element | null = null;

	onMounted(() => {
		previous = document.activeElement;
	});

	onBeforeUnmount(() => {
		if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
	});

	useEventListener(document, 'keydown', (event) => {
		const root = container.value;
		if (event.key !== 'Tab' || !root) return;
		const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)];
		const first = items[0];
		const last = items.at(-1);
		const active = document.activeElement;
		if (!first || !last) {
			event.preventDefault();
			root.focus();
		} else if (event.shiftKey && (active === first || !root.contains(active))) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && (active === last || !root.contains(active))) {
			event.preventDefault();
			first.focus();
		}
	});
}
