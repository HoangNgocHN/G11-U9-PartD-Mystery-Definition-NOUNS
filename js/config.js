/* ============================================
   GAME CONFIG
   ============================================ */

const GAME_CONFIG = {
  width: 1280,
  height: 760,
  backgroundColor: '#10141e',

  // Game flow
  totalQuestions: 10,
  choicesPerQuestion: 4,

  // Image + tiles
  image: {
    width: 420,
    height: 280,
    tileGridCols: 3,
    tileGridRows: 3,
    tilesRevealedPerWrong: 3   // 3 tiles revealed per wrong answer
  },

  // Scoring per question (max 4 attempts since 4 choices)
  scoring: {
    firstTry:   100,
    secondTry:  60,
    thirdTry:   30,
    fourthTry:  10
  },

  // Colors (Phaser hex)
  colors: {
    gold:      0xffb938,
    goldSoft:  0xffd27a,
    ink:       0x10141e,
    inkMid:    0x1a2032,
    accent:    0xff4d6b,
    mint:      0x7fffd4,
    green:     0x10b981,
    red:       0xef4444,
    purple:    0x8b5cf6,
    choiceBg:  0x252b3d,
    choiceHover: 0x334050
  },

  // Animation
  anim: {
    tileRevealDuration: 500,
    correctFlashDuration: 600,
    wrongShakeDuration: 400
  }
};
