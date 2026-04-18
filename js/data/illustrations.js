/* ============================================================
   ILLUSTRATIONS — Emoji-composition clue images per word
   ============================================================
   Mỗi từ có 1 "mystery image" gồm:
   - bgColor:  màu nền gradient (hex, 0x...)
   - accent:   màu accent/glow
   - emojis:   mảng emoji compose hình
   - scene:    optional — type of background decoration
*/

const ILLUSTRATIONS = {
  'sites': {
    bgColor: 0x1e3a8a, accent: 0x00d4ff,
    emojis: ['🌐', '📱', '💻'],
    scene: 'grid'
  },
  'entertainment': {
    bgColor: 0x7c2d92, accent: 0xfbbf24,
    emojis: ['🎬', '🎮', '🎵'],
    scene: 'spotlight'
  },
  'risks': {
    bgColor: 0x7f1d1d, accent: 0xfbbf24,
    emojis: ['⚠️', '💀', '❗'],
    scene: 'warning'
  },
  'comments': {
    bgColor: 0x1e40af, accent: 0x60a5fa,
    emojis: ['💬', '💭', '📝'],
    scene: 'bubbles'
  },
  'images': {
    bgColor: 0x064e3b, accent: 0x34d399,
    emojis: ['🖼️', '📸', '🎨'],
    scene: 'frames'
  },
  'clothes': {
    bgColor: 0x831843, accent: 0xf9a8d4,
    emojis: ['👕', '👖', '👗'],
    scene: 'wardrobe'
  },
  'society': {
    bgColor: 0x365314, accent: 0xbef264,
    emojis: ['👥', '🏙️', '🌍'],
    scene: 'city'
  },
  'identities': {
    bgColor: 0x3730a3, accent: 0xa5b4fc,
    emojis: ['🆔', '👤', '🪪'],
    scene: 'passport'
  },
  'body shaming': {
    bgColor: 0x9f1239, accent: 0xfda4af,
    emojis: ['👤', '❌', '💬'],
    scene: 'crossed'
  },
  'cyberbullying': {
    bgColor: 0x991b1b, accent: 0xff4d6b,
    emojis: ['📱', '💢', '😢'],
    scene: 'attack'
  },
  'social media': {
    bgColor: 0x6b21a8, accent: 0xe9d5ff,
    emojis: ['📱', '❤️', '💬'],
    scene: 'feed'
  },
  'influencers': {
    bgColor: 0xa16207, accent: 0xfde047,
    emojis: ['👑', '📹', '✨'],
    scene: 'spotlight'
  },
  'harmful content': {
    bgColor: 0x450a0a, accent: 0xdc2626,
    emojis: ['⚠️', '📱', '☠️'],
    scene: 'danger'
  },
  'social networks': {
    bgColor: 0x075985, accent: 0x38bdf8,
    emojis: ['🕸️', '👥', '🔗'],
    scene: 'network'
  },
  'essential role': {
    bgColor: 0x854d0e, accent: 0xfbbf24,
    emojis: ['⭐', '🔑', '💼'],
    scene: 'spotlight'
  },
  'social media users': {
    bgColor: 0x5b21b6, accent: 0xc4b5fd,
    emojis: ['👥', '📱', '😄'],
    scene: 'crowd'
  }
};

/**
 * Vẽ illustration lên graphics object tại (x, y) với width/height cho trước.
 * Dùng trong Phaser scene — return container chứa toàn bộ image.
 */
function drawIllustration(scene, word, x, y, width, height) {
  const data = ILLUSTRATIONS[word] || {
    bgColor: 0x333, accent: 0xfff, emojis: ['❓']
  };

  const container = scene.add.container(x, y);

  // --- Background gradient (2 layer: dark base + accent glow center) ---
  const bg = scene.add.graphics();
  bg.fillStyle(data.bgColor, 1);
  bg.fillRoundedRect(-width / 2, -height / 2, width, height, 16);

  // Radial-ish glow via overlapping circles
  bg.fillStyle(data.accent, 0.3);
  bg.fillCircle(0, 0, width * 0.35);
  bg.fillStyle(data.accent, 0.18);
  bg.fillCircle(0, 0, width * 0.5);

  // Border
  bg.lineStyle(3, data.accent, 0.8);
  bg.strokeRoundedRect(-width / 2, -height / 2, width, height, 16);
  container.add(bg);

  // --- Decorative scene details based on scene type ---
  drawScene(scene, container, data.scene, data.accent, width, height);

  // --- Emojis arranged in center ---
  const emojis = data.emojis;
  const emojiSize = Math.min(width / (emojis.length + 1), 90);
  const totalWidth = emojis.length * emojiSize * 1.1;
  const startX = -totalWidth / 2 + emojiSize / 2;

  emojis.forEach((emoji, i) => {
    const emojiX = startX + i * emojiSize * 1.1;
    const text = scene.add.text(emojiX, -10, emoji, {
      fontSize: emojiSize + 'px'
    }).setOrigin(0.5);
    container.add(text);
  });

  // --- Word label at bottom ---
  const label = scene.add.text(0, height / 2 - 28, word.toUpperCase(), {
    fontSize: '26px',
    fontStyle: 'bold',
    color: '#ffffff',
    stroke: '#000',
    strokeThickness: 3,
    letterSpacing: 2
  }).setOrigin(0.5);
  container.add(label);

  return container;
}

