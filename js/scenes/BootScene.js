/* ============================================
   BOOT SCENE — Create reusable textures
   ============================================ */

class BootScene extends Phaser.Scene {
  constructor() { super({ key: 'BootScene' }); }

  preload() {
    this.createChoiceTextures();
    this.createTileTexture();
    this.createParticleTexture();
  }

  create() {
    this.scene.start('MenuScene');
  }

  createChoiceTextures() {
    const C = GAME_CONFIG.colors;
    const W = 420;
    const H = 80;

    this.makeChoice('choiceNormal',   W, H, C.choiceBg,    C.gold,    0.6);
    this.makeChoice('choiceHover',    W, H, C.choiceHover, C.gold,    1);
    this.makeChoice('choiceCorrect',  W, H, C.green,       0xffffff,  1);
    this.makeChoice('choiceWrong',    W, H, C.red,         0xffffff,  1);
    this.makeChoice('choiceDisabled', W, H, 0x1a1d2a,      0x555555,  0.4);
  }

  makeChoice(name, width, height, bgColor, borderColor, borderOpacity) {
    const g = this.add.graphics();
    g.fillStyle(bgColor, 0.95);
    g.fillRoundedRect(0, 0, width, height, 14);
    g.lineStyle(2.5, borderColor, borderOpacity);
    g.strokeRoundedRect(0, 0, width, height, 14);
    // Inner highlight (glass)
    g.fillStyle(0xffffff, 0.06);
    g.fillRoundedRect(3, 3, width - 6, height / 2.5, 12);
    g.generateTexture(name, width, height);
    g.destroy();
  }

  createTileTexture() {
    const w = GAME_CONFIG.image.width / GAME_CONFIG.image.tileGridCols;
    const h = GAME_CONFIG.image.height / GAME_CONFIG.image.tileGridRows;

    const g = this.add.graphics();
    // Dark tile with gold border
    g.fillStyle(0x1a1d2a, 1);
    g.fillRect(0, 0, w, h);
    g.lineStyle(2, 0xffb938, 0.6);
    g.strokeRect(1, 1, w - 2, h - 2);
    // Inner "?" mark with gold
    g.fillStyle(0xffb938, 0.2);
    g.fillCircle(w / 2, h / 2, Math.min(w, h) * 0.3);

    g.generateTexture('tile', w, h);
    g.destroy();

    // Also a "?" icon texture for tiles
    const q = this.add.graphics();
    q.fillStyle(0xffb938, 0.35);
    q.generateTexture('tileQuestionmark', w, h);
    q.destroy();
  }

  createParticleTexture() {
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1);
    g.fillCircle(6, 6, 5);
    g.generateTexture('particle', 12, 12);
    g.destroy();
  }
}
