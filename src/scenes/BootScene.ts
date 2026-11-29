import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  private title!: Phaser.GameObjects.Text;
  private info!: Phaser.GameObjects.Text;

  constructor() {
    super('BootScene');
  }

  create() {
    this.title = this.add
      .text(0, 0, 'Fairytale Adventure', { fontFamily: 'sans-serif', color: '#ffe9a8' })
      .setOrigin(0.5);
    this.info = this.add
      .text(0, 0, 'Tap or click anywhere', { fontFamily: 'sans-serif', color: '#ffffff' })
      .setOrigin(0.5);

    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      const sparkle = this.add.circle(
        pointer.x,
        pointer.y,
        24,
        Phaser.Display.Color.RandomRGB().color,
      );
      this.tweens.add({
        targets: sparkle,
        scale: 3,
        alpha: 0,
        duration: 600,
        onComplete: () => sparkle.destroy(),
      });
      this.info.setText(
        `${pointer.wasTouch ? 'Touch' : 'Click'} at ${Math.round(pointer.x)}, ${Math.round(pointer.y)}`,
      );
    });

    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this),
    );
    this.layout();
  }

  private layout() {
    const { width, height } = this.scale;
    const unit = Math.min(width, height);
    this.title.setPosition(width / 2, height * 0.4).setFontSize(Math.round(unit * 0.08));
    this.info.setPosition(width / 2, height * 0.55).setFontSize(Math.round(unit * 0.045));
  }
}
