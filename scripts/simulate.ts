import { BIG_WIN, BUY_FREE_SPINS } from '../src/constants/paytable';
import { playFreeSpins } from '../src/slot/freeSpins';
import { createRandom } from '../src/slot/random';
import { spin } from '../src/slot/spin';

const spins = Number(process.argv[2] ?? 2_000_000);
const seed = Number(process.argv[3] ?? 1);
const random = createRandom(seed);
const bet = 10;

let paid = 0;
let baseWon = 0;
let lineWon = 0;
let scatterWon = 0;
let bonusWon = 0;
let hits = 0;
let triggers = 0;
let bonusSpins = 0;
let maxWin = 0;
let bigWins = 0;

for (let i = 0; i < spins; i++) {
	const result = spin(random, bet);
	paid += bet;
	baseWon += result.total;
	scatterWon += result.scatterWin;
	lineWon += result.total - result.scatterWin;
	let win = result.total;
	if (result.total >= BIG_WIN * bet) bigWins++;
	if (result.freeSpins > 0) {
		const bonus = playFreeSpins(random, bet, result.freeSpins);
		triggers++;
		bonusSpins += bonus.played;
		bonusWon += bonus.total;
		win += bonus.total;
	}
	if (win > 0) hits++;
	maxWin = Math.max(maxWin, win / bet);
}

const buys = 200_000;
let buyWon = 0;
let buyMax = 0;
for (let i = 0; i < buys; i++) {
	const bonus = playFreeSpins(random, bet, BUY_FREE_SPINS.spins);
	buyWon += bonus.total;
	buyMax = Math.max(buyMax, bonus.total / bet);
}

const percent = (value: number, of = paid) => `${((value / of) * 100).toFixed(2)}%`;

console.log(`spins            ${spins.toLocaleString('en-US')}`);
console.log(`RTP              ${percent(baseWon + bonusWon)}`);
console.log(`  base lines     ${percent(lineWon)}`);
console.log(`  base scatters  ${percent(scatterWon)}`);
console.log(`  free spins     ${percent(bonusWon)}`);
console.log(`hit rate         1 in ${(spins / hits).toFixed(2)}`);
console.log(`free spins       1 in ${(spins / Math.max(triggers, 1)).toFixed(0)}`);
console.log(`  average win    ${(bonusWon / Math.max(triggers, 1) / bet).toFixed(1)}× bet`);
console.log(`  average spins  ${(bonusSpins / Math.max(triggers, 1)).toFixed(1)}`);
console.log(`big win          1 in ${(spins / Math.max(bigWins, 1)).toFixed(0)} (${BIG_WIN}× bet or more)`);
console.log(`max win          ${maxWin.toFixed(1)}× bet`);
console.log(`buy (${BUY_FREE_SPINS.price}× bet)`);
console.log(`  average win    ${(buyWon / buys / bet).toFixed(1)}× bet`);
console.log(`  RTP            ${percent(buyWon, buys * bet * BUY_FREE_SPINS.price)}`);
console.log(`  max win        ${buyMax.toFixed(1)}× bet`);