/**
 * Vẽ decorative elements theo loại scene.
 */
function drawScene(scene, container, sceneType, accent, width, height) {
  const g = scene.add.graphics();
  const halfW = width / 2;
  const halfH = height / 2;

  switch (sceneType) {
    case 'grid':
      // Grid lines in background
      g.lineStyle(1, accent, 0.2);
      for (let x = -halfW; x <= halfW; x += 30) {
        g.beginPath(); g.moveTo(x, -halfH); g.lineTo(x, halfH); g.strokePath();
      }
      for (let y = -halfH; y <= halfH; y += 30) {
        g.beginPath(); g.moveTo(-halfW, y); g.lineTo(halfW, y); g.strokePath();
      }
      break;

    case 'spotlight':
      // Rays from top
      g.fillStyle(accent, 0.1);
      for (let i = 0; i < 6; i++) {
        const angle = -Math.PI / 2 + (i - 2.5) * 0.2;
        const x1 = 0, y1 = -halfH;
        const x2 = Math.cos(angle) * halfW * 2;
        const y2 = Math.sin(angle) * halfH * 2;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2 - 20, y2);
        g.lineTo(x2 + 20, y2);
        g.closePath();
        g.fillPath();
      }
      break;

    case 'bubbles':
      g.fillStyle(accent, 0.25);
      for (let i = 0; i < 8; i++) {
        const bx = (Math.random() - 0.5) * width * 0.8;
        const by = (Math.random() - 0.5) * height * 0.7;
        const r = 10 + Math.random() * 20;
        g.fillCircle(bx, by, r);
      }
      break;

    case 'warning':
      // Yellow stripes in corners
      g.fillStyle(0xfbbf24, 0.15);
      for (let i = -halfW; i < halfW; i += 40) {
        g.fillTriangle(i, -halfH, i + 20, -halfH, i + 10, -halfH + 15);
      }
      break;

    case 'attack':
    case 'danger':
      // Spiky red slashes
      g.lineStyle(2, accent, 0.4);
      for (let i = 0; i < 5; i++) {
        const sx = (Math.random() - 0.5) * width;
        const sy = (Math.random() - 0.5) * height;
        const len = 40 + Math.random() * 30;
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo(sx + len, sy + len * 0.3);
        g.strokePath();
      }
      break;

    case 'network':
      // Connected nodes
      const nodes = [];
      for (let i = 0; i < 8; i++) {
        nodes.push({
          x: (Math.random() - 0.5) * width * 0.8,
          y: (Math.random() - 0.5) * height * 0.7
        });
      }
      g.lineStyle(1, accent, 0.3);
      nodes.forEach((n, i) => {
        nodes.slice(i + 1).forEach(m => {
          if (Math.random() > 0.6) {
            g.beginPath();
            g.moveTo(n.x, n.y);
            g.lineTo(m.x, m.y);
            g.strokePath();
          }
        });
      });
      g.fillStyle(accent, 0.6);
      nodes.forEach(n => g.fillCircle(n.x, n.y, 4));
      break;

    case 'feed':
      // Stacked "post" rectangles
      g.fillStyle(accent, 0.15);
      for (let i = 0; i < 3; i++) {
        const ry = -halfH + 40 + i * 35;
        g.fillRoundedRect(-halfW + 30 + i * 8, ry, width - 80 - i * 16, 25, 6);
      }
      break;

    default:
      // Default decoration: soft dots
      g.fillStyle(accent, 0.15);
      for (let i = 0; i < 10; i++) {
        const dx = (Math.random() - 0.5) * width * 0.9;
        const dy = (Math.random() - 0.5) * height * 0.9;
        g.fillCircle(dx, dy, 3 + Math.random() * 4);
      }
  }

  container.add(g);
}
