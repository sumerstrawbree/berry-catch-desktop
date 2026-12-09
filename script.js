/* VARIABLES */
let backgroundImg;
let dayBackgroundImg;
let nightBackgroundImg;
let fallingObjectImg;
let rottenStrawberryImg;

// BOOK COVER BONUS ASSETS
let bookCoverImages = [];
let bookCoverFiles = ["BBB.png", "GU.png", "MCGU.png", "OLY.png"];
let bookBonus = null;
let nextBookDropTime = 0;
let bookBonusAnimation = false;
let bookBonusAnimationStartTime = 0;
let bookBonusAnimationX = 0;
let bookBonusAnimationY = 0;
let bookBonusMessage = "";

let characterImages = [];

let characterNames = [
  "The Bully",
  "Mya",
  "Sumer Strawbree",
  "EJJ",
  "Hamster Buddy"
];

let characterFiles = [
  "bully.png",
  "Mya.png",
  "SumerStrawbree.png",
  "EJJ.png",
  "HamsterBuddy.png"
];

let selectedCharacter = 2;
let selectedDifficulty = "medium";

let catcher;
let fallingObject;
let rottenStrawberry;

let score = 0;
let lives = 5;

let highScore = 0;
let highScoreStorageKey = "berryCatchHighScore";

let comboStreak = 0;
let comboBonus = false;
let comboBonusStartTime = 0;
let comboBonusX = 0;
let comboBonusY = 0;

let gameState = "start";

let loadingStartTime;
let preparationStartTime;

let loadingDuration = 3000;
let preparationDuration = 3000;

let strawberrySpeed = 3;
let rottenSpeed = 3;

let plusOne = false;
let minusOne = false;

let plusOneX = 0;
let plusOneY = 0;
let minusOneX = 0;
let minusOneY = 0;

let animationStartTime = 0;
let affirmation = "";

let minimumBerryDistance = 110;

let lastFreshX = null;
let lastRottenX = null;

let pauseStartTime = 0;

let gameTimeLimit = 90;
let remainingTime = 90;
let timerLastUpdate = 0;
let gameOverReason = "lives";

let currentBackgroundMode = "day";
let targetBackgroundMode = "day";
let backgroundTransitionStart = 0;
let backgroundTransitionDuration = 2000;
let backgroundTransitioning = false;

// PREVENT DOUBLE INPUT FROM MOUSE
let lastPointerActionTime = 0;


/* NON-BLOCKING ASSET LOADING */
function loadGameImage(path) {
  return loadImage(
    path,
    function () {
      // Image loaded successfully.
    },
    function (error) {
      console.warn("Could not load image: " + path, error);
    }
  );
}

function loadGameAssets() {
  // Load assets after the canvas is created. This keeps the home screen
  // available even if an image is missing or takes a long time to load.
  backgroundImg = loadGameImage("assets/background.png");

  dayBackgroundImg = loadGameImage("assets/Day.png");
  nightBackgroundImg = loadGameImage("assets/Night.png");

  fallingObjectImg = loadGameImage("assets/Strawberry.png");
  rottenStrawberryImg = loadGameImage("assets/Rottenstrawberry.png");

  for (let i = 0; i < bookCoverFiles.length; i++) {
    bookCoverImages[i] = loadGameImage("assets/" + bookCoverFiles[i]);
  }

  for (let i = 0; i < characterFiles.length; i++) {
    characterImages[i] = loadGameImage("assets/" + characterFiles[i]);
  }
}


/* SETUP */
function setup() {
  createCanvas(400, 400);
  loadGameAssets();

  textAlign(CENTER, CENTER);
  imageMode(CENTER);

  loadHighScore();

  catcher = {
    x: width / 2,
    y: height - 65,
    w: 100,
    h: 120,
    speed: 3
  };

  fallingObject = {
    x: 100,
    y: -40,
    w: 40,
    h: 40,
    speed: 3
  };

  rottenStrawberry = {
    x: 300,
    y: -200,
    w: 45,
    h: 45,
    speed: 3
  };

  resetFreshStrawberry();
  resetRottenStrawberry();
}


