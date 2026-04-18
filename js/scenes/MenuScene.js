/* ============================================
   MENU SCENE — Detective theme start
   ============================================ */

class MenuScene extends Phaser.Scene {
  constructor() { super({ key: 'MenuScene' }); }

  create() {
    const W = GAME_CONFIG.width;
    const H = GAME_CONFIG.height;

    this.createBackground();
    this.createTitle(W / 2, 180);
    this.createInstructions(W / 2, 360);
    this.createStartButton(W / 2, 620);
  }

  createBackground() {
    const W = GAME_CONFIG.width;
    const H = GAME_CONFIG.height;

    // Noir base
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0e1a);

    // Subtle spotlight in center
    const spot = this.add.graphics();
    spot.fillStyle(0xffb938, 0.08);
    spot.fillCircle(W / 2, H / 2, 450);
    spot.fillStyle(0xffb938, 0.05);
    spot.fillCircle(W / 2, H / 2, 700);

    // Scattered floating magnifying glasses and question marks (decoration)
    const deco = ['🔍', '❓', '🕵️', '💡'];
    for (let i = 0; i < 12; i++) {
      const emoji = deco[Math.floor(Math.random() * deco.length)];
      const t = this.add.text(
        Math.random() * W, Math.random() * H, emoji,
        { fontSize: (20 + Math.random() * 30) + 'px' }
      ).setAlpha(0.15);
      this.tweens.add({
        targets: t,
        y: t.y + (Math.random() - 0.5) * 50,
        duration: 4000 + Math.random() * 3000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut'
      });
    }
  }

  createTitle(x, y) {
    // Shadow
    this.add.text(x + 4, y + 4, 'MYSTERY', {
      fontSize: '82px', fontStyle: 'bold italic', color: '#000000'
    }).setOrigin(0.5).setAlpha(0.6);
    this.add.text(x + 4, y + 76, 'DEFINITION', {
      fontSize: '72px', fontStyle: 'bold italic', color: '#000000'
    }).setOrigin(0.5).setAlpha(0.6);

    // Main
    const main1 = this.add.text(x, y, 'MYSTERY', {
      fontSize: '82px', fontStyle: 'bold italic', color: '#ffffff',
      stroke: '#ffb938', strokeThickness: 4
    }).setOrigin(0.5);
    const main2 = this.add.text(x, y + 72, 'DEFINITION', {
      fontSize: '72px', fontStyle: 'bold italic', color: '#ffb938',
      stroke: '#ffffff', strokeThickness: 2
    }).setOrigin(0.5);

    this.tweens.add({
      targets: [main1, main2],
      scale: { from: 0.8, to: 1 },
      duration: 700,
      ease: 'Back.out'
    });
  }

  createInstructions(x, y) {
    const box = this.add.graphics();
    box.fillStyle(0x10141e, 0.8);
    box.fillRoundedRect(x - 300, y - 80, 600, 160, 14);
    box.lineStyle(2, 0xffb938, 0.6);
    box.strokeRoundedRect(x - 300, y - 80, 600, 160, 14);

    this.add.text(x, y - 55, '🔍  HOW TO PLAY', {
      fontSize: '16px', color: '#ffb938', letterSpacing: 4, fontStyle: 'bold'
    }).setOrigin(0.5);

    const lines = [
      '• Read the definition clue',
      '• Pick one of 4 words below',
      '• Wrong guesses reveal parts of the mystery image',
      '• Faster = higher score. 10 questions total.'
    ];
    lines.forEach((line, i) => {
      this.add.text(x - 260, y - 20 + i * 24, line, {
        fontSize: '16px', color: '#ffffff'
      }).setOrigin(0, 0.5).setAlpha(0.9);
    });
  }

  createStartButton(x, y) {
    const btn = this.add.rectangle(x, y, 320, 76, 0xffb938)
      .setStrokeStyle(4, 0xffffff)
      .setInteractive({ useHandCursor: true });
    const txt = this.add.text(x, y, '🎯  START INVESTIGATION', {
      fontSize: '22px', fontStyle: 'bold', color: '#10141e'
    }).setOrigin(0.5);

    this.tweens.add({
      targets: [btn, txt],
      scale: { from: 1, to: 1.05 },
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut'
    });

    btn.on('pointerover', () => {
      btn.setFillStyle(0xffd27a);
    });
    btn.on('pointerout', () => {
      btn.setFillStyle(0xffb938);
    });
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(400);
      this.time.delayedCall(400, () => this.scene.start('GameScene'));
    });
  }
}
