import { Container, Rectangle } from 'pixi.js';
import { Physics, RegionAttachment, Spine } from '@esotericsoftware/spine-pixi-v8';
import { BUY_BUTTON_SLOT, BUY_BUTTON_SLOTS, ROOM_ANIMATION } from '../constants/layout';
import type { Box } from '../constants/scenes';
import { atlasKey, skeletonKey } from './assets';

const AREA_SCALE = 0.62;

const isBuySlot = (name: string) => BUY_BUTTON_SLOTS.includes(name);

const createRoomAnimation = (visibleSlots: (name: string) => boolean) => {
	const animation = Spine.from({ skeleton: skeletonKey('room'), atlas: atlasKey('room') });
	animation.position.set(ROOM_ANIMATION.x, ROOM_ANIMATION.y);
	animation.state.setAnimation(0, 'idle', true);
	animation.beforeUpdateWorldTransforms = () => {
		for (const slot of animation.skeleton.slots) {
			if (!visibleSlots(slot.data.name)) slot.setAttachment(null);
		}
	};
	return animation;
};

export const createRoomLight = () => {
	const light = createRoomAnimation((name) => !isBuySlot(name));
	light.label = 'room-light';
	return light;
};

export class BuyButton extends Container {
	private readonly area: Rectangle;
	private readonly animation: Spine;

	constructor() {
		super({ label: 'buy-button', eventMode: 'static', cursor: 'pointer' });
		this.animation = createRoomAnimation(isBuySlot);
		this.area = this.slotBounds(BUY_BUTTON_SLOT, AREA_SCALE);
		this.hitArea = this.area;
		this.addChild(this.animation);
	}

	fit(left: number, right: number) {
		const area = this.area;
		const scale = Math.min(1, (right - Math.max(left, area.x)) / area.width);
		const centerX = area.x + area.width / 2;
		const centerY = area.y + area.height / 2;
		this.pivot.set(centerX, centerY);
		this.scale.set(scale);
		this.position.set(Math.max(area.x, left) + (area.width * scale) / 2, centerY);
	}

	place(to: Box) {
		const area = this.area;
		const scale = to.width / (area.width / AREA_SCALE);
		this.pivot.set(area.x + area.width / 2, area.y + area.height / 2);
		this.scale.set(scale);
		this.position.set(to.x + to.width / 2, to.y + to.height / 2);
	}

	show(visible: boolean) {
		this.visible = visible;
	}

	enable(enabled: boolean) {
		this.eventMode = enabled ? 'static' : 'none';
		this.cursor = enabled ? 'pointer' : 'default';
	}

	screenArea(): Box {
		const { x, y, width, height } = this.area;
		const start = this.toGlobal({ x, y });
		const end = this.toGlobal({ x: x + width, y: y + height });
		return { x: start.x, y: start.y, width: end.x - start.x, height: end.y - start.y };
	}

	private slotBounds(name: string, scale: number) {
		const skeleton = this.animation.skeleton;
		const slot = skeleton.findSlot(name);
		const attachment = slot?.getAttachment();
		if (!slot || !(attachment instanceof RegionAttachment)) return new Rectangle();
		skeleton.updateWorldTransform(Physics.update);
		const vertices = new Array<number>(8).fill(0);
		attachment.computeWorldVertices(slot, vertices, 0, 2);
		const xs = vertices.filter((_, index) => index % 2 === 0);
		const ys = vertices.filter((_, index) => index % 2 === 1);
		const width = (Math.max(...xs) - Math.min(...xs)) * scale;
		const height = (Math.max(...ys) - Math.min(...ys)) * scale;
		const centerX = (Math.max(...xs) + Math.min(...xs)) / 2 + ROOM_ANIMATION.x;
		const centerY = (Math.max(...ys) + Math.min(...ys)) / 2 + ROOM_ANIMATION.y;
		return new Rectangle(centerX - width / 2, centerY - height / 2, width, height);
	}
}
