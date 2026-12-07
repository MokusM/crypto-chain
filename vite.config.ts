import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
	base: './',
	plugins: [vue()],
	build: {
		rolldownOptions: {
			output: {
				codeSplitting: {
					groups: [{ name: 'vendor', test: /node_modules[\\/](vue|@vue|@vueuse|gsap)[\\/]/ }],
				},
			},
		},
	},
});
