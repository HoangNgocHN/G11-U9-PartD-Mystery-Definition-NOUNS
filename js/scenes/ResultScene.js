/* ============================================
   RESULT SCENE — End screen with stars
   ============================================ */

class ResultScene extends Phaser.Scene {
  constructor() { super({ key: 'ResultScene' }); }

  init(data) {
    this.score = data.score || 0;
    this.firstTry = data.firstTry || 0;
    this.results = data.results || [];
  }

  create() {
    const W = GAME_CONFIG.width;
    const H = GAME_CONFIG.height;

    this.createBackground();
    this.cameras.main.fadeIn(500);

    // Title
    this.createTitle(W / 2, 90);

    // Stars
    const stars = this.calculateStars();
    this.drawStars(W / 2, 200, stars);

    // Stats panel
    this.drawStatsPanel(W / 2, 400);

    // Buttons
    this.drawPlayAgainButton(W / 2 - 140, 680);
    this.drawMenuButton(W / 2 + 140, 680);

    if (stars === 3) this.launchConfetti();
  }

  createBackground() {
    const W = GAME_CONFIG.width;
    const H = GAME_CONFIG.height;

    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0e1a);

    // Spotlight
    const spot = this.add.graphics();
    spot.fillStyle(0xffb938, 0.08);
    spot.fillCircle(W / 2, H / 2, 500);