/* HIGH SCORE SYSTEM */
function loadHighScore() {
  try {
    let savedScore = localStorage.getItem(highScoreStorageKey);

    if (savedScore !== null) {
      highScore = Number(savedScore) || 0;
    }
  } catch (error) {
    highScore = 0;
  }
}


function updateHighScore() {
  if (score > highScore) {
    highScore = score;

    try {
      localStorage.setItem(
        highScoreStorageKey,
        highScore.toString()
      );
    } catch (error) {
      // The game can still run if browser storage is unavailable.
    }
  }
}


function addPoints(points) {
  score += points;
  updateHighScore();
}


/* DRAW */
function draw() {
  imageMode(CORNER);

  if (gameState === "playing") {
    updateBackgroundTransition();
    drawGameplayBackground();

  } else if (gameState === "paused") {
    if (backgroundImg) {
      image(backgroundImg, 0, 0, width, height);
    } else {
      background(255, 240, 246);
    }

  } else {
    if (backgroundImg) {
      image(backgroundImg, 0, 0, width, height);
    } else {
      background(255, 240, 246);
    }
  }

  imageMode(CENTER);

  if (gameState === "start") {
    drawStartScreen();

  } else if (gameState === "characterSelect") {
    drawCharacterSelectScreen();

  } else if (gameState === "difficultySelect") {
    drawDifficultySelectScreen();

  } else if (gameState === "instructions") {
    drawInstructionsScreen();

  } else if (gameState === "loading") {
    drawLoadingScreen();

  } else if (gameState === "preparation") {
    drawPreparationScreen();

  } else if (gameState === "playing") {
    playGame();

  } else if (gameState === "paused") {
    drawPauseScreen();

  } else if (gameState === "gameover") {
    drawGameOverScreen();
  }
}


/* DAY/NIGHT BACKGROUND SYSTEM */
function updateBackgroundTransition() {
  let cycle = floor(score / 30);
  let desiredBackground = cycle % 2 === 0 ? "day" : "night";

  if (
    desiredBackground !== targetBackgroundMode &&
    !backgroundTransitioning
  ) {
    targetBackgroundMode = desiredBackground;
    backgroundTransitionStart = millis();
    backgroundTransitioning = true;
  }

  if (backgroundTransitioning) {
    let elapsed = millis() - backgroundTransitionStart;

    if (elapsed >= backgroundTransitionDuration) {
      currentBackgroundMode = targetBackgroundMode;
      backgroundTransitioning = false;
    }
  }
}


function drawGameplayBackground() {
  let currentImage =
    currentBackgroundMode === "day"
      ? dayBackgroundImg
      : nightBackgroundImg;

  let targetImage =
    targetBackgroundMode === "day"
      ? dayBackgroundImg
      : nightBackgroundImg;

  if (currentImage) {
    tint(255, 255);
    image(currentImage, 0, 0, width, height);
  }

  if (backgroundTransitioning) {
    let elapsed = millis() - backgroundTransitionStart;

    let progress = constrain(
      elapsed / backgroundTransitionDuration,
      0,
      1
    );

    let smoothProgress = progress * progress * (3 - 2 * progress);

    if (targetImage) {
      tint(255, smoothProgress * 255);
      image(targetImage, 0, 0, width, height);
      noTint();
    }
  }

  noTint();
}


/* HOME SCREEN */
function drawStartScreen() {
  fill(255, 245, 250);
  noStroke();
  rect(15, 65, 370, 285, 20);

  textFont("Fredoka");
  textStyle(BOLD);
  textSize(35);
  fill("#d93670");
  text("Sumer Strawbree's", width / 2, 145);

  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(27);
  fill("#9e5270");
  text("Berry Catch", width / 2, 190);

  textSize(14);
  fill("#754b5c");
  text("Catch the fresh strawberries!", width / 2, 235);
  text("Avoid the rotten ones!", width / 2, 257);

  textFont("Fredoka");
  textStyle(BOLD);
  textSize(16);
  fill("#d93670");
  text("PERSONAL BEST: " + highScore, width / 2, 282);

  fill("#e85d8c");
  rect(115, 305, 170, 43, 15);

  textFont("Fredoka");
  textStyle(BOLD);
  textSize(19);
  fill("white");
  text("START", width / 2, 327);
}


