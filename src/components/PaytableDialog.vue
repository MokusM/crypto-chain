<template>
	<div class="paytable" @click.self="emit('close')">
		<section
			ref="panel"
			class="paytable__panel"
			role="dialog"
			aria-modal="true"
			aria-labelledby="paytable-title"
			tabindex="-1"
		>
			<button class="paytable__close" type="button" aria-label="Close" @click="emit('close')">
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17" /></svg>
			</button>

			<h2 id="paytable-title" class="paytable__title">Paytable</h2>
			<p class="paytable__lead">
				Wins for a bet of <strong>{{ format(bet) }}</strong> on {{ PAYLINES.length }} lines, paid left to right.
			</p>

			<ul class="paytable__symbols">
				<li v-for="symbol in paying" :key="symbol.id" class="paytable__symbol">
					<img class="paytable__picture" :src="picture(symbol.id)" :alt="SYMBOL_NAMES[symbol.id]" />
					<div>
						<h3 class="paytable__name">{{ SYMBOL_NAMES[symbol.id] }}</h3>
						<dl class="paytable__pays">
							<template v-for="count in COUNTS" :key="count">
								<dt>{{ count }}×</dt>
								<dd>{{ format((symbol.pays[count] * bet) / PAYLINES.length) }}</dd>
							</template>
						</dl>
					</div>
				</li>
			</ul>

			<div class="paytable__rules">
				<article class="paytable__rule">
					<img class="paytable__picture" :src="picture('wild')" alt="" />
					<p>
						<strong>Wild</strong> replaces every symbol except Scatter and pays on its own as the top
						symbol.
					</p>
				</article>
				<article class="paytable__rule">
					<img class="paytable__picture" :src="picture('scatter')" alt="" />
					<p>
						<strong>Scatter</strong> pays anywhere on the reels:
						<template v-for="(pay, count, index) in SCATTER_PAYS" :key="count">
							{{ index ? ', ' : '' }}{{ count }} pay {{ format(pay * bet) }}
						</template>
						and start {{ freeSpinsText }} free spins.
					</p>
				</article>
				<article class="paytable__rule paytable__rule--wide">
					<p>
						<strong>Free spins</strong> run on reels with more Wild and top symbols. Scatters during the
						bonus add more spins. <strong>Buy Free Spins</strong> starts {{ BUY_FREE_SPINS.spins }} spins at
						once for {{ format(BUY_FREE_SPINS.price * bet) }}.
					</p>
				</article>
			</div>

			<h3 class="paytable__subtitle">Paylines</h3>
			<ol class="paytable__lines">
				<li v-for="(line, index) in PAYLINES" :key="index" class="paytable__line">
					<span class="paytable__number">{{ index + 1 }}</span>
					<span class="paytable__grid" aria-hidden="true">
						<template v-for="row in 3" :key="row">
							<span
								v-for="(lineRow, column) in line"
								:key="column"
								class="paytable__cell"
								:class="{ 'paytable__cell--on': lineRow === row - 1 }"
							/>
						</template>
					</span>
				</li>
			</ol>

			<p class="paytable__note">Demo with play money: no real bets, no payouts. Return to player {{ rtp }}.</p>
		</section>
	</div>
</template>

<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue';
import { onKeyStroke } from '@vueuse/core';
import { CURRENCY } from '../constants/hud';
import { BUY_FREE_SPINS, FREE_SPINS_AWARD, LINE_PAYS, PAYLINES, RTP, SCATTER_PAYS } from '../constants/paytable';
import { SYMBOL_IDS, SYMBOL_NAMES, SYMBOLS, type SymbolId } from '../constants/symbols';
import { useFocusTrap } from '../composables/useFocusTrap';

defineProps<{ bet: number }>();
const emit = defineEmits<{ close: [] }>();

const COUNTS = [5, 4, 3] as const;

const panel = useTemplateRef<HTMLElement>('panel');
const numbers = new Intl.NumberFormat('en-US');
const format = (value: number) => `${numbers.format(Math.round(value))} ${CURRENCY}`;
const picture = (id: SymbolId) => `${import.meta.env.BASE_URL}spine/${SYMBOLS[id].folder}/static.webp`;

const paying = SYMBOL_IDS.flatMap((id) => {
	const pays = LINE_PAYS[id];
	return pays ? [{ id, pays }] : [];
});

