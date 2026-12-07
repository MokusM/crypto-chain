<template>
	<GameStage ref="stage" @layout="layout = $event" @round="round = $event" />
	<button
		v-if="layout && freeSpinsLeft === null"
		class="buy-key"
		type="button"
		aria-label="Buy free spins"
		:disabled="!idle"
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
		@home="dialog = 'restart'"
		@info="dialog = 'paytable'"
		@autoplay="startAutoplay"
		@stop-autoplay="stopAutoplay"
	/>
	<BuyDialog
		v-if="round?.phase === 'buyDialog' && layout"
		:spins="BUY_FREE_SPINS.spins"
		:price="buyPrice"
		:balance="balance"
		:layout="layout"
		@cancel="stage?.cancelBuy()"
		@confirm="buy"
	/>
	<PaytableDialog v-if="dialog === 'paytable'" :bet="bet" @close="dialog = null" />
	<RestartDialog v-if="dialog === 'restart'" @cancel="dialog = null" @confirm="restart" />
	<p class="announcer" aria-live="polite">{{ announcement }}</p>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue';
import GameStage from './components/GameStage.vue';
import GameHud from './components/GameHud.vue';
import MobileHud from './components/MobileHud.vue';
import BuyDialog from './components/BuyDialog.vue';
import PaytableDialog from './components/PaytableDialog.vue';
import RestartDialog from './components/RestartDialog.vue';
import { sound } from './audio/Sound';
import { useAutoplay } from './composables/useAutoplay';
import { useSpinKeys } from './composables/useSpinKeys';
import { BETS, START_BALANCE, START_BET, START_BET_INDEX } from './constants/hud';
import { BUY_FREE_SPINS } from './constants/paytable';
import type { RoundResult } from './game/createGame';
import type { StageLayout } from './game/createLayout';
import { isPlaying, showsModal, type RoundState } from './game/round';
import { money } from './utils/format';

const stage = useTemplateRef('stage');
const layout = ref<StageLayout>();
const round = ref<RoundState | null>(null);
const betIndex = ref(START_BET_INDEX);
const bet = computed(() => BETS[betIndex.value] ?? START_BET);
const buyPrice = computed(() => bet.value * BUY_FREE_SPINS.price);
const balance = ref(START_BALANCE);
const turbo = ref(false);
const muted = ref(true);
const dialog = ref<'paytable' | 'restart' | null>(null);
const announcement = ref('');

const ready = computed(() => round.value !== null);
const idle = computed(() => round.value?.phase === 'idle');
const spinning = computed(() => !!round.value && isPlaying(round.value));
const modal = computed(() => !!round.value && showsModal(round.value));
const freeSpinsLeft = computed(() => round.value?.freeSpinsLeft ?? null);

const buyKey = computed(() => {
	const area = layout.value?.buy;
	return area
		? { left: `${area.x}px`, top: `${area.y}px`, width: `${area.width}px`, height: `${area.height}px` }
		: undefined;
});

async function announce(win: number) {
	announcement.value = '';
	await nextTick();
	if (win > 0) announcement.value = `Win: ${money(win)}`;
}

watch(muted, (value) => sound.setEnabled(!value));

function changeBet(step: number) {
	if (spinning.value) return;
	betIndex.value = Math.min(Math.max(betIndex.value + step, 0), BETS.length - 1);
}

async function play(stake: number, steps: () => Promise<RoundResult> | undefined) {
	balance.value -= stake;
	try {
		const result = await steps();
		balance.value += result ? result.win + result.bonus : stake;
		if (result) void announce(result.win + result.bonus);
	} catch (error) {
		console.error(error);
		balance.value += stake;
		stopAutoplay();
	}
}

function spin() {
	if (!idle.value || dialog.value || balance.value < bet.value) return;
	const options = { bet: bet.value, turbo: turbo.value };
	return play(bet.value, () => stage.value?.spin(options));
}

const { left: autoplayLeft, start: startAutoplay, stop: stopAutoplay } = useAutoplay(spin);

function openBuy() {
	if (!dialog.value) stage.value?.openBuy();
}

function buy() {
	if (balance.value < buyPrice.value) return stage.value?.cancelBuy();
	const options = { bet: bet.value, turbo: turbo.value };
	play(buyPrice.value, () => stage.value?.buyFreeSpins(options));
}

function restart() {
	dialog.value = null;
	if (spinning.value) return;
	stopAutoplay();
	balance.value = START_BALANCE;
	betIndex.value = START_BET_INDEX;
}

useSpinKeys(spin);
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