/* CHARACTER SELECTION SCREEN */
function drawCharacterSelectScreen() {
  fill(255, 245, 250);
  noStroke();
  rect(8, 15, 384, 370, 20);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(25);
  text("Choose Your Character", width / 2, 52);

  // Five cards fit evenly across the 400px game canvas.
  let cardWidth = 70;
  let cardHeight = 195;
  let cardY = 105;
  let gap = 7;
  let startX = 11;

  for (let i = 0; i < characterImages.length; i++) {
    let cardX = startX + i * (cardWidth + gap);

    if (selectedCharacter === i) {
      stroke("#e85d8c");
      strokeWeight(3);
      fill("#ffe0eb");
    } else {
      stroke("#f3b5ca");
      strokeWeight(1);
      fill("#fffafd");
    }

    rect(cardX, cardY, cardWidth, cardHeight, 10);

    if (characterImages[i]) {
      image(
        characterImages[i],
        cardX + cardWidth / 2,
        cardY + 72,
        62,
        86
      );
    }

    noStroke();
    fill("#754b5c");
    textFont("Quicksand");
    textStyle(BOLD);
    textSize(9);

    let labelLines = {
      "The Bully": ["The", "Bully"],
      "Mya": ["Mya"],
      "Sumer Strawbree": ["Sumer", "Strawbree"],
      "EJJ": ["EJJ"],
      "Hamster Buddy": ["Hamster", "Buddy"]
    }[characterNames[i]] || [characterNames[i]];

    if (labelLines.length === 1) {
      text(labelLines[0], cardX + cardWidth / 2, cardY + 145);
    } else {
      text(labelLines[0], cardX + cardWidth / 2, cardY + 139);
      text(labelLines[1], cardX + cardWidth / 2, cardY + 153);
    }

    if (selectedCharacter === i) {
      fill("#d93670");
      textFont("Fredoka");
      textSize(10);
      text("SELECTED", cardX + cardWidth / 2, cardY + 179);
    }
  }

  noStroke();
  fill("#e85d8c");
  rect(115, 325, 170, 43, 15);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(19);
  text("NEXT", width / 2, 347);
}


/* DIFFICULTY SELECTION SCREEN */
function drawDifficultySelectScreen() {
  fill(255, 245, 250);
  noStroke();
  rect(25, 20, 350, 365, 20);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(27);
  textAlign(CENTER, CENTER);
  text("Choose Your Difficulty", width / 2, 65);

  let difficulties = [
    {
      name: "EASY",
      description: "Slower strawberries",
      y: 115,
      color: "#86bd91"
    },
    {
      name: "MEDIUM",
      description: "Moderate speed",
      y: 190,
      color: "#e9a45f"
    },
    {
      name: "HARD",
      description: "Faster strawberries",
      y: 265,
      color: "#e5788e"
    }
  ];

  for (let i = 0; i < difficulties.length; i++) {
    let difficulty = difficulties[i];

    let isSelected =
      selectedDifficulty === difficulty.name.toLowerCase();

    if (isSelected) {
      stroke("#d93670");
      strokeWeight(3);
    } else {
      stroke("#f3b5ca");
      strokeWeight(1);
    }

    fill(difficulty.color);
    rect(65, difficulty.y, 270, 60, 12);

    noStroke();

    fill("white");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(19);
    textAlign(CENTER, CENTER);
    text(difficulty.name, width / 2, difficulty.y + 17);

    fill("white");
    textFont("Quicksand");
    textStyle(NORMAL);
    textSize(12);
    text(
      difficulty.description,
      width / 2,
      difficulty.y + 37
    );

    if (isSelected) {
      fill("white");
      textFont("Fredoka");
      textStyle(BOLD);
      textSize(10);
      text(
        "✓ SELECTED",
        width / 2,
        difficulty.y + 52
      );
    }
  }

  noStroke();
  fill("#e85d8c");
  rect(115, 345, 170, 38, 12);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(18);
  textAlign(CENTER, CENTER);
  text("PLAY", width / 2, 364);
}
