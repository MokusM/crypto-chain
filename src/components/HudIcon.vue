<template>
	<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
		<template v-if="name === 'home'">
			<path d="M5 11.5 12 5.5l7 6" />
			<path d="M7 10v8.5h3.5V14h3v4.5H17V10" />
		</template>
		<template v-else-if="name === 'sound'">
			<path d="M4.5 9.5h3l4-3.5v12l-4-3.5h-3z" />
			<path d="M15 9.5c1.2 1.4 1.2 3.6 0 5M17.5 7.5c2.3 2.6 2.3 6.4 0 9" />
		</template>
		<template v-else-if="name === 'mute'">
			<path d="M4.5 9.5h3l4-3.5v12l-4-3.5h-3z" />
			<path d="m15 10 4 4M19 10l-4 4" />
		</template>
		<template v-else-if="name === 'info'">
			<circle cx="12" cy="12" r="7.5" />
			<path d="M12 11v5" />
			<circle class="icon__dot" cx="12" cy="8.3" r="0.6" />
		</template>
		<template v-else-if="name === 'minus'">
			<path class="icon__bold" d="M6 12h12" />
		</template>
		<template v-else-if="name === 'plus'">
			<path class="icon__bold" d="M6 12h12M12 6v12" />
		</template>
		<template v-else-if="name === 'spin'">
			<path class="icon__heavy" d="M17.2 9A6 6 0 0 0 6.4 10" />
			<path class="icon__fill" d="m3.6 9 5.4 1.9-3.7 2.6z" />
			<path class="icon__heavy" d="M6.8 15a6 6 0 0 0 10.8-1" />
			<path class="icon__fill" d="m20.4 15-5.4-1.9 3.7-2.6z" />
		</template>
		<template v-else-if="name === 'menu'">
			<path class="icon__bold" d="M7.5 8.5h9M7.5 12h9M7.5 15.5h9" />
		</template>
		<template v-else-if="name === 'coins'">
			<path
				class="icon__solid"
				d="M8.5 8.4c0-1.5 2.5-2.7 5.7-2.7s5.7 1.2 5.7 2.7v2.4c0 1.5-2.5 2.7-5.7 2.7s-5.7-1.2-5.7-2.7z"
			/>
			<path class="icon__rim" d="M8.5 8.4c0 1.5 2.5 2.7 5.7 2.7s5.7-1.2 5.7-2.7" />
			<path
				class="icon__solid"
				d="M4.1 13.2c0-1.5 2.5-2.7 5.7-2.7s5.7 1.2 5.7 2.7v2.4c0 1.5-2.5 2.7-5.7 2.7s-5.7-1.2-5.7-2.7z"
			/>
			<path class="icon__rim" d="M4.1 13.2c0 1.5 2.5 2.7 5.7 2.7s5.7-1.2 5.7-2.7" />
		</template>
		<template v-else-if="name === 'turbo'">
			<path d="M13.5 4 6.5 13h5l-1 7 7-9h-5z" />
		</template>
		<template v-else-if="name === 'auto'">
			<path d="M4.6 10.2a7.6 7.6 0 0 1 13.1-3.4M19.4 13.8a7.6 7.6 0 0 1-13.1 3.4" />
			<path d="m18 4.2-.3 2.6-2.6-.3M6 19.8l.3-2.6 2.6.3" />
			<path d="m9.7 15 2.3-6 2.3 6M10.5 13h3" />
		</template>
	</svg>
</template>

<script setup lang="ts">
defineProps<{
	name: 'home' | 'sound' | 'mute' | 'info' | 'minus' | 'plus' | 'spin' | 'turbo' | 'auto' | 'menu' | 'coins';
}>();
</script>

<style scoped lang="scss">
.icon {
	display: block;
	width: 100%;
	height: 100%;
	fill: none;
	stroke: currentColor;
	stroke-width: 1.5;
	stroke-linecap: round;
	stroke-linejoin: round;

	&__bold {
		stroke-width: 2.4;
	}

	&__heavy {
		stroke-width: 2.4;
	}

	&__solid {
		fill: currentColor;
		stroke: #1c1c1c;
		stroke-width: 0.9;
	}

	&__rim {
		stroke: #1c1c1c;
		stroke-width: 0.9;
	}

	&__fill,
	&__dot {
		fill: currentColor;
		stroke: none;
	}
}
</style>
