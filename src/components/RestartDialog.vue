<template>
	<div class="restart" @click.self="emit('cancel')">
		<section
			ref="dialog"
			class="restart__panel"
			role="alertdialog"
			aria-modal="true"
			aria-labelledby="restart-title"
			aria-describedby="restart-text"
			tabindex="-1"
		>
			<h2 id="restart-title" class="restart__title">Restart the game?</h2>
			<p id="restart-text" class="restart__text">
				Balance goes back to {{ format(START_BALANCE) }} and the bet to {{ format(START_BET) }}.
			</p>
			<div class="restart__actions">
				<button class="restart__button" type="button" @click="emit('cancel')">Cancel</button>
				<button
					ref="confirm"
					class="restart__button restart__button--main"
					type="button"
					@click="emit('confirm')"
				>
					Restart
				</button>
			</div>
		</section>
	</div>
</template>

<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue';
import { onKeyStroke } from '@vueuse/core';
import { CURRENCY, START_BALANCE, START_BET } from '../constants/hud';
import { useFocusTrap } from '../composables/useFocusTrap';

const emit = defineEmits<{ confirm: []; cancel: [] }>();

const dialog = useTemplateRef<HTMLElement>('dialog');
const confirm = useTemplateRef<HTMLButtonElement>('confirm');
const numbers = new Intl.NumberFormat('en-US');
const format = (value: number) => `${numbers.format(value)} ${CURRENCY}`;

useFocusTrap(dialog);
onKeyStroke('Escape', () => emit('cancel'));
onMounted(() => confirm.value?.focus());
</script>

<style scoped lang="scss">
$orange: #ff9500;
$green: #4cd964;

.restart {
	position: fixed;
	inset: 0;
	z-index: 10;
	display: grid;
	place-items: center;
	padding: 16px;
	background: rgb(11 12 11 / 80%);
	font-family: 'Oswald Variable', sans-serif;
	color: #fff;

	&__panel {
		width: min(100%, 440px);
		padding: 32px;
		box-sizing: border-box;
		border: 1px solid rgb(184 76 255 / 60%);
		border-radius: 12px;
		background: linear-gradient(#1d0b42, #0c0421);
		box-shadow: 0 0 40px rgb(160 60 255 / 35%);
		text-align: center;
	}

	&__title {
		margin: 0;
		font-size: 28px;
		font-weight: 700;
		letter-spacing: 1px;
		color: $orange;
		text-transform: uppercase;
	}

	&__text {
		margin: 12px 0 0;
		font-size: 17px;
		line-height: 1.4;
		color: rgb(255 255 255 / 80%);
	}

	&__actions {
		display: flex;
		gap: 12px;
		justify-content: center;
		margin-top: 24px;
	}

	&__button {
		min-width: 140px;
		height: 48px;
		border: 1.5px solid #bebebe;
		border-radius: 24px;
		background: rgb(0 0 0 / 35%);
		font: inherit;
		font-size: 18px;
		font-weight: 700;
		color: #fff;
		text-transform: uppercase;
		cursor: pointer;

		&--main {
			border-color: transparent;
			background: $green;
		}

		&:focus-visible {
			outline: 2px solid $orange;
			outline-offset: 3px;
		}
	}
}
</style>
