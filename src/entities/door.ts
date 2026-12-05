import Phaser from 'phaser';
import { getContext } from '../core/context';
import type { Rect } from '../systems/worldLayout';

/** 방 문 하나. 잠기면 보이고 막고, 열리면 사라진다. 문 타일 그림(key)이 있으면 반복해서 깐다. */
export class Door {
  readonly rect: Phaser.GameObjects.Rectangle | Phaser.GameObjects.TileSprite;

  constructor(
    scene: Phaser.Scene,
    r: Rect,
    color: number,
    readonly group: Phaser.Physics.Arcade.StaticGroup,
    key?: string,
  ) {
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    // 칸막이 그림은 양 끝 장식이 있어 반복하지 않고 문 자리 하나에 한 장을 늘려 맞춘다
    this.rect = (
      key && scene.textures.exists(key)
        ? scene.add.tileSprite(cx, cy, r.w, r.h, key).setTileScale(r.w / scene.textures.getFrame(key).width, r.h / scene.textures.getFrame(key).height)
        : scene.add.rectangle(cx, cy, r.w, r.h, color)
    ).setDepth(1);
    group.add(this.rect);
    this.setLocked(false);
  }

  setLocked(locked: boolean): void {
    const scene = this.rect.scene;
    scene.tweens.killTweensOf(this.rect);
    if (!locked && this.rect.visible) {
      // 열림: 서서히 사라진다 (지나가는 것은 바로 된다)
      scene.tweens.add({ targets: this.rect, alpha: 0, duration: getContext().data.juice.roomClear.doorFadeSec * 1000, onComplete: () => this.rect.setVisible(false).setAlpha(1) });
    } else if (locked && !this.rect.visible) {
      // 잠김: 바닥에서 솟아오른다 (두께 방향으로 자라며 나타남, 막는 것은 바로)
      const across = this.rect.width >= this.rect.height ? 'scaleY' : 'scaleX';
      this.rect.setVisible(true).setAlpha(0).setScale(across === 'scaleX' ? 0.2 : 1, across === 'scaleY' ? 0.2 : 1);
      scene.tweens.add({ targets: this.rect, alpha: 1, [across]: 1, ease: 'Back.easeOut', duration: getContext().data.juice.roomClear.doorRiseSec * 1000 });
    } else {
      this.rect.setVisible(locked).setAlpha(1).setScale(1);
    }
    const body = this.rect.body as Phaser.Physics.Arcade.StaticBody;
    body.enable = locked;
  }
}
