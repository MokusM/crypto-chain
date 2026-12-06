<template>
	<div class="hud" data-hud :class="{ 'hud--dimmed': dimmed }" :style="style">
		<div class="hud__menu">
			<button
				class="hud__small"
				type="button"
				aria-label="Restart the game"
				:disabled="spinning"
				@click="emit('home')"
			>
				<HudIcon name="home" />
			</button>
			<button
				class="hud__small"
				type="button"
				:aria-label="muted ? 'Sound on' : 'Sound off'"
				@click="emit('toggle-sound')"
			>
				<HudIcon :name="muted ? 'mute' : 'sound'" />
			</button>
			<button class="hud__small" type="button" aria-label="Paytable" @click="emit('info')">
				<HudIcon name="info" />
			</button>
		</div>

		<div class="hud__center">
			<button
				class="hud__bet-button hud__bet-button--down"
				type="button"
				aria-label="Lower bet"
				:disabled="!canLower"
				@click="emit('bet-down')"
			>
				<HudIcon name="minus" />
			</button>
			<p class="hud__bet" aria-live="polite">{{ format(bet) }}</p>
			<button
				class="hud__bet-button hud__bet-button--up"
				type="button"
				aria-label="Raise bet"
				:disabled="!canRaise"
				@click="emit('bet-up')"
			>
				<HudIcon name="plus" />
			</button>
			<button
				class="hud__spin"
				:class="{ 'hud__spin--busy': spinning }"
				type="button"
				aria-label="Spin"
				:disabled="spinning || !canSpin"
				@click="emit('spin')"
			>
				<HudIcon name="spin" />
			</button>
			<button
				class="hud__round hud__round--turbo"
				type="button"
				aria-label="Turbo"
				:aria-pressed="turbo"
				@click="emit('toggle-turbo')"
			>
				<HudIcon name="turbo" />
			</button>
			<AutoplayMenu v-if="choosing" id="hud-autoplay" class="hud__autoplay" @pick="pick" />
			<button
				class="hud__round hud__round--auto"
				:class="{ 'hud__round--running': autoplayLeft > 0 }"
				type="button"
				:aria-label="autoplayLeft > 0 ? `Stop autoplay, ${autoplayLeft} spins left` : 'Autoplay'"
				aria-controls="hud-autoplay"
				:aria-expanded="choosing"
				:disabled="autoplayLeft === 0 && (spinning || !canSpin)"
				@click="toggleAutoplay"
			>
				<span v-if="autoplayLeft > 0" class="hud__count">{{ autoplayLeft }}</span>
				<HudIcon v-else name="auto" />
			</button>
		</div>

		<p class="hud__status" aria-live="polite">
			{{ freeSpinsLeft === null ? '' : `Free spins left: ${freeSpinsLeft}` }}
		</p>

		<p class="hud__balance">
			Balance: <strong>{{ format(balance) }}</strong>
		</p>
	</div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { StageLayout } from '../game/createGame';
import { CURRENCY } from '../constants/hud';
import AutoplayMenu from './AutoplayMenu.vue';
import HudIcon from './HudIcon.vue';

const props = defineProps<{
	layout: StageLayout;
	bet: number;
	balance: number;
	canLower: boolean;
	canRaise: boolean;
	spinning: boolean;
	canSpin: boolean;
	turbo: boolean;
	muted: boolean;
	autoplayLeft: number;
	freeSpinsLeft: number | null;
	dimmed: boolean;
}>();

const emit = defineEmits<{
	spin: [];
	'bet-down': [];
	'bet-up': [];
	'toggle-turbo': [];
	'toggle-sound': [];
	home: [];
	info: [];
	autoplay: [count: number];
	'stop-autoplay': [];
}>();

const choosing = ref(false);

const toggleAutoplay = () => {
	if (props.autoplayLeft > 0) emit('stop-autoplay');
	else choosing.value = !choosing.value;
};

const pick = (count: number) => {
	choosing.value = false;
	emit('autoplay', count);
};

const numbers = new Intl.NumberFormat('en-US');
const format = (value: number) => `${numbers.format(value)} ${CURRENCY}`;

const style = computed(() => ({
	left: `${props.layout.hudLeft}px`,
	top: `${props.layout.hudTop}px`,
	width: `${props.layout.hudWidth}px`,
	transform: `scale(${props.layout.scale})`,
}));
</script>

