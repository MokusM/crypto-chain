<template>
	<div class="buy" @click.self="emit('cancel')">
		<section
			ref="dialog"
			class="buy__scene"
			role="dialog"
			aria-modal="true"
			aria-labelledby="buy-title"
			tabindex="-1"
			:style="scene"
		>
			<div class="buy__content" :style="content">
				<div class="buy__group" :style="group('panel')">
					<img class="buy__piece" :src="src(BUY_MODAL.shine)" :style="box(BUY_MODAL.shine)" alt="" />
					<img class="buy__piece" :src="src(BUY_MODAL.plate)" :style="box(BUY_MODAL.plate)" alt="" />
					<p class="buy__spins" :style="at(BUY_MODAL.spins)">{{ spins }}</p>
					<h2 id="buy-title" class="buy__title">
						<img
							:src="src(BUY_MODAL.title)"
							:style="box(BUY_MODAL.title)"
							:alt="`Buy ${spins} free spins`"
						/>
					</h2>
					<img class="buy__piece" :src="src(BUY_MODAL.field)" :style="box(BUY_MODAL.field)" alt="" />
					<p class="buy__price" :style="at(BUY_MODAL.price)">{{ money(price) }}</p>
				</div>
				<div class="buy__group" :style="group('actions')">
					<button
						ref="confirm"
						class="buy__button"
						type="button"
						:style="box(BUY_MODAL.confirm.button)"
						:disabled="!affordable"
						:aria-label="`Buy for ${money(price)}`"
						@click="emit('confirm')"
					>
						<img :src="src(BUY_MODAL.confirm.image)" :style="box(BUY_MODAL.confirm.image)" alt="" />
						<svg :style="box(BUY_MODAL.confirm.icon)" viewBox="0 0 56 52" aria-hidden="true">
							<path class="buy__icon-outline buy__icon-outline--confirm" d="M7 27 22 42 49 9" />
							<path class="buy__icon" d="M7 27 22 42 49 9" />
						</svg>
					</button>
					<button
						ref="cancel"
						class="buy__button"
						type="button"
						:style="box(BUY_MODAL.cancel.button)"
						aria-label="Cancel"
						@click="emit('cancel')"
					>
						<img :src="src(BUY_MODAL.cancel.image)" :style="box(BUY_MODAL.cancel.image)" alt="" />
						<svg :style="box(BUY_MODAL.cancel.icon)" viewBox="0 0 61 58" aria-hidden="true">
							<path class="buy__icon-outline buy__icon-outline--cancel" d="M11 10 50 48M50 10 11 48" />
							<path class="buy__icon" d="M11 10 50 48M50 10 11 48" />
						</svg>
					</button>
					<p v-if="!affordable" class="buy__note" :style="at(BUY_MODAL.note)">
						Not enough balance. Lower the bet to buy.
					</p>
				</div>
			</div>
		</section>
	</div>
</template>

<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue';
import { onKeyStroke } from '@vueuse/core';
import { BUY_MODAL, DESKTOP_MODAL_FRAME, MOBILE_MODAL_FRAME } from '../constants/modals';
import type { StageLayout } from '../game/createLayout';
import { useFocusTrap } from '../composables/useFocusTrap';
import { money } from '../utils/format';

interface Box {
	x: number;
	y: number;
	width: number;
	height: number;
	rotation?: number;
}

const props = defineProps<{ spins: number; price: number; balance: number; layout: StageLayout }>();
const emit = defineEmits<{ confirm: []; cancel: [] }>();

const dialog = useTemplateRef<HTMLElement>('dialog');
const confirm = useTemplateRef<HTMLButtonElement>('confirm');
const cancel = useTemplateRef<HTMLButtonElement>('cancel');
const affordable = computed(() => props.balance >= props.price);

const mobile = computed(() => props.layout.mode === 'mobile');
const frame = computed(() => (mobile.value ? MOBILE_MODAL_FRAME : DESKTOP_MODAL_FRAME));

const scene = computed(() => ({
	left: `${props.layout.modal.left}px`,
	top: `${props.layout.modal.top}px`,
	width: `${frame.value.width}px`,
	height: `${frame.value.height}px`,
	transform: `scale(${props.layout.modal.scale})`,
}));