const freeSpinsText = Object.values(FREE_SPINS_AWARD).join(', ');
const rtp = `${(RTP * 100).toFixed(2)}%`;

useFocusTrap(panel);
onKeyStroke('Escape', () => emit('close'));
onMounted(() => panel.value?.focus());
</script>

<style scoped lang="scss">
$orange: #ff9500;
$violet: #b84cff;

.paytable {
	position: fixed;
	inset: 0;
	z-index: 10;
	display: grid;
	place-items: center;
	padding: 16px;
	background: rgb(11 12 11 / 80%);
	font-family: 'Oswald Variable', sans-serif;
	color: #fff;
	animation: paytable-fade 0.25s;

	&__panel {
		position: relative;
		width: min(100%, 980px);
		max-height: calc(100dvh - 32px);
		overflow-y: auto;
		padding: 36px 40px 32px;
		box-sizing: border-box;
		border: 1px solid rgb(184 76 255 / 60%);
		border-radius: 12px;
		background: linear-gradient(#1d0b42, #0c0421);
		box-shadow:
			0 0 40px rgb(160 60 255 / 35%),
			inset 0 0 60px rgb(0 200 255 / 8%);
		outline: none;
		overscroll-behavior: contain;
	}

	&__close {
		position: absolute;
		top: 16px;
		right: 16px;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / 55%);
		background: rgb(0 0 0 / 30%);
		color: #fff;
		cursor: pointer;

		svg {
			width: 22px;
			fill: none;
			stroke: currentColor;
			stroke-width: 2;
			stroke-linecap: round;
		}

		&:focus-visible {
			outline: 2px solid $orange;
			outline-offset: 3px;
		}
	}

	&__title {
		margin: 0;
		font-size: 34px;
		font-weight: 700;
		letter-spacing: 3px;
		color: $orange;
		text-transform: uppercase;
	}

	&__lead {
		margin: 6px 0 24px;
		font-size: 17px;
		color: rgb(255 255 255 / 75%);

		strong {
			color: #fff;
		}
	}

	&__symbols {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	&__symbol,
	&__rule {
		display: flex;
		gap: 14px;
		align-items: center;
		padding: 12px;
		border-radius: 8px;
		background: rgb(255 255 255 / 5%);
	}

	&__picture {
		flex: none;
		width: 84px;
		height: 84px;
		object-fit: contain;
	}

	&__name {
		margin: 0 0 4px;
		font-size: 18px;
		font-weight: 600;
		text-transform: uppercase;
	}

	&__pays {
		display: grid;
		grid-template-columns: auto auto;
		gap: 2px 10px;
		margin: 0;
		font-size: 15px;

		dt {
			color: $orange;
			font-weight: 700;
		}

		dd {
			margin: 0;
			white-space: nowrap;
		}
	}

	&__rules {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
		margin-top: 12px;
		font-size: 16px;
		line-height: 1.4;

		p {
			margin: 0;
		}

		strong {
			color: $orange;
		}
	}

	&__rule--wide {
		grid-column: 1 / -1;
	}

	&__subtitle {
		margin: 28px 0 12px;
		font-size: 22px;
		font-weight: 700;
		letter-spacing: 2px;
		color: $orange;
		text-transform: uppercase;
	}

	&__lines {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	&__line {
		display: flex;
		gap: 10px;
		align-items: center;
	}

	&__number {
		width: 22px;
		font-size: 16px;
		font-weight: 700;
		text-align: right;
	}

	&__grid {
		display: grid;
		grid-template-columns: repeat(5, 18px);
		gap: 3px;
	}

	&__cell {
		height: 18px;
		border-radius: 3px;
		background: rgb(255 255 255 / 10%);

		&--on {
			background: $violet;
			box-shadow: 0 0 8px rgb(184 76 255 / 70%);
		}
	}

	&__note {
		margin: 28px 0 0;
		font-size: 14px;
		color: rgb(255 255 255 / 55%);
	}

	@media (width < 640px) {
		&__panel {
			padding: 28px 18px 24px;
		}

		&__rules {
			grid-template-columns: 1fr;
		}

		&__picture {
			width: 64px;
			height: 64px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		animation: none;
	}
}

@keyframes paytable-fade {
	from {
		opacity: 0;
	}
}
</style>
