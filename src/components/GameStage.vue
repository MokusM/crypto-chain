<template>
	<div ref="host" class="stage" />
	<div v-if="status !== 'ready'" class="loader">
		<p v-if="status === 'loading'" class="loader__text" role="status">
			<span class="loader__ring" aria-hidden="true" />
			Loading the demo slot…
		</p>
		<section v-else class="loader__error" role="alert">
			<h2 class="loader__title">The game didn’t load</h2>
			<p class="loader__text">Check your connection and reload the page.</p>
			<button class="loader__button" type="button" @click="reload">Reload</button>
		</section>
	</div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import { createGame, type Game } from '../game/createGame';
import type { StageLayout } from '../game/createLayout';
import type { RoundState } from '../game/round';

const props = defineProps<{ turbo: boolean }>();

const emit = defineEmits<{
	layout: [layout: StageLayout];
	round: [state: RoundState];
}>();

const host = useTemplateRef<HTMLDivElement>('host');
const status = ref<'loading' | 'ready' | 'failed'>('loading');
let game: Game | undefined;
let unmounted = false;

const reload = () => location.reload();

onMounted(async () => {
	if (!host.value) return;
	try {
		const created = await createGame(host.value, {
			onLayout: (layout) => emit('layout', layout),
			onRound: (state) => emit('round', state),
		});
		if (unmounted) return created.destroy();
		game = created;
		game.setTurbo(props.turbo);
		status.value = 'ready';
		emit('round', created.round());
	} catch (error) {
		console.error(error);
		status.value = 'failed';
	}
});

watch(
	() => props.turbo,
	(turbo) => game?.setTurbo(turbo),
);

onBeforeUnmount(() => {
	unmounted = true;
	game?.destroy();
});

defineExpose({
	spin: (bet: number) => game?.spin(bet),
	buyFreeSpins: (bet: number) => game?.buyFreeSpins(bet),
	openBuy: () => game?.openBuy(),
	cancelBuy: () => game?.cancelBuy(),
});
</script>

<style scoped lang="scss">
$orange: #ff9500;
$green: #4cd964;

.stage {
	position: fixed;
	inset: 0;
	touch-action: none;
}

.loader {
	position: fixed;
	inset: 0;
	z-index: 20;
	display: grid;
	place-items: center;
	padding: 16px;
	background: #0b0620;
	font-family: 'Oswald Variable', sans-serif;
	color: #fff;
	text-align: center;

	&__text {
		display: grid;
		gap: 16px;
		justify-items: center;
		margin: 0;
		font-size: 18px;
		line-height: 1.4;
		color: rgb(255 255 255 / 80%);
	}

	&__ring {
		width: 40px;
		height: 40px;
		box-sizing: border-box;
		border: 3px solid rgb(255 255 255 / 20%);
		border-top-color: $orange;
		border-radius: 50%;
		animation: turn 0.9s linear infinite;
	}

	&__error {
		width: min(100%, 440px);
	}

	&__title {
		margin: 0 0 12px;
		font-size: 28px;
		font-weight: 700;
		letter-spacing: 1px;
		color: $orange;
		text-transform: uppercase;
	}

	&__button {
		min-width: 160px;
		height: 48px;
		margin-top: 24px;
		border: 0;
		border-radius: 24px;
		background: $green;
		font: inherit;
		font-size: 18px;
		font-weight: 700;
		color: #fff;
		text-transform: uppercase;
		cursor: pointer;

		&:focus-visible {
			outline: 2px solid $orange;
			outline-offset: 3px;
		}
	}
}

@media (prefers-reduced-motion: reduce) {
	.loader__ring {
		animation-duration: 3s;
	}
}

@keyframes turn {
	to {
		transform: rotate(360deg);
	}
}
</style>
