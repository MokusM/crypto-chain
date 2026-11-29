import segments7 from 'dseg/fonts/DSEG7-Classic/DSEG7Classic-Bold.woff2?url';
import segments14 from 'dseg/fonts/DSEG14-Classic/DSEG14Classic-Regular.woff2?url';
import { DIGITAL_FONT, LABEL_FONT, WIN_COUNTER } from '../constants/layout';

export async function loadFonts() {
	const faces = [new FontFace(DIGITAL_FONT, `url(${segments7})`), new FontFace(LABEL_FONT, `url(${segments14})`)];
	for (const face of faces) document.fonts.add(await face.load());
	await document.fonts.load(`700 ${WIN_COUNTER.fontSize}px "${WIN_COUNTER.font}"`);
}
