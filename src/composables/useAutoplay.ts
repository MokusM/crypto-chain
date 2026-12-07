import { ref } from 'vue';

export function useAutoplay(spin: () => Promise<void> | undefined) {
	const left = ref(0);

	const start = async (count: number) => {
		if (left.value > 0) return;
		left.value = count;
		while (left.value > 0) {
			left.value--;
			const round = spin();
			if (!round) break;
			await round;
		}
		left.value = 0;
	};

	const stop = () => {
		left.value = 0;
	};

	return { left, start, stop };
}