<style scoped lang="scss">
$orange: #ff9500;
$green: #4cd964;
$grey: #d9d9d9;

.hud {
	position: fixed;
	left: 0;
	height: 160px;
	transform-origin: 0 0;
	background: linear-gradient(rgb(0 0 0 / 0%), rgb(0 0 0 / 72%) 62%, rgb(0 0 0 / 81%));
	font-family: 'Oswald Variable', sans-serif;
	color: $orange;
	text-transform: uppercase;
	user-select: none;
	transition: filter 0.3s;

	&--dimmed {
		filter: brightness(0.2);
		pointer-events: none;
	}

	:where(button) {
		display: grid;
		place-items: center;
		padding: 0;
		border: 0;
		color: #fff;
		cursor: pointer;
		transition:
			transform 0.15s,
			filter 0.15s;

		&:hover:not(:disabled) {
			filter: brightness(1.15);
		}

		&:active:not(:disabled) {
			transform: scale(0.94);
		}

		&:disabled {
			cursor: default;
			opacity: 0.45;
		}

		&:focus-visible {
			outline: 2px solid $orange;
			outline-offset: 3px;
		}
	}

	&__menu {
		position: absolute;
		top: 64px;
		left: 56px;
		display: flex;
		gap: 16px;
	}

	&__small {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1px rgb(255 255 255 / 55%);
		background: rgb(0 0 0 / 30%);

		:deep(.icon) {
			width: 16px;
			height: 16px;
		}
	}

	&__center {
		position: absolute;
		top: 0;
		left: 50%;
		height: 100%;
	}

	&__bet-button {
		position: absolute;
		top: 56px;
		width: 48px;
		height: 48px;
		border-radius: 50%;

		:deep(.icon) {
			width: 26px;
			height: 26px;
		}

		&--down {
			left: -432px;
			background: $grey;
			color: #000;
		}

		&--up {
			left: -192px;
			background: $green;
		}
	}

	&__bet {
		position: absolute;
		top: 56px;
		left: -368px;
		display: grid;
		place-items: center;
		width: 160px;
		height: 48px;
		margin: 0;
		box-sizing: border-box;
		border: 1.5px solid #bebebe;
		border-radius: 24px;
		background: rgb(0 0 0 / 35%);
		font-size: 18.7px;
		font-weight: 700;
		line-height: 1;
	}

	&__spin {
		position: absolute;
		top: 17px;
		left: -63px;
		width: 126px;
		height: 126px;
		border-radius: 50%;
		box-shadow:
			inset 0 0 0 2.5px #b4b4b4,
			inset 0 1.5px 0 2.5px #dadada;
		background: linear-gradient(rgb(0 0 0 / 35%), rgb(0 0 0 / 75%));

		:deep(.icon) {
			width: 126px;
			height: 126px;
		}

		&--busy:disabled {
			opacity: 1;

			:deep(.icon) {
				animation: spin 0.8s linear infinite;

				@media (prefers-reduced-motion: reduce) {
					animation: none;
				}
			}
		}
	}

	&__round {
		position: absolute;
		top: 50px;
		width: 60px;
		height: 60px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1.5px #969696;
		background: linear-gradient(rgb(0 0 0 / 25%), rgb(0 0 0 / 55%));

		:deep(.icon) {
			width: 34px;
			height: 34px;
		}

		&[aria-pressed='true'] {
			color: $orange;
			box-shadow: inset 0 0 0 1.5px $orange;
		}

		&--turbo {
			left: 216px;
		}

		&--auto {
			left: 300px;
		}

		&--running {
			color: $orange;
			box-shadow: inset 0 0 0 1.5px $orange;
		}
	}

	&__count {
		font-size: 20px;
		font-weight: 700;
		line-height: 1;
	}

	&__autoplay {
		bottom: calc(100% - 40px);
		left: 298px;
	}

	&__status {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	&__balance {
		position: absolute;
		top: 69px;
		right: 56px;
		margin: 0;
		font-size: 22px;
		font-weight: 400;
		line-height: 1;
		white-space: nowrap;

		strong {
			font-weight: 700;
		}
	}
}

@keyframes spin {
	to {
		transform: rotate(360deg);
	}
}
</style>
