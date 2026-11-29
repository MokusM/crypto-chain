<template>
	<div class="buy" @click.self="emit('cancel')">
		<section
			class="buy__panel"
			role="dialog"
			aria-modal="true"
			aria-labelledby="buy-title"
			:style="{ transform: `scale(${scale})` }"
		>
			<h2 id="buy-title" class="buy__title">Buy free spins</h2>
			<p class="buy__spins">{{ spins }} <span>free spins</span></p>
			<p class="buy__price">
				Price: <strong>{{ format(price) }}</strong>
			</p>
			<p v-if="!affordable" class="buy__note">Not enough balance. Lower the bet to buy.</p>
			<div class="buy__actions">
				<button class="buy__button" type="button" @click="emit('cancel')">Cancel</button>
				<button
					ref="confirm"
					class="buy__button buy__button--main"
					type="button"
					:disabled="!affordable"
					@click="emit('confirm')"
				>
					Buy
				</button>
			</div>
		</section>
	</div>
</template>

<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue';
import { onKeyStroke } from '@vueuse/core';
import { CURRENCY } from '../constants/hud';

const props = defineProps<{ spins: number; price: number; balance: number; scale: number }>();
const emit = defineEmits<{ confirm: []; cancel: [] }>();

const confirm = useTemplateRef<HTMLButtonElement>('confirm');
const affordable = computed(() => props.balance >= props.price);
const numbers = new Intl.NumberFormat('en-US');
const format = (value: number) => `${numbers.format(value)} ${CURRENCY}`;

onKeyStroke('Escape', () => emit('cancel'));
onMounted(() => confirm.value?.focus());
</script>

<style scoped lang="scss">
$orange: #ff9500;
$green: #4cd964;

.buy {
	position: fixed;
	inset: 0;
	z-index: 10;
	display: grid;
	place-items: center;
	background: rgb(5 1 15 / 70%);
	font-family: 'Oswald Variable', sans-serif;
	color: #fff;
	text-transform: uppercase;

	&__panel {
		width: 520px;
		padding: 40px 48px 44px;
		box-sizing: border-box;
		border: 2px solid rgb(255 255 255 / 25%);
		border-radius: 28px;
		background: linear-gradient(#2a0b5c, #12052b);
		box-shadow:
			0 0 0 1px rgb(184 76 255 / 60%),
			0 0 60px rgb(160 60 255 / 45%);
		text-align: center;
	}

	&__title {
		margin: 0;
		font-size: 22px;
		font-weight: 500;
		letter-spacing: 4px;
		color: rgb(255 255 255 / 70%);
	}

	&__spins {
		margin: 18px 0 0;
		font-family: 'Fredoka Variable', sans-serif;
		font-size: 96px;
		font-weight: 700;
		line-height: 1;
		color: $orange;

		span {
			display: block;
			margin-top: 6px;
			font-family: 'Oswald Variable', sans-serif;
			font-size: 28px;
			font-weight: 700;
			color: #fff;
		}
	}

	&__price {
		margin: 24px 0 0;
		font-size: 22px;
		color: $orange;

		strong {
			font-weight: 700;
		}
	}

	&__note {
		margin: 12px 0 0;
		font-size: 16px;
		color: rgb(255 255 255 / 65%);
	}

	&__actions {
		display: flex;
		gap: 16px;
		justify-content: center;
		margin-top: 32px;
	}

	&__button {
		min-width: 160px;
		height: 52px;
		border: 1.5px solid #bebebe;
		border-radius: 26px;
		background: rgb(0 0 0 / 35%);
		font: inherit;
		font-size: 20px;
		font-weight: 700;
		color: #fff;
		cursor: pointer;

		&--main {
			border-color: transparent;
			background: $green;
		}

		&:disabled {
			cursor: default;
			opacity: 0.4;
		}

		&:focus-visible {
			outline: 2px solid $orange;
			outline-offset: 3px;
		}
	}
}
</style>
