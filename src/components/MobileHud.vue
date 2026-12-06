<template>
	<div
		class="mobile-hud"
		data-hud
		:class="{ 'mobile-hud--dimmed': dimmed, 'mobile-hud--side': layout.side }"
		:style="style"
	>
		<div class="mobile-hud__center">
			<div v-if="panel === 'menu'" id="mobile-hud-menu" class="mobile-hud__popover mobile-hud__popover--menu">
				<button
					class="mobile-hud__small"
					type="button"
					aria-label="Restart the game"
					:disabled="spinning"
					@click="choose('home')"
				>
					<HudIcon name="home" />
				</button>
				<button
					class="mobile-hud__small"
					type="button"
					:aria-label="muted ? 'Sound on' : 'Sound off'"
					@click="emit('toggle-sound')"
				>
					<HudIcon :name="muted ? 'mute' : 'sound'" />
				</button>
				<button class="mobile-hud__small" type="button" aria-label="Paytable" @click="choose('info')">
					<HudIcon name="info" />
				</button>
			</div>

			<div v-if="panel === 'bet'" id="mobile-hud-bet" class="mobile-hud__popover mobile-hud__popover--bet">
				<button
					class="mobile-hud__step mobile-hud__step--down"
					type="button"
					aria-label="Lower bet"
					:disabled="!canLower"
					@click="emit('bet-down')"
				>
					<HudIcon name="minus" />
				</button>
				<p class="mobile-hud__pill" aria-live="polite">{{ format(bet) }}</p>
				<button
					class="mobile-hud__step mobile-hud__step--up"
					type="button"
					aria-label="Raise bet"
					:disabled="!canRaise"
					@click="emit('bet-up')"
				>
					<HudIcon name="plus" />
				</button>
			</div>

			<button
				class="mobile-hud__round mobile-hud__round--menu"
				type="button"
				aria-label="Menu"
				aria-controls="mobile-hud-menu"
				:aria-expanded="panel === 'menu'"
				@click="toggle('menu')"
			>
				<HudIcon name="menu" />
			</button>
			<button
				class="mobile-hud__round mobile-hud__round--bet"
				type="button"
				aria-label="Bet"
				aria-controls="mobile-hud-bet"
				:aria-expanded="panel === 'bet'"
				:disabled="spinning"
				@click="toggle('bet')"
			>
				<HudIcon name="coins" />
			</button>
			<button
				class="mobile-hud__spin"
				:class="{ 'mobile-hud__spin--busy': spinning }"
				type="button"
				aria-label="Spin"
				:disabled="spinning || !canSpin"
				@click="spin"
			>
				<HudIcon name="spin" />
			</button>
			<button
				class="mobile-hud__round mobile-hud__round--turbo"
				type="button"
				aria-label="Turbo"
				:aria-pressed="turbo"
				@click="emit('toggle-turbo')"
			>
				<HudIcon name="turbo" />
			</button>
			<AutoplayMenu v-if="panel === 'auto'" id="mobile-hud-autoplay" class="mobile-hud__autoplay" @pick="pick" />
			<button
				class="mobile-hud__round mobile-hud__round--auto"
				:class="{ 'mobile-hud__round--running': autoplayLeft > 0 }"
				type="button"
				:aria-label="autoplayLeft > 0 ? `Stop autoplay, ${autoplayLeft} spins left` : 'Autoplay'"
				aria-controls="mobile-hud-autoplay"
				:aria-expanded="panel === 'auto'"
				:disabled="autoplayLeft === 0 && (spinning || !canSpin)"
				@click="toggleAutoplay"
			>
				<span v-if="autoplayLeft > 0" class="mobile-hud__count">{{ autoplayLeft }}</span>
				<HudIcon v-else name="auto" />
			</button>

			<p class="mobile-hud__text mobile-hud__text--bet">
				Bet: <strong>{{ format(bet) }}</strong>
			</p>
			<p class="mobile-hud__text mobile-hud__text--balance">
				Balance: <strong>{{ format(balance) }}</strong>
			</p>
		</div>

		<p class="mobile-hud__status" aria-live="polite">
			{{ freeSpinsLeft === null ? '' : `Free spins left: ${freeSpinsLeft}` }}
		</p>
	</div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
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

type Panel = 'menu' | 'bet' | 'auto';

const panel = ref<Panel | null>(null);

const numbers = new Intl.NumberFormat('en-US');
const format = (value: number) => `${numbers.format(value)} ${CURRENCY}`;

const toggle = (name: Panel) => {
	panel.value = panel.value === name ? null : name;
};

const choose = (action: 'home' | 'info') => {
	panel.value = null;
	if (action === 'home') emit('home');
	else emit('info');
};

const toggleAutoplay = () => {
	if (props.autoplayLeft > 0) emit('stop-autoplay');
	else toggle('auto');
};

const pick = (count: number) => {
	panel.value = null;
	emit('autoplay', count);
};

const spin = () => {
	panel.value = null;
	emit('spin');
};

watch(
	() => props.spinning,
	(spinning) => {
		if (spinning) panel.value = null;
	},
);

const style = computed(() => {
	const { side } = props.layout;
	if (side) {
		return {
			left: '0px',
			top: '0px',
			width: `${side.width}px`,
			height: `${side.height}px`,
			transform: `scale(${side.scale})`,
			'--side-left': `${side.left}px`,
			'--side-column': `${side.column}px`,
		};
	}
	return {
		left: `${props.layout.hudLeft}px`,
		top: `${props.layout.hudTop}px`,
		width: `${props.layout.hudWidth}px`,
		transform: `scale(${props.layout.scale})`,
	};
});
</script>

<style scoped lang="scss">
$orange: #ff9500;
$green: #4cd964;
$grey: #d9d9d9;

