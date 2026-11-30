<template>
	<div :id="id" class="autoplay" role="group" aria-label="Autoplay spins">
		<button
			v-for="count in AUTOPLAY_COUNTS"
			:key="count"
			class="autoplay__option"
			type="button"
			:aria-label="`Autoplay ${count} spins`"
			@click="emit('pick', count)"
		>
			{{ count }}
		</button>
	</div>
</template>

<script setup lang="ts">
import { AUTOPLAY_COUNTS } from '../constants/hud';

defineProps<{ id: string }>();
const emit = defineEmits<{ pick: [count: number] }>();
</script>

<style scoped lang="scss">
$orange: #ff9500;

.autoplay {
	position: absolute;
	display: flex;
	flex-direction: column;
	gap: var(--autoplay-gap, 8px);
	padding: var(--autoplay-padding, 8px);
	border-radius: 999px;
	background: rgb(0 0 0 / 72%);
	box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / 18%);

	&__option {
		position: static;
		display: grid;
		place-items: center;
		width: var(--autoplay-size, 48px);
		height: var(--autoplay-size, 48px);
		padding: 0;
		border: 0;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1.5px #969696;
		background: rgb(0 0 0 / 35%);
		font-family: 'Oswald Variable', sans-serif;
		font-size: var(--autoplay-font, 17px);
		font-weight: 700;
		color: #fff;
		cursor: pointer;

		&:hover {
			color: $orange;
			box-shadow: inset 0 0 0 1.5px $orange;
		}

		&:focus-visible {
			outline: 2px solid $orange;
			outline-offset: 3px;
		}
	}
}
</style>