    // Floating decorations
    for (let i = 0; i < 15; i++) {
      const t = this.add.text(
        Math.random() * W, Math.random() * H,
        ['🔍', '💡', '⭐', '🏆'][Math.floor(Math.random() * 4)],
        { fontSize: (20 + Math.random() * 20) + 'px' }
      ).setAlpha(0.1);
      this.tweens.add({
        targets: t,
        y: t.y - 30,
        duration: 3000 + Math.random() * 2000,
        yoyo: true,
        repeat: -1
      });
    }
  }

  createTitle(x, y) {
    this.add.text(x + 4, y + 4, 'CASE CLOSED', {
      fontSize: '56px', fontStyle: 'bold italic', color: '#000'
    }).setOrigin(0.5).setAlpha(0.6);

    const main = this.add.text(x, y, 'CASE CLOSED', {
      fontSize: '56px', fontStyle: 'bold italic', color: '#ffb938',
      stroke: '#ffffff', strokeThickness: 2
    }).setOrigin(0.5);

    this.tweens.add({
      targets: main,
      scale: { from: 0.5, to: 1 },
      duration: 700,
      ease: 'Back.out'
    });
  }

  calculateStars() {
    const max = GAME_CONFIG.totalQuestions * GAME_CONFIG.scoring.firstTry;
    if (this.score >= max * 0.8) return 3;
    if (this.score >= max * 0.5) return 2;
    if (this.score >= max * 0.2) return 1;
    return 0;
  }

  drawStars(x, y, count) {
    const offsets = [-130, 0, 130];

    offsets.forEach((ox, i) => {
      const sx = x + ox;
      const filled = i < count;

      const star = this.add.star(sx, y, 5, 28, 60,
        filled ? 0xffb938 : 0x333333
      ).setStrokeStyle(3, filled ? 0xffffff : 0x666666);

      star.setScale(0);
      this.tweens.add({
        targets: star,
        scale: 1,
        duration: 500,
        delay: 400 + i * 250,
        ease: 'Back.out',
        onComplete: () => {
          if (filled) {
            this.sparkleBurst(sx, y);
            this.tweens.add({
              targets: star,
              angle: { from: -15, to: 15 },
              duration: 2500,
              yoyo: true, repeat: -1,
              ease: 'Sine.inOut'
            });
          }
        }
      });
    });
  }

  sparkleBurst(x, y) {
    for (let i = 0; i < 15; i++) {
      const angle = (i / 15) * Math.PI * 2;
      const p = this.add.image(x, y, 'particle').setTint(0xffb938).setScale(0.5);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * 80,
        y: y + Math.sin(angle) * 80,
        scale: 0, alpha: 0,
        duration: 800,
        onComplete: () => p.destroy()
      });
    }
  }

  drawStatsPanel(x, y) {
    const card = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(0x1a2032, 0.9);
    bg.fillRoundedRect(-340, -110, 680, 220, 16);
    bg.lineStyle(3, 0xffb938, 0.9);
    bg.strokeRoundedRect(-340, -110, 680, 220, 16);
    card.add(bg);

    const maxScore = GAME_CONFIG.totalQuestions * GAME_CONFIG.scoring.firstTry;
    const accuracy = this.results.length > 0
      ? Math.round((this.firstTry / this.results.length) * 100)
      : 0;

    const totalWrong = this.results.reduce((sum, r) => sum + (r.attempts - 1), 0);

    const rows = [
      ['🎯 FINAL SCORE',  this.score + ' / ' + maxScore, '#ffb938'],
      ['✨ FIRST TRY',    this.firstTry + ' / ' + this.results.length, '#10b981'],
      ['📊 ACCURACY',     accuracy + '%', '#60a5fa'],
      ['❌ WRONG GUESSES', totalWrong.toString(), '#ef4444']
    ];

    rows.forEach((row, i) => {
      const col = i % 2;
      const rowIdx = Math.floor(i / 2);
      const rx = col === 0 ? -170 : 170;
      const ry = -60 + rowIdx * 70;

      card.add(this.add.text(rx, ry, row[0], {
        fontSize: '14px', color: '#ffd27a', letterSpacing: 2
      }).setOrigin(0.5));

      card.add(this.add.text(rx, ry + 28, row[1], {
        fontSize: '26px', fontStyle: 'bold', color: row[2],
        stroke: '#000', strokeThickness: 2
      }).setOrigin(0.5));
    });

    card.setScale(0);
    this.tweens.add({
      targets: card, scale: 1, duration: 500,
      delay: 1200, ease: 'Back.out'
    });
  }

  drawPlayAgainButton(x, y) {
    const btn = this.add.rectangle(x, y, 240, 60, 0xffb938)
      .setStrokeStyle(3, 0xffffff)
      .setInteractive({ useHandCursor: true });
    const txt = this.add.text(x, y, '🔄  PLAY AGAIN', {
      fontSize: '20px', fontStyle: 'bold', color: '#10141e'
    }).setOrigin(0.5);

    btn.on('pointerover', () => {
      btn.setFillStyle(0xffd27a);
      this.tweens.add({ targets: [btn, txt], scale: 1.05, duration: 120 });
    });
    btn.on('pointerout', () => {
      btn.setFillStyle(0xffb938);
      this.tweens.add({ targets: [btn, txt], scale: 1, duration: 120 });
    });
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(300);
      this.time.delayedCall(300, () => this.scene.start('GameScene'));
    });
  }

  drawMenuButton(x, y) {
    const btn = this.add.rectangle(x, y, 240, 60, 0x1a2032)
      .setStrokeStyle(3, 0xffb938)
      .setInteractive({ useHandCursor: true });
    const txt = this.add.text(x, y, '🏠  MAIN MENU', {
      fontSize: '20px', fontStyle: 'bold', color: '#ffb938'
    }).setOrigin(0.5);

    btn.on('pointerover', () => {
      btn.setFillStyle(0x252b3d);
      this.tweens.add({ targets: [btn, txt], scale: 1.05, duration: 120 });
    });
    btn.on('pointerout', () => {
      btn.setFillStyle(0x1a2032);
      this.tweens.add({ targets: [btn, txt], scale: 1, duration: 120 });
    });
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(300);
      this.time.delayedCall(300, () => this.scene.start('MenuScene'));
    });
  }

  launchConfetti() {
    const W = GAME_CONFIG.width;
    const colors = [0xffb938, 0xffd27a, 0x10b981, 0x60a5fa, 0xef4444];

    for (let i = 0; i < 80; i++) {
      this.time.delayedCall(i * 40, () => {
        const x = Phaser.Math.Between(0, W);
        const p = this.add.rectangle(x, -20,
          Phaser.Math.Between(6, 12), Phaser.Math.Between(6, 12),
          Phaser.Utils.Array.GetRandom(colors));
        p.setAngle(Phaser.Math.Between(0, 360));

        this.tweens.add({
          targets: p,
          y: GAME_CONFIG.height + 30,
          angle: '+=' + Phaser.Math.Between(180, 720),
          duration: Phaser.Math.Between(2000, 4000),
          ease: 'Cubic.in',
          onComplete: () => p.destroy()
        });
      });
    }
  }
}