.mobile-hud {
	position: fixed;
	left: 0;
	height: 304px;
	transform-origin: 0 0;
	background: linear-gradient(rgb(0 0 0 / 0%), rgb(0 0 0 / 49%) 33%, rgb(0 0 0 / 84%) 66%, rgb(0 0 0 / 92%));
	font-family: 'Oswald Variable', sans-serif;
	color: $orange;
	text-transform: uppercase;
	user-select: none;
	-webkit-tap-highlight-color: transparent;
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
		border-radius: 50%;
		color: #fff;
		cursor: pointer;
		transition:
			transform 0.15s,
			filter 0.15s;

		&:active:not(:disabled) {
			transform: scale(0.94);
		}

		&:disabled {
			cursor: default;
			opacity: 0.45;
		}

		&:focus-visible {
			outline: 3px solid $orange;
			outline-offset: 4px;
		}
	}

	&__center {
		position: absolute;
		top: 0;
		left: 50%;
		height: 100%;
	}

	&__round,
	&__spin {
		position: absolute;
	}

	&__round {
		top: 71px;
		width: 80px;
		height: 80px;
		box-shadow: inset 0 0 0 1.5px #969696;
		background: linear-gradient(rgb(0 0 0 / 35%), rgb(0 0 0 / 65%));

		:deep(.icon) {
			width: 46px;
			height: 46px;
		}

		&[aria-pressed='true'],
		&[aria-expanded='true'] {
			color: $orange;
			box-shadow: inset 0 0 0 1.5px $orange;
		}

		&--menu {
			left: -348.5px;
		}

		&--bet {
			left: -228.5px;
		}

		&--turbo {
			left: 147.5px;
		}

		&--auto {
			left: 267.5px;
		}

		&--running {
			color: $orange;
			box-shadow: inset 0 0 0 1.5px $orange;
		}
	}

	&__count {
		font-size: 30px;
		font-weight: 700;
		line-height: 1;
	}

	&__autoplay {
		--autoplay-size: 64px;
		--autoplay-font: 24px;
		--autoplay-gap: 12px;
		--autoplay-padding: 12px;

		bottom: calc(100% - 59px);
		left: 263.5px;
	}

	&__spin {
		top: 13px;
		left: -98px;
		width: 196px;
		height: 196px;
		box-shadow:
			inset 0 0 0 3.5px #b4b4b4,
			inset 0 2px 0 3.5px #dadada;
		background: linear-gradient(rgb(0 0 0 / 35%), rgb(0 0 0 / 75%));

		:deep(.icon) {
			width: 196px;
			height: 196px;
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

	&__popover {
		position: absolute;
		display: flex;
		gap: 12px;
		padding: 12px;
		border-radius: 44px;
		background: rgb(0 0 0 / 72%);
		box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / 18%);

		&--menu {
			bottom: calc(100% - 59px);
			left: -352.5px;
			flex-direction: column;
		}

		&--bet {
			bottom: calc(100% + 4px);
			left: -340px;
			align-items: center;
		}
	}

	&__small {
		width: 64px;
		height: 64px;
		box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / 55%);
		background: rgb(0 0 0 / 30%);

		:deep(.icon) {
			width: 34px;
			height: 34px;
		}
	}

	&__step {
		width: 64px;
		height: 64px;

		:deep(.icon) {
			width: 34px;
			height: 34px;
		}

		&--down {
			background: $grey;
			color: #000;
		}

		&--up {
			background: $green;
		}
	}

	&__pill {
		display: grid;
		place-items: center;
		min-width: 200px;
		height: 64px;
		margin: 0;
		padding: 0 16px;
		box-sizing: border-box;
		border: 1.5px solid #bebebe;
		border-radius: 32px;
		font-size: 26px;
		font-weight: 700;
		line-height: 1;
		white-space: nowrap;
	}

	&__text {
		position: absolute;
		top: 251px;
		margin: 0;
		font-size: 32px;
		font-weight: 400;
		line-height: 1;
		white-space: nowrap;

		strong {
			font-weight: 700;
		}

		&--bet {
			left: -276px;
		}

		&--balance {
			right: -326px;
		}
	}

	&__status {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	&--side {
		background: linear-gradient(rgb(0 0 0 / 0%) calc(100% - 96px), rgb(0 0 0 / 80%));
		pointer-events: none;

		button,
		.mobile-hud__popover,
		.mobile-hud__autoplay {
			pointer-events: auto;
		}

		.mobile-hud__center {
			left: 0;
			width: 100%;
		}

		.mobile-hud__round {
			left: calc(var(--side-column) - 40px);

			&--menu {
				top: 24px;
				left: calc(var(--side-left) + 24px);
			}

			&--bet {
				top: 24px;
				left: calc(var(--side-left) + 124px);
			}

			&--turbo {
				top: calc(50% - 222px);
			}

			&--auto {
				top: calc(50% + 142px);
			}
		}

		.mobile-hud__spin {
			top: calc(50% - 98px);
			left: calc(var(--side-column) - 98px);
		}

		.mobile-hud__popover {
			top: 116px;
			bottom: auto;
			left: calc(var(--side-left) + 20px);
		}

		.mobile-hud__autoplay {
			top: calc(50% - 114px);
			bottom: auto;
			left: auto;
			right: calc(100% - var(--side-column) + 114px);
		}

		.mobile-hud__text {
			top: auto;
			bottom: 20px;
			font-size: 26px;

			&--bet {
				right: calc(50% + 24px);
				left: auto;
			}

			&--balance {
				right: auto;
				left: calc(50% + 24px);
			}
		}
	}
}

@keyframes spin {
	to {
		transform: rotate(360deg);
	}
}
</style>
