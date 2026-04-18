/* ============================================
   MAIN — Phaser game init
   ============================================ */

// HIDPI fix: crisp text on high-DPR screens
(function enableCrispText() {
  const Factory = Phaser.GameObjects.GameObjectFactory.prototype;
  const _origText = Factory.text;
  const resolution = Math.max(2, window.devicePixelRatio || 1);

  Factory.text = function (x, y, text, style) {
    const t = _origText.call(this, x, y, text, style);
    t.setResolution(resolution);
    return t;
  };
})();

const phaserConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: GAME_CONFIG.backgroundColor,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_CONFIG.width,
    height: GAME_CONFIG.height
  },
  scene: [BootScene, MenuScene, GameScene, ResultScene]
};

window.addEventListener('load', () => {
  new Phaser.Game(phaserConfig);
});
