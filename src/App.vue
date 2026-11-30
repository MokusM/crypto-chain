<template>
	<GameStage
		ref="stage"
		@layout="layout = $event"
		@buy="openBuy"
		@free-spins="freeSpinsLeft = $event"
		@modal="modal = $event"
	/>
	<component
		:is="layout.mode === 'mobile' ? MobileHud : GameHud"
		v-if="layout"
		:layout="layout"
		:bet="bet"
		:balance="balance"
		:can-lower="betIndex > 0 && !spinning"
		:can-raise="betIndex < BETS.length - 1 && !spinning"
		:can-spin="balance >= bet"
		:spinning="spinning"
		:turbo="turbo"
		:free-spins-left="freeSpinsLeft"
		:dimmed="modal"
		@bet-down="changeBet(-1)"
		@bet-up="changeBet(1)"
		@spin="spin"
		@toggle-turbo="turbo = !turbo"
	/>
	<BuyDialog
		v-if="buying && layout"
		:spins="BUY_FREE_SPINS.spins"
		:price="buyPrice"
		:balance="balance"
		:layout="layout"
		@cancel="buying = false"
		@confirm="buy"
	/>
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import { onKeyStroke } from '@vueuse/core';
import GameStage from './components/GameStage.vue';
import GameHud from './components/GameHud.vue';
import MobileHud from './components/MobileHud.vue';
import BuyDialog from './components/BuyDialog.vue';
import { BETS, START_BALANCE, START_BET_INDEX } from './constants/hud';
import { BUY_FREE_SPINS } from './constants/paytable';
import type { StageLayout } from './game/createGame';

const stage = useTemplateRef('stage');
const layout = ref<StageLayout>();
const betIndex = ref(START_BET_INDEX);
const bet = computed(() => BETS[betIndex.value]);
const buyPrice = computed(() => bet.value * BUY_FREE_SPINS.price);
const balance = ref(START_BALANCE);
const spinning = ref(false);
const turbo = ref(false);
const buying = ref(false);
const freeSpinsLeft = ref<number | null>(null);
const modal = ref(false);

function changeBet(step: number) {
	if (spinning.value) return;
	betIndex.value = Math.min(Math.max(betIndex.value + step, 0), BETS.length - 1);
}

async function play(stake: number, round: () => Promise<{ win: number; bonus: number } | undefined> | undefined) {
	spinning.value = true;
	balance.value -= stake;
	const result = await round();
	if (result) balance.value += result.win + result.bonus;
	spinning.value = false;
}

function spin() {
	if (spinning.value || buying.value || !stage.value || balance.value < bet.value) return;
	const options = { bet: bet.value, turbo: turbo.value };
	play(bet.value, () => stage.value?.spin(options));
}

function openBuy() {
	if (!spinning.value) buying.value = true;
}

function buy() {
	buying.value = false;
	if (spinning.value || !stage.value || balance.value < buyPrice.value) return;
	const options = { bet: bet.value, turbo: turbo.value };
	play(buyPrice.value, () => stage.value?.buyFreeSpins(options));
}

onKeyStroke([' ', 'Enter'], (event) => {
	if (event.target instanceof HTMLButtonElement || event.repeat) return;
	event.preventDefault();
	spin();
});
</script>