const content = computed(() => ({ transformOrigin: `${frame.value.width / 2}px ${frame.value.height / 2}px` }));

const group = (name: 'panel' | 'actions') => {
	if (!mobile.value) return undefined;
	const { x, y, scale } = BUY_MODAL.mobile[name];
	return { transform: `translate(${x}px, ${y}px) scale(${scale})` };
};

const src = (piece: { src: string }) => `${import.meta.env.BASE_URL}${piece.src}`;
const box = ({ x, y, width, height, rotation }: Box) => ({
	left: `${x}px`,
	top: `${y}px`,
	width: `${width}px`,
	height: `${height}px`,
	transform: rotation ? `rotate(${rotation}deg)` : undefined,
});
const at = ({ x, y }: { x: number; y: number }) => ({ left: `${x}px`, top: `${y}px` });

useFocusTrap(dialog);
onKeyStroke('Escape', () => emit('cancel'));
onMounted(() => (affordable.value ? confirm : cancel).value?.focus());
</script>

<style scoped lang="scss">
$orange: #ff9500;

@keyframes buy-fade {
	from {
		opacity: 0;
	}
}

@keyframes buy-pop {
	from {
		transform: scale(0.85);
	}
}

.buy {
	position: fixed;
	inset: 0;
	z-index: 10;
	overflow: hidden;
	background: rgb(11 12 11 / 80%);
	animation: buy-fade 0.3s;
	user-select: none;

	&__scene {
		position: absolute;
		transform-origin: 0 0;
		pointer-events: none;
	}

	&__content,
	&__group {
		position: absolute;
		inset: 0;
	}

	&__group {
		transform-origin: 0 0;
	}

	&__content {
		animation: buy-pop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	&__piece,
	&__title img,
	&__button img,
	&__button svg {
		position: absolute;
		max-width: none;
	}

	&__title {
		margin: 0;
	}

	&__spins,
	&__price,
	&__note {
		position: absolute;
		margin: 0;
		transform: translate(-50%, -50%);
		white-space: nowrap;
		paint-order: stroke fill;
	}

	&__spins {
		font-family: 'DSEG7 Classic', monospace;
		font-size: 68px;
		font-weight: 700;
		color: #a6ffae;
		-webkit-text-stroke: 2px #0a4320;
		text-shadow: 0 0 10px #b5ffbc;
	}

	&__price {
		font-family: 'Fredoka Variable', sans-serif;
		font-size: 52px;
		font-weight: 700;
		letter-spacing: -0.5px;
		color: #fff;
		-webkit-text-stroke: 4px #43b900;
		text-shadow: 0 3px 27px rgb(0 255 21 / 75%);
	}

	&__note {
		font-family: 'Oswald Variable', sans-serif;
		font-size: 26px;
		font-weight: 500;
		letter-spacing: 1px;
		color: #fff;
		text-transform: uppercase;
		text-shadow: 0 2px 6px rgb(0 0 0 / 80%);
	}

	&__button {
		position: absolute;
		padding: 0;
		border: 0;
		border-radius: 64px;
		background: none;
		cursor: pointer;
		pointer-events: auto;
		transition:
			filter 0.15s,
			transform 0.15s;

		&:hover:not(:disabled) {
			filter: brightness(1.12);
		}

		&:active:not(:disabled) {
			transform: scale(0.96);
		}

		&:disabled {
			cursor: default;
			filter: grayscale(1) brightness(0.6);
		}

		&:focus-visible {
			outline: 4px solid $orange;
			outline-offset: 6px;
		}

		svg {
			overflow: visible;
			fill: none;
			stroke-linecap: round;
			stroke-linejoin: round;
		}
	}

	&__icon {
		stroke: #fff;
		stroke-width: 10px;
	}

	&__icon-outline {
		stroke-width: 20px;

		&--confirm {
			stroke: #070e02;
		}

		&--cancel {
			stroke: #380e02;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		&,
		&__content {
			animation: none;
		}
	}
}
</style>
