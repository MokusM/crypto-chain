import { Container, Rectangle } from 'pixi.js';
import { Physics, RegionAttachment, Spine } from '@esotericsoftware/spine-pixi-v8';
import { BUY_BUTTON_SLOT, BUY_BUTTON_SLOTS, ROOM, ROOM_ANIMATION } from '../constants/layout';
import { atlasKey, skeletonKey } from './assets';
import { createLayer } from './createLayer';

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

export class Room extends Container {
	readonly buyButton: Container;
	readonly buyArea: Rectangle;
	private readonly buyAnimation: Spine;

	constructor() {
		super({ label: 'room' });
		const isBuySlot = (name: string) => BUY_BUTTON_SLOTS.includes(name);
		const room = createRoomAnimation((name) => !isBuySlot(name));
		this.buyAnimation = createRoomAnimation(isBuySlot);
		this.buyArea = this.slotBounds(BUY_BUTTON_SLOT, 0.62);

		this.buyButton = new Container({ label: 'buy-button', eventMode: 'static', cursor: 'pointer' });
		this.buyButton.hitArea = this.buyArea;
		this.buyButton.addChild(this.buyAnimation);
		this.buyAnimation.position.set(ROOM_ANIMATION.x, ROOM_ANIMATION.y);

		this.addChild(createLayer(ROOM), room);
	}

	fitBuyButton(left: number, right: number) {
		const area = this.buyArea;
		const scale = Math.min(1, (right - Math.max(left, area.x)) / area.width);
		const centerX = area.x + area.width / 2;
		const centerY = area.y + area.height / 2;
		this.buyButton.pivot.set(centerX, centerY);
		this.buyButton.scale.set(scale);
		this.buyButton.position.set(Math.max(area.x, left) + (area.width * scale) / 2, centerY);
	}

	showBuyButton(visible: boolean) {
		this.buyButton.eventMode = visible ? 'static' : 'none';
		this.buyButton.visible = visible;
	}

	private slotBounds(name: string, scale: number) {
		const skeleton = this.buyAnimation.skeleton;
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
