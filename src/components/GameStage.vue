<template>
	<div ref="host" class="stage" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue';
import { createGame, type SpinOptions, type StageLayout } from '../game/createGame';

const emit = defineEmits<{
	layout: [layout: StageLayout];
	buy: [];
	'free-spins': [left: number | null];
	modal: [open: boolean];
}>();

const host = useTemplateRef<HTMLDivElement>('host');
let game: Awaited<ReturnType<typeof createGame>> | undefined;
let unmounted = false;

onMounted(async () => {
	if (!host.value) return;
	const created = await createGame(host.value, {
		onLayout: (layout) => emit('layout', layout),
		onBuy: () => emit('buy'),
		onFreeSpins: (left) => emit('free-spins', left),
		onModal: (open) => emit('modal', open),
	});
	if (unmounted) created.destroy();
	else game = created;
});

onBeforeUnmount(() => {
	unmounted = true;
	game?.destroy();
});

defineExpose({
	spin: (options: SpinOptions) => game?.spin(options),
	buyFreeSpins: (options: SpinOptions) => game?.buyFreeSpins(options),
});
</script>

<style scoped lang="scss">
.stage {
	position: fixed;
	inset: 0;
	touch-action: none;
}
</style>
