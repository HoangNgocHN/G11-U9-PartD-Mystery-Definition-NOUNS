/* ============================================================
   GAME SCENE — Mystery Definition main gameplay
   ============================================================
   Flow per question:
   1. Show definition (clue) at top
   2. Show hidden image in center (covered with 9 tiles)
   3. Show 4 choice buttons below
   4. User clicks a choice:
      - Correct: flash green, reveal all tiles, +points, next Q
      - Wrong: flash red, reveal 3 tiles, disable that choice
   5. After 10 questions → ResultScene
*/

class GameScene extends Phaser.Scene {
  constructor() { super({ key: 'GameScene' }); }

  init() {
    this.questionIndex = 0;
    this.totalScore = 0;
    this.totalFirstTry = 0;
    this.questionResults = [];  // log each Q for result screen
    this.isQuestionActive = false;
  }

  create() {
    const W = GAME_CONFIG.width;
    const H = GAME_CONFIG.height;

    this.createBackground();
    this.createHUD();
    this.createDefinitionBox();
    this.createImageFrame();
    this.createChoiceButtons();

    this.cameras.main.fadeIn(400);
    this.time.delayedCall(500, () => this.nextQuestion());
  }

  // ========== BACKGROUND ==========
  createBackground() {
    const W = GAME_CONFIG.width;
    const H = GAME_CONFIG.height;

    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0e1a);

    // Grain texture effect via dots
    const grain = this.add.graphics();
    grain.fillStyle(0xffffff, 0.015);
    for (let i = 0; i < 300; i++) {
      grain.fillCircle(Math.random() * W, Math.random() * H, 1);
    }

