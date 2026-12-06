<template>
	<GameStage
		ref="stage"
		@layout="layout = $event"
		@buy="openBuy"
		@free-spins="freeSpinsLeft = $event"
		@modal="modal = $event"
		@ready="ready = true"
	/>
	<button
		v-if="layout && freeSpinsLeft === null"
		class="buy-key"
		type="button"
		aria-label="Buy free spins"
		:disabled="spinning || !ready"
		:style="buyKey"
		@click="openBuy"
	/>
	<component
		:is="layout.mode === 'mobile' || layout.side ? MobileHud : GameHud"
		v-if="layout"
		:layout="layout"
		:bet="bet"
		:balance="balance"
		:can-lower="betIndex > 0 && !spinning"
		:can-raise="betIndex < BETS.length - 1 && !spinning"
		:can-spin="ready && balance >= bet"
		:spinning="spinning"
		:turbo="turbo"
		:muted="muted"
		:autoplay-left="autoplayLeft"
		:free-spins-left="freeSpinsLeft"
		:dimmed="modal"
		@bet-down="changeBet(-1)"
		@bet-up="changeBet(1)"
		@spin="spin"
		@toggle-turbo="turbo = !turbo"
		@toggle-sound="muted = !muted"
		@home="restarting = true"
		@info="paytable = true"
		@autoplay="startAutoplay"
		@stop-autoplay="autoplayLeft = 0"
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
	<PaytableDialog v-if="paytable" :bet="bet" @close="paytable = false" />
	<RestartDialog v-if="restarting" @cancel="restarting = false" @confirm="restart" />
	<p class="announcer" aria-live="polite">{{ announcement }}</p>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue';
import { onKeyStroke, useEventListener } from '@vueuse/core';
import GameStage from './components/GameStage.vue';
import GameHud from './components/GameHud.vue';
import MobileHud from './components/MobileHud.vue';
import BuyDialog from './components/BuyDialog.vue';
import PaytableDialog from './components/PaytableDialog.vue';
import RestartDialog from './components/RestartDialog.vue';
import { sound } from './audio/Sound';
import { BETS, CURRENCY, START_BALANCE, START_BET, START_BET_INDEX } from './constants/hud';
import { BUY_FREE_SPINS } from './constants/paytable';
import type { StageLayout } from './game/createGame';

const stage = useTemplateRef('stage');
const layout = ref<StageLayout>();
const betIndex = ref(START_BET_INDEX);
const bet = computed(() => BETS[betIndex.value] ?? START_BET);
const buyPrice = computed(() => bet.value * BUY_FREE_SPINS.price);
const balance = ref(START_BALANCE);
const ready = ref(false);
const spinning = ref(false);
const turbo = ref(false);
const muted = ref(true);
const autoplayLeft = ref(0);
const buying = ref(false);
const paytable = ref(false);
const restarting = ref(false);
const freeSpinsLeft = ref<number | null>(null);
const modal = ref(false);
const announcement = ref('');

const numbers = new Intl.NumberFormat('en-US');

const buyKey = computed(() => {
	const area = layout.value?.buy;
	return area
		? { left: `${area.x}px`, top: `${area.y}px`, width: `${area.width}px`, height: `${area.height}px` }
		: undefined;
});

async function announce(win: number) {
	announcement.value = '';
	await nextTick();
	if (win > 0) announcement.value = `Win: ${numbers.format(win)} ${CURRENCY}`;
}

const blocked = computed(() => !ready.value || buying.value || paytable.value || restarting.value);

watch(muted, (value) => sound.setEnabled(!value));

function changeBet(step: number) {
	if (spinning.value) return;
	betIndex.value = Math.min(Math.max(betIndex.value + step, 0), BETS.length - 1);
}

async function play(stake: number, round: () => Promise<{ win: number; bonus: number } | undefined> | undefined) {
	spinning.value = true;
	balance.value -= stake;
	try {
		const result = await round();
		balance.value += result ? result.win + result.bonus : stake;
		if (result) void announce(result.win + result.bonus);
	} catch (error) {
		console.error(error);
		balance.value += stake;
		autoplayLeft.value = 0;
		freeSpinsLeft.value = null;
	} finally {
		spinning.value = false;
	}
}

function spin() {
	if (spinning.value || blocked.value || !stage.value || balance.value < bet.value) return;
	const options = { bet: bet.value, turbo: turbo.value };
	return play(bet.value, () => stage.value?.spin(options));
}

async function startAutoplay(count: number) {
	if (spinning.value || autoplayLeft.value > 0) return;
	autoplayLeft.value = count;
	while (autoplayLeft.value > 0 && !blocked.value && balance.value >= bet.value) {
		autoplayLeft.value--;
		const round = spin();
		if (!round) break;
		await round;
	}
	autoplayLeft.value = 0;
}

function openBuy() {
	if (!spinning.value && !blocked.value) buying.value = true;
}

function buy() {
	buying.value = false;
	if (spinning.value || !ready.value || !stage.value || balance.value < buyPrice.value) return;
	const options = { bet: bet.value, turbo: turbo.value };
	play(buyPrice.value, () => stage.value?.buyFreeSpins(options));
}

function restart() {
	restarting.value = false;
	if (spinning.value) return;
	autoplayLeft.value = 0;
	balance.value = START_BALANCE;
	betIndex.value = START_BET_INDEX;
}

useEventListener(document, 'click', (event) => {
	if (event.detail === 0 || !(event.target instanceof Element)) return;
	const button = event.target.closest<HTMLButtonElement>('[data-hud] button');
	button?.blur();
});

onKeyStroke([' ', 'Enter'], (event) => {
	if (event.target instanceof HTMLButtonElement || event.repeat) return;
	event.preventDefault();
	spin();
});
</script>

<style scoped lang="scss">
.buy-key {
	position: fixed;
	z-index: 1;
	padding: 0;
	border: 0;
	border-radius: 16px;
	background: none;
	pointer-events: none;

	&:focus-visible {
		outline: 3px solid #ff9500;
		outline-offset: 4px;
	}
}

.announcer {
	position: absolute;
	width: 1px;
	height: 1px;
	margin: 0;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
}
</style>