    // Spotlight in center
    const spot = this.add.graphics();
    spot.fillStyle(0xffb938, 0.04);
    spot.fillCircle(W / 2, H / 2 + 40, 500);
  }

  // ========== HUD ==========
  createHUD() {
    const W = GAME_CONFIG.width;

    // Top-left: question counter
    const leftPanel = this.add.graphics();
    leftPanel.fillStyle(0x10141e, 0.85);
    leftPanel.fillRoundedRect(20, 20, 260, 60, 12);
    leftPanel.lineStyle(2, 0xffb938, 0.7);
    leftPanel.strokeRoundedRect(20, 20, 260, 60, 12);

    this.add.text(40, 35, 'QUESTION', {
      fontSize: '11px', color: '#ffb938', letterSpacing: 3
    });
    this.questionText = this.add.text(40, 52,
      '1 / ' + GAME_CONFIG.totalQuestions, {
      fontSize: '22px', fontStyle: 'bold', color: '#ffffff'
    });

    // Top-right: score
    const rightPanel = this.add.graphics();
    rightPanel.fillStyle(0x10141e, 0.85);
    rightPanel.fillRoundedRect(W - 260, 20, 240, 60, 12);
    rightPanel.lineStyle(2, 0xffb938, 0.7);
    rightPanel.strokeRoundedRect(W - 260, 20, 240, 60, 12);

    this.add.text(W - 240, 35, 'SCORE', {
      fontSize: '11px', color: '#ffb938', letterSpacing: 3
    });
    this.scoreText = this.add.text(W - 240, 52, '0', {
      fontSize: '22px', fontStyle: 'bold', color: '#ffb938',
      stroke: '#000', strokeThickness: 2
    });

    // Center top: attempts indicator (dots)
    this.attemptsContainer = this.add.container(W / 2, 55);
  }

  renderAttempts() {
    this.attemptsContainer.removeAll(true);
    const maxAttempts = 4;
    for (let i = 0; i < maxAttempts; i++) {
      const used = i < this.attemptsUsed;
      const x = (i - (maxAttempts - 1) / 2) * 28;
      const dot = this.add.circle(x, 0, 8,
        used ? 0xef4444 : 0x555555, 1);
      if (!used) dot.setStrokeStyle(2, 0xffb938, 0.8);
      this.attemptsContainer.add(dot);
    }
  }

  // ========== DEFINITION BOX ==========
  createDefinitionBox() {
    const W = GAME_CONFIG.width;

    const panel = this.add.graphics();
    panel.fillStyle(0x1a2032, 0.85);
    panel.fillRoundedRect(W / 2 - 480, 105, 960, 100, 18);
    panel.lineStyle(3, 0xffb938, 0.9);
    panel.strokeRoundedRect(W / 2 - 480, 105, 960, 100, 18);

    this.add.text(W / 2, 125, '🔍  THE CLUE', {
      fontSize: '13px', color: '#ffb938', letterSpacing: 5, fontStyle: 'bold'
    }).setOrigin(0.5);

    this.definitionText = this.add.text(W / 2, 170, '', {
      fontSize: '22px', color: '#ffffff',
      fontStyle: 'italic',
      align: 'center',
      wordWrap: { width: 920 },
      stroke: '#ffb938', strokeThickness: 0.5
    }).setOrigin(0.5);
  }

  // ========== IMAGE FRAME ==========
  createImageFrame() {
    const W = GAME_CONFIG.width;
    const cfg = GAME_CONFIG.image;
    const cx = W / 2;
    const cy = 360;

    // Frame decoration
    const frame = this.add.graphics();
    frame.fillStyle(0x10141e, 1);
    frame.fillRoundedRect(cx - cfg.width / 2 - 8, cy - cfg.height / 2 - 8,
      cfg.width + 16, cfg.height + 16, 12);
    frame.lineStyle(3, 0xffb938, 1);
    frame.strokeRoundedRect(cx - cfg.width / 2 - 8, cy - cfg.height / 2 - 8,
      cfg.width + 16, cfg.height + 16, 12);

    // "MYSTERY IMAGE" label
    this.add.text(cx, cy - cfg.height / 2 - 28, 'MYSTERY IMAGE', {
      fontSize: '12px', color: '#ffb938', letterSpacing: 4, fontStyle: 'bold'
    }).setOrigin(0.5);

    // Container for illustration + tiles
    this.imageCenterX = cx;
    this.imageCenterY = cy;
    this.illustrationContainer = null;
    this.tiles = [];
  }

  // ========== CHOICE BUTTONS (2×2 grid at bottom) ==========
  createChoiceButtons() {
    const W = GAME_CONFIG.width;
    const baseY = 620;
    const colWidth = 440;
    const rowHeight = 90;

    this.choiceButtons = [];
    for (let i = 0; i < 4; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = W / 2 + (col === 0 ? -1 : 1) * colWidth / 2;
      const y = baseY + row * rowHeight;

      const container = this.add.container(x, y);
      const bg = this.add.image(0, 0, 'choiceNormal').setInteractive({ useHandCursor: true });
      const text = this.add.text(0, 0, '', {
        fontSize: '22px', fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#000', strokeThickness: 2,
        align: 'center'
      }).setOrigin(0.5);

      container.add([bg, text]);
      container.bg = bg;
      container.textObj = text;
      container.disabled = false;
      container.choiceIdx = i;

      bg.on('pointerover', () => {
        if (container.disabled || !this.isQuestionActive) return;
        bg.setTexture('choiceHover');
        this.tweens.add({ targets: container, scale: 1.04, duration: 120 });
      });
      bg.on('pointerout', () => {
        if (container.disabled || !this.isQuestionActive) return;
        bg.setTexture('choiceNormal');
        this.tweens.add({ targets: container, scale: 1, duration: 120 });
      });
      bg.on('pointerdown', () => this.onChoiceClicked(container));

      this.choiceButtons.push(container);
    }
  }

  // ========== QUESTION FLOW ==========
  nextQuestion() {
    if (this.questionIndex >= GAME_CONFIG.totalQuestions) {
      this.endGame();
      return;
    }

    this.questionIndex++;
    this.attemptsUsed = 0;
    this.isQuestionActive = true;

    // Update HUD
    this.questionText.setText(this.questionIndex + ' / ' + GAME_CONFIG.totalQuestions);
    this.renderAttempts();

    // Pick new question
    this.currentQuestion = generateQuestion();

    // Show definition with pulse
    this.definitionText.setText(this.currentQuestion.correct.definition);
    this.tweens.add({
      targets: this.definitionText,
      scale: { from: 1.1, to: 1 },
      duration: 400,
      ease: 'Back.out'
    });

    // Build illustration (hidden initially)
    this.buildMysteryImage();

    // Set choice button labels
    this.resetChoiceButtons();
  }

  buildMysteryImage() {
    // Clear previous illustration + tiles
    if (this.illustrationContainer) this.illustrationContainer.destroy();
    this.tiles.forEach(t => t.destroy());
    this.tiles = [];

    // Draw new illustration
    this.illustrationContainer = drawIllustration(
      this,
      this.currentQuestion.correct.word,
      this.imageCenterX,
      this.imageCenterY,
      GAME_CONFIG.image.width,
      GAME_CONFIG.image.height
    );

    // Create tiles covering it
    const cfg = GAME_CONFIG.image;
    const tileW = cfg.width / cfg.tileGridCols;
    const tileH = cfg.height / cfg.tileGridRows;
    const startX = this.imageCenterX - cfg.width / 2;
    const startY = this.imageCenterY - cfg.height / 2;

    for (let r = 0; r < cfg.tileGridRows; r++) {
      for (let c = 0; c < cfg.tileGridCols; c++) {
        const tx = startX + c * tileW + tileW / 2;
        const ty = startY + r * tileH + tileH / 2;
        const tile = this.add.image(tx, ty, 'tile');

        // Add "?" text on each tile
        const qmark = this.add.text(tx, ty, '?', {
          fontSize: '48px', fontStyle: 'bold',
          color: '#ffb938',
          alpha: 0.5
        }).setOrigin(0.5).setAlpha(0.5);

        tile.qmark = qmark;
        tile.revealed = false;
        this.tiles.push(tile);
      }
    }

    // Shuffle tiles for random reveal order
    Phaser.Utils.Array.Shuffle(this.tiles);
  }

  resetChoiceButtons() {
    this.choiceButtons.forEach((btn, i) => {
      const choice = this.currentQuestion.choices[i];
      btn.textObj.setText(choice.word);
      btn.word = choice.word;
      btn.bg.setTexture('choiceNormal');
      btn.disabled = false;
      btn.setAlpha(1);
      btn.setScale(1);

      // Fly-in animation
      btn.setAlpha(0);
      this.tweens.add({
        targets: btn,
        alpha: 1,
        y: '-=0',
        duration: 300,
        delay: i * 80,
        ease: 'Back.out'
      });
    });
  }

  // ========== CHOICE HANDLERS ==========
  onChoiceClicked(container) {
    if (!this.isQuestionActive || container.disabled) return;

    this.attemptsUsed++;
    this.renderAttempts();

    const isCorrect = container.word === this.currentQuestion.correct.word;

    if (isCorrect) {
      this.handleCorrect(container);
    } else {
      this.handleWrong(container);
    }
  }

  handleCorrect(container) {
    this.isQuestionActive = false;

    // Flash green
    container.bg.setTexture('choiceCorrect');

    // Disable all other buttons
    this.choiceButtons.forEach(btn => {
      if (btn !== container) btn.disabled = true;
    });

    // Reveal all remaining tiles
    this.revealAllTiles();

    // Calculate score
    const scoreMap = GAME_CONFIG.scoring;
    const points = [scoreMap.firstTry, scoreMap.secondTry,
                    scoreMap.thirdTry, scoreMap.fourthTry][this.attemptsUsed - 1];
    this.totalScore += points;
    if (this.attemptsUsed === 1) this.totalFirstTry++;

    this.updateScoreUI();
    this.showFloatingText(container.x, container.y - 50,
      '+' + points + ' pts', '#10b981', 32);

    // Correct burst
    this.burstParticles(container.x, container.y, 0x10b981);

    // Log result
    this.questionResults.push({
      word: this.currentQuestion.correct.word,
      attempts: this.attemptsUsed,
      points
    });

    // Next question after delay
    this.time.delayedCall(2000, () => this.nextQuestion());
  }

  handleWrong(container) {
    // Flash red
    container.bg.setTexture('choiceWrong');

    // Shake
    this.tweens.add({
      targets: container,
      x: { from: container.x - 10, to: container.x },
      duration: 70,
      yoyo: true,
      repeat: 3
    });

    this.cameras.main.shake(200, 0.004);

    // Reveal tiles
    this.revealSomeTiles(GAME_CONFIG.image.tilesRevealedPerWrong);

    // Disable this choice
    this.time.delayedCall(600, () => {
      container.bg.setTexture('choiceDisabled');
      container.disabled = true;
      container.setAlpha(0.5);
    });

    this.showFloatingText(container.x, container.y - 40, 'WRONG', '#ef4444', 24);
  }

  // ========== TILE REVEAL ==========
  revealSomeTiles(count) {
    const unrevealed = this.tiles.filter(t => !t.revealed);
    const toReveal = unrevealed.slice(0, count);

    toReveal.forEach((tile, i) => {
      tile.revealed = true;
      this.tweens.add({
        targets: [tile, tile.qmark],
        alpha: 0,
        scale: 0,
        angle: (Math.random() - 0.5) * 180,
        duration: GAME_CONFIG.anim.tileRevealDuration,
        delay: i * 80,
        ease: 'Back.in',
        onComplete: () => {
          tile.destroy();
          tile.qmark.destroy();
        }
      });
    });
  }

  revealAllTiles() {
    const unrevealed = this.tiles.filter(t => !t.revealed);
    unrevealed.forEach((tile, i) => {
      tile.revealed = true;
      this.tweens.add({
        targets: [tile, tile.qmark],
        alpha: 0,
        scale: 0,
        angle: (Math.random() - 0.5) * 180,
        duration: 500,
        delay: i * 50,
        ease: 'Back.in',
        onComplete: () => {
          tile.destroy();
          tile.qmark.destroy();
        }
      });
    });

    // Pulse illustration
    if (this.illustrationContainer) {
      this.tweens.add({
        targets: this.illustrationContainer,
        scale: { from: 1, to: 1.05 },
        duration: 400,
        yoyo: true,
        ease: 'Sine.inOut'
      });
    }
  }

  // ========== UI UPDATES ==========
  updateScoreUI() {
    this.scoreText.setText(this.totalScore.toString());
    this.tweens.add({
      targets: this.scoreText,
      scale: { from: 1.3, to: 1 },
      duration: 250
    });
  }

  // ========== FX ==========
  burstParticles(x, y, color) {
    for (let i = 0; i < 25; i++) {
      const angle = (i / 25) * Math.PI * 2;
      const dist = 40 + Math.random() * 60;
      const p = this.add.image(x, y, 'particle').setTint(color).setScale(0.7);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        scale: 0, alpha: 0,
        duration: 700,
        ease: 'Cubic.out',
        onComplete: () => p.destroy()
      });
    }
  }

  showFloatingText(x, y, text, color, size) {
    const t = this.add.text(x, y, text, {
      fontSize: (size || 24) + 'px',
      fontStyle: 'bold', color: color,
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(100);

    this.tweens.add({
      targets: t,
      y: y - 60, alpha: 0,
      duration: 1000, ease: 'Cubic.out',
      onComplete: () => t.destroy()
    });
  }

  // ========== END GAME ==========
  endGame() {
    this.cameras.main.fadeOut(500);
    this.time.delayedCall(500, () => {
      this.scene.start('ResultScene', {
        score: this.totalScore,
        firstTry: this.totalFirstTry,
        results: this.questionResults
      });
    });
  }
}
