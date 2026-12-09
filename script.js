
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
let booksDroppedThisRound = 0;
let maximumBookDrops = 2;

// Randomized book cover selection and drop schedule
let randomizedBookCoverIndexes = [];
let bookDropSchedule = [];
let gameStartTime = 0;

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
  "Bully.png",
  "Mya.png",
  "SumerStrawbree.png",
  "EJJ.png",
  "HamsterBuddy.png"
];

let selectedCharacter = 2;
let selectedDifficulty = "easy";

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

// DESKTOP KEYBOARD CONTROLS
let gameCanvas;
let movingLeft = false;
let movingRight = false;

// PREVENT DOUBLE INPUT FROM MOUSE
let lastPointerActionTime = 0;


/* NON-BLOCKING ASSET LOADING */
function loadGameImage(path) {
  return loadImage(
    path,
    function () {
      console.log("Image loaded: " + path);
    },
    function (error) {
      console.warn("Could not load image: " + path, error);
    }
  );
}


function loadGameAssets() {
  backgroundImg = loadGameImage("assets/background.png");

  dayBackgroundImg = loadGameImage("assets/Day.png");
  nightBackgroundImg = loadGameImage("assets/Night.png");

  fallingObjectImg = loadGameImage("assets/Strawberry.png");
  rottenStrawberryImg = loadGameImage("assets/Rottenstrawberry.png");

  for (let i = 0; i < bookCoverFiles.length; i++) {
    bookCoverImages[i] = loadGameImage(
      "assets/" + bookCoverFiles[i]
    );
  }

  for (let i = 0; i < characterFiles.length; i++) {
    characterImages[i] = loadGameImage(
      "assets/" + characterFiles[i]
    );
  }
}


/* PRELOAD ALL GAME ASSETS */
function preload() {
  loadGameAssets();
}


/* SETUP */
function setup() {
  gameCanvas = createCanvas(400, 400);

  gameCanvas.elt.setAttribute("tabindex", "0");
  gameCanvas.elt.focus();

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


/* BACK BUTTON */
function drawBackButton() {
  fill("#c77b9b");
  noStroke();
  rect(15, 15, 72, 30, 9);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(13);
  textAlign(CENTER, CENTER);
  text("← BACK", 51, 30);
}


function isBackButtonVisible() {
  return [
    "characterSelect",
    "difficultySelect",
    "instructions",
    "loading",
    "preparation",
    "paused",
    "gameover"
  ].includes(gameState);
}


function goBack() {
  if (gameState === "characterSelect") {
    gameState = "start";

  } else if (gameState === "difficultySelect") {
    gameState = "characterSelect";

  } else if (gameState === "instructions") {
    gameState = "difficultySelect";

  } else if (gameState === "loading" || gameState === "preparation") {
    gameState = "instructions";

  } else if (gameState === "paused") {
    resumeGame();

  } else if (gameState === "gameover") {
    gameState = "instructions";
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

  drawBackButton();

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(25);
  text("Choose Your Character", width / 2, 52);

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

    if (
      characterImages[i] &&
      characterImages[i].width > 0 &&
      characterImages[i].height > 0
    ) {
      drawFittedImage(
        characterImages[i],
        cardX + cardWidth / 2,
        cardY + 72,
        62,
        86
      );
    } else {
      noStroke();
      fill("#f3b5ca");
      textFont("Quicksand");
      textStyle(BOLD);
      textSize(9);
      text("Loading...", cardX + cardWidth / 2, cardY + 72);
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

  drawBackButton();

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


/* PRE-GAME INSTRUCTIONS */
function drawInstructionsScreen() {
  fill(255, 245, 250);
  noStroke();
  rect(22, 28, 356, 344, 20);

  drawBackButton();

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(27);
  text("How to Play", width / 2, 65);

  fill("#754b5c");
  textFont("Quicksand");
  textStyle(BOLD);
  textSize(15);
  text("Goal: Catch as many fresh strawberries", width / 2, 108);
  text("as you can before the time runs out!", width / 2, 130);

  textAlign(LEFT, CENTER);
  textSize(14);
  fill("#35a85b");
  text("🍓  Fresh strawberry: +1 point", 55, 178);

  fill("#d94b59");
  text("🍂  Rotten strawberry: Lose 1 life", 55, 211);

  fill("#b477d1");
  text("📚  Book cover: +10 bonus points!", 55, 244);

  fill("#754b5c");
  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(12);
  text("Two rare book bonuses appear each round!", 55, 277);
  text("Catch them for extra bonus points!", 55, 294);

  textAlign(CENTER, CENTER);
  fill("#e85d8c");
  rect(105, 320, 190, 40, 14);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(17);
  text("LET'S PLAY!", width / 2, 340);
}


/* APPLY DIFFICULTY */
function applyDifficulty() {
  if (selectedDifficulty === "easy") {
    strawberrySpeed = 3;
    rottenSpeed = 3;

  } else if (selectedDifficulty === "medium") {
    strawberrySpeed = 4;
    rottenSpeed = 4;

  } else if (selectedDifficulty === "hard") {
    strawberrySpeed = 5;
    rottenSpeed = 5;
  }
}


/* LOADING SCREEN */
function drawLoadingScreen() {
  drawBackButton();

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(30);
  text("Getting Berry Ready...", width / 2, 175);

  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(17);
  fill("#754b5c");
  text("Loading your game!", width / 2, 215);

  let elapsed = millis() - loadingStartTime;
  let progress = constrain(elapsed / loadingDuration, 0, 1);

  noFill();
  stroke("#e9a5bc");
  strokeWeight(10);
  rect(85, 260, 230, 12, 10);

  noStroke();
  fill("#e85d8c");
  rect(85, 260, 230 * progress, 12, 10);

  if (elapsed >= loadingDuration) {
    gameState = "preparation";
    preparationStartTime = millis();
  }
}


/* PREPARATION SCREEN */
function drawPreparationScreen() {
  drawBackButton();

  moveCatcher();
  drawCatcher();

  let elapsed = millis() - preparationStartTime;
  let countdown = ceil((preparationDuration - elapsed) / 1000);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(27);
  text("Get Ready!", width / 2, 100);

  textFont("Quicksand");
  textStyle(BOLD);
  textSize(20);
  fill("white");

  if (countdown > 0) {
    text(countdown, width / 2, 145);
  }

  if (elapsed >= preparationDuration) {
    remainingTime = gameTimeLimit;
    timerLastUpdate = millis();

    // Start the 90-second gameplay timer.
    gameStartTime = millis();

    // Exactly two book drops are scheduled for this round.
    // The first appears between 18 and 35 seconds.
    // The second appears between 55 and 75 seconds.
    bookDropSchedule = [
      random(18000, 35000),
      random(55000, 75000)
    ];

    // Randomize the two book covers for this round.
    // The two selected covers will be different.
    randomizedBookCoverIndexes = shuffle([0, 1, 2, 3]);

    booksDroppedThisRound = 0;
    bookBonus = null;

    gameState = "playing";
  }
}


/* FIT IMAGE WITHOUT DISTORTING IT */
function drawFittedImage(img, x, y, maxWidth, maxHeight) {
  if (!img || img.width <= 0 || img.height <= 0) {
    return;
  }

  let scale = min(
    maxWidth / img.width,
    maxHeight / img.height
  );

  let displayWidth = img.width * scale;
  let displayHeight = img.height * scale;

  image(
    img,
    x,
    y,
    displayWidth,
    displayHeight
  );
}


/* DRAW SELECTED CHARACTER */
function drawCatcher() {
  let selectedImage = characterImages[selectedCharacter];

  if (
    selectedImage &&
    selectedImage.width > 0 &&
    selectedImage.height > 0
  ) {
    drawFittedImage(
      selectedImage,
      catcher.x,
      catcher.y,
      115,
      catcher.h
    );
  }
}


/* UPDATE GAME TIMER */
function updateGameTimer() {
  let currentTime = millis();
  let elapsed = currentTime - timerLastUpdate;

  timerLastUpdate = currentTime;

  remainingTime -= elapsed / 1000;
  remainingTime = max(0, remainingTime);

  if (remainingTime <= 0) {
    remainingTime = 0;
    gameOverReason = "time";
    gameState = "gameover";
  }
}


/* TIMER DISPLAY */
function drawGameTimer() {
  let displayedTime = ceil(remainingTime);

  let minutes = floor(displayedTime / 60);
  let seconds = displayedTime % 60;

  let formattedTime =
    minutes + ":" + (seconds < 10 ? "0" : "") + seconds;

  fill(255, 245, 250);
  noStroke();
  rect(175, 8, 75, 34, 10);

  if (displayedTime <= 15) {
    fill("#e53950");
  } else {
    fill("#d93670");
  }

  textFont("Fredoka");
  textStyle(BOLD);
  textSize(17);
  textAlign(CENTER, CENTER);
  text(formattedTime, 212, 25);
}


/* PAUSE BUTTON */
function drawPauseButton() {
  fill("#c77b9b");
  noStroke();
  rect(320, 8, 72, 34, 10);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(14);
  text("PAUSE", 356, 25);
}


/* MAIN GAME */
function playGame() {
  updateGameTimer();

  if (gameState !== "playing") {
    return;
  }

  moveCatcher();

  fallingObject.y += fallingObject.speed;
  rottenStrawberry.y += rottenStrawberry.speed;

  drawCatcher();

  if (fallingObjectImg) {
    image(
      fallingObjectImg,
      fallingObject.x,
      fallingObject.y,
      fallingObject.w,
      fallingObject.h
    );
  }

  if (rottenStrawberryImg) {
    image(
      rottenStrawberryImg,
      rottenStrawberry.x,
      rottenStrawberry.y,
      rottenStrawberry.w,
      rottenStrawberry.h
    );
  }

  // Draw and update the two rare book bonuses.
  updateBookBonus();

  if (isColliding(catcher, fallingObject)) {
    addPoints(1);

    comboStreak++;

    plusOne = true;
    plusOneX = fallingObject.x;
    plusOneY = fallingObject.y;
    animationStartTime = millis();

    if (comboStreak % 5 === 0) {
      addPoints(5);

      comboBonus = true;
      comboBonusStartTime = millis();
      comboBonusX = fallingObject.x;
      comboBonusY = fallingObject.y;

      affirmation = random([
        "You're doing amazing!",
        "Keep shining!",
        "You've got this!",
        "You are berry special!",
        "Believe in yourself!",
        "Keep growing!"
      ]);
    }

    resetFreshStrawberry();
  }

  if (isColliding(catcher, rottenStrawberry)) {
    loseLife(rottenStrawberry.x, rottenStrawberry.y);

    comboStreak = 0;

    resetRottenStrawberry();
  }

  if (fallingObject.y - fallingObject.h / 2 > height) {
    loseLife(fallingObject.x, height - 15);

    comboStreak = 0;

    resetFreshStrawberry();
  }

  if (rottenStrawberry.y - rottenStrawberry.h / 2 > height) {
    resetRottenStrawberry();
  }

  drawScoreboard();
  drawAnimations();
  drawComboBonus();
  drawBookBonusAnimation();

  if (affirmation !== "") {
    fill("white");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(16);
    textAlign(CENTER, CENTER);
    text(affirmation, width / 2, 105);
  }

  drawGameTimer();
  drawPauseButton();

  if (lives <= 0) {
    gameOverReason = "lives";
    gameState = "gameover";
  }
}


/* PAUSE MENU */
function drawPauseScreen() {
  fill(70, 30, 50, 150);
  noStroke();
  rect(0, 0, width, height);

  fill(255, 245, 250);
  rect(45, 65, 310, 270, 20);

  drawBackButton();

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(35);
  text("PAUSED", width / 2, 110);

  fill("#754b5c");
  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(15);
  text("Take a break!", width / 2, 150);

  textFont("Fredoka");
  textStyle(BOLD);
  textSize(18);
  fill("#d93670");
  text("TIME LEFT: " + ceil(remainingTime) + "s", width / 2, 170);

  fill("#e85d8c");
  rect(105, 195, 190, 45);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(19);
  text("RESUME", width / 2, 218);

  fill("#c77b9b");
  rect(105, 250, 190, 45);

  fill("white");
  textSize(19);
  text("RESTART", width / 2, 273);

  fill("#754b5c");
  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(12);
  text("Press P to resume", width / 2, 315);
}


/* KEYBOARD CONTROLS */
function keyPressed() {
  if (keyCode === LEFT_ARROW) {
    movingLeft = true;
    return false;
  }

  if (keyCode === RIGHT_ARROW) {
    movingRight = true;
    return false;
  }

  if (key === "p" || key === "P") {
    if (gameState === "playing") {
      pauseGame();

    } else if (gameState === "paused") {
      resumeGame();
    }
  }
}


function keyReleased() {
  if (keyCode === LEFT_ARROW) {
    movingLeft = false;
    return false;
  }

  if (keyCode === RIGHT_ARROW) {
    movingRight = false;
    return false;
  }
}


/* PAUSE AND RESUME */
function pauseGame() {
  if (gameState !== "playing") {
    return;
  }

  movingLeft = false;
  movingRight = false;

  pauseStartTime = millis();
  gameState = "paused";
}


function resumeGame() {
  if (gameState !== "paused") {
    return;
  }

  let pausedDuration = millis() - pauseStartTime;

  if (backgroundTransitioning) {
    backgroundTransitionStart += pausedDuration;
  }

  animationStartTime += pausedDuration;
  comboBonusStartTime += pausedDuration;
  bookBonusAnimationStartTime += pausedDuration;

  // Keep the book schedule paused too.
  if (gameStartTime > 0) {
    gameStartTime += pausedDuration;
  }

  timerLastUpdate = millis();

  movingLeft = false;
  movingRight = false;

  gameState = "playing";

  if (gameCanvas && gameCanvas.elt) {
    gameCanvas.elt.focus();
  }
}


/* PLAYER MOVEMENT */
function moveCatcher() {
  if (!catcher) {
    return;
  }

  if (movingLeft) {
    catcher.x -= catcher.speed;
  }

  if (movingRight) {
    catcher.x += catcher.speed;
  }

  catcher.x = constrain(
    catcher.x,
    catcher.w / 2,
    width - catcher.w / 2
  );
}


/* COMBO BONUS ANIMATION */
function drawComboBonus() {
  let elapsed = millis() - comboBonusStartTime;

  if (comboBonus && elapsed < 1100) {
    fill("#ffd700");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(22);

    text(
      "+5 COMBO BONUS!",
      comboBonusX,
      comboBonusY - elapsed / 25
    );

  } else {
    comboBonus = false;
  }
}


/* COLLISION DETECTION */
function isColliding(character, berry) {
  let characterLeft = character.x - character.w / 2;
  let characterRight = character.x + character.w / 2;
  let characterTop = character.y - character.h / 2;
  let characterBottom = character.y + character.h / 2;

  let berryLeft = berry.x - berry.w / 2;
  let berryRight = berry.x + berry.w / 2;
  let berryTop = berry.y - berry.h / 2;
  let berryBottom = berry.y + berry.h / 2;

  return (
    characterLeft < berryRight &&
    characterRight > berryLeft &&
    characterTop < berryBottom &&
    characterBottom > berryTop
  );
}


/* RANDOMIZED STRAWBERRY POSITION */
function getSeparatedX(otherX, previousX) {
  let newX;
  let attempts = 0;

  do {
    newX = random(30, width - 30);
    attempts++;

  } while (
    (
      abs(newX - otherX) < minimumBerryDistance ||
      (
        previousX !== null &&
        abs(newX - previousX) < 70
      )
    ) &&
    attempts < 100
  );

  return newX;
}


function resetFreshStrawberry() {
  let previousX = lastFreshX;

  lastFreshX = fallingObject.x;

  fallingObject.x = getSeparatedX(
    rottenStrawberry.x,
    previousX
  );

  fallingObject.y = -random(60, 260);

  fallingObject.speed = random(
    strawberrySpeed * 0.80,
    strawberrySpeed * 1.25
  );
}


function resetRottenStrawberry() {
  let previousX = lastRottenX;

  lastRottenX = rottenStrawberry.x;

  rottenStrawberry.x = getSeparatedX(
    fallingObject.x,
    previousX
  );

  rottenStrawberry.y = -random(180, 500);

  rottenStrawberry.speed = random(
    rottenSpeed * 0.80,
    rottenSpeed * 1.25
  );
}


/* LIFE SYSTEM */
function loseLife(x, y) {
  lives--;

  minusOne = true;
  minusOneX = x;
  minusOneY = y;

  animationStartTime = millis();
}


/* SCOREBOARD */
function drawScoreboard() {
  fill("white");
  noStroke();
  rect(8, 8, 145, 68, 10);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(14);
  textAlign(LEFT, CENTER);

  text("Score: " + score, 17, 22);
  text("Lives: " + lives, 17, 41);

  let comboProgress = comboStreak % 5;
  let catchesUntilBonus = 5 - comboProgress;

  textSize(12);

  if (comboStreak > 0) {
    text(
      "Combo: " + comboStreak + " | Next bonus: " + catchesUntilBonus,
      17,
      61
    );
  } else {
    text("Combo: 0 | Next bonus: 5", 17, 61);
  }

  textAlign(CENTER, CENTER);
}


/* +1 AND -1 ANIMATIONS */
function drawAnimations() {
  let elapsed = millis() - animationStartTime;

  if (plusOne && elapsed < 900) {
    fill("#35a85b");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(24);
    text("+1", plusOneX, plusOneY - elapsed / 30);

  } else {
    plusOne = false;
  }

  if (minusOne && elapsed < 900) {
    fill("#e53950");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(24);
    text("-1", minusOneX, minusOneY - elapsed / 30);

  } else {
    minusOne = false;
  }
}


/* GAME OVER SCREEN */
function drawGameOverScreen() {
  fill(255, 245, 250);
  noStroke();
  rect(35, 45, 330, 315, 20);

  drawBackButton();

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(35);
  text("Game Over!", width / 2, 88);

  textFont("Quicksand");
  textStyle(BOLD);
  textSize(21);
  fill("#754b5c");
  text("Final Score: " + score, width / 2, 137);

  textFont("Fredoka");
  textStyle(BOLD);
  textSize(18);
  fill("#d93670");
  text("PERSONAL BEST: " + highScore, width / 2, 175);

  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(15);
  fill("#754b5c");

  if (gameOverReason === "time") {
    text("Time's up!", width / 2, 205);
  } else {
    text("You used all your lives!", width / 2, 205);
  }

  fill("#e85d8c");
  rect(105, 230, 190, 42, 15);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(18);
  text("TRY AGAIN", width / 2, 251);

  fill("#c77b9b");
  rect(75, 285, 250, 42, 15);

  fill("white");
  textSize(17);
  text("CHANGE CHARACTER", width / 2, 306);
}


/* SHARED MOUSE AND TOUCH CONTROLS */
function handlePointerPress(pointerX, pointerY) {
  if (millis() - lastPointerActionTime < 250) {
    return;
  }

  lastPointerActionTime = millis();

  // BACK BUTTON
  if (
    isBackButtonVisible() &&
    pointerX > 15 &&
    pointerX < 87 &&
    pointerY > 15 &&
    pointerY < 45
  ) {
    goBack();
    return;
  }

  // HOME SCREEN
  if (gameState === "start") {
    if (
      pointerX > 115 &&
      pointerX < 285 &&
      pointerY > 305 &&
      pointerY < 348
    ) {
      gameState = "characterSelect";
    }
  }

  // CHARACTER SELECTION
  else if (gameState === "characterSelect") {
    let cardY = 105;

    for (let i = 0; i < characterImages.length; i++) {
      let cardX = 11 + i * 77;

      if (
        pointerX > cardX &&
        pointerX < cardX + 70 &&
        pointerY > cardY &&
        pointerY < cardY + 195
      ) {
        selectedCharacter = i;
      }
    }

    if (
      pointerX > 115 &&
      pointerX < 285 &&
      pointerY > 325 &&
      pointerY < 368
    ) {
      gameState = "difficultySelect";
    }
  }

  // DIFFICULTY SELECTION
  else if (gameState === "difficultySelect") {
    if (pointerX > 65 && pointerX < 335) {
      if (pointerY > 115 && pointerY < 175) {
        selectedDifficulty = "easy";

      } else if (pointerY > 190 && pointerY < 250) {
        selectedDifficulty = "medium";

      } else if (pointerY > 265 && pointerY < 325) {
        selectedDifficulty = "hard";
      }
    }

    if (
      pointerX > 115 &&
      pointerX < 285 &&
      pointerY > 345 &&
      pointerY < 383
    ) {
      gameState = "instructions";
    }
  }

  // PRE-GAME INSTRUCTIONS
  else if (gameState === "instructions") {
    if (
      pointerX > 105 &&
      pointerX < 295 &&
      pointerY > 320 &&
      pointerY < 360
    ) {
      startGame();
    }
  }

  // GAMEPLAY PAUSE BUTTON
  else if (gameState === "playing") {
    if (
      pointerX > 320 &&
      pointerX < 392 &&
      pointerY > 8 &&
      pointerY < 42
    ) {
      pauseGame();
    }
  }

  // PAUSE MENU BUTTONS
  else if (gameState === "paused") {
    if (
      pointerX > 105 &&
      pointerX < 295 &&
      pointerY > 195 &&
      pointerY < 240
    ) {
      resumeGame();

    } else if (
      pointerX > 105 &&
      pointerX < 295 &&
      pointerY > 250 &&
      pointerY < 295
    ) {
      restartGame();
    }
  }

  // GAME OVER BUTTONS
  else if (gameState === "gameover") {
    if (
      pointerX > 105 &&
      pointerX < 295 &&
      pointerY > 230 &&
      pointerY < 272
    ) {
      restartGame();

    } else if (
      pointerX > 75 &&
      pointerX < 325 &&
      pointerY > 285 &&
      pointerY < 327
    ) {
      gameState = "characterSelect";
    }
  }
}


/* DESKTOP MOUSE INPUT */
function mousePressed() {
  if (gameCanvas && gameCanvas.elt) {
    gameCanvas.elt.focus();
  }

  handlePointerPress(mouseX, mouseY);
  return false;
}


/* START GAME */
function startGame() {
  score = 0;
  lives = 5;
  affirmation = "";

  plusOne = false;
  minusOne = false;
  comboBonus = false;

  bookBonus = null;
  bookBonusAnimation = false;
  bookBonusMessage = "";

  booksDroppedThisRound = 0;
  maximumBookDrops = 2;

  bookDropSchedule = [];
  randomizedBookCoverIndexes = [];
  gameStartTime = 0;

  comboStreak = 0;

  remainingTime = gameTimeLimit;
  timerLastUpdate = 0;

  gameOverReason = "lives";

  movingLeft = false;
  movingRight = false;

  applyDifficulty();

  currentBackgroundMode = "day";
  targetBackgroundMode = "day";
  backgroundTransitioning = false;

  lastFreshX = null;
  lastRottenX = null;

  resetFreshStrawberry();
  resetRottenStrawberry();

  catcher.x = width / 2;

  gameState = "loading";
  loadingStartTime = millis();

  if (gameCanvas && gameCanvas.elt) {
    gameCanvas.elt.focus();
  }
}


/* RESTART GAME */
function restartGame() {
  startGame();
}


/* CREATE A BOOK */
function spawnBookBonus() {
  if (booksDroppedThisRound >= maximumBookDrops) {
    return;
  }

  let coverIndex =
    randomizedBookCoverIndexes[booksDroppedThisRound];

  let selectedImage = bookCoverImages[coverIndex];

  bookBonus = {
    x: random(50, width - 50),
    y: -45,
    w: 72,
    h: 90,
    speed: random(2.0, 2.5),
    image: selectedImage,
    title: [
      "Black, Brown and Beautiful",
      "Glow Up",
      "My Career Glow Up",
      "I Am an Olympian"
    ][coverIndex]
  };

  booksDroppedThisRound++;

  console.log(
    "Book spawned: " +
    bookBonus.title +
    ". Total books this round: " +
    booksDroppedThisRound
  );

  if (
    !selectedImage ||
    selectedImage.width <= 0 ||
    selectedImage.height <= 0
  ) {
    console.warn(
      "The book cover image did not load: " +
      bookCoverFiles[coverIndex]
    );
  }
}


/* BOOK COVER BONUS DROP */
function updateBookBonus() {
  let elapsedGameTime = millis() - gameStartTime;

  // Spawn a book only when its randomized time arrives.
  if (
    bookBonus === null &&
    booksDroppedThisRound < maximumBookDrops &&
    elapsedGameTime >= bookDropSchedule[booksDroppedThisRound]
  ) {
    spawnBookBonus();
  }

  if (bookBonus === null) {
    return;
  }

  // Move the book downward.
  bookBonus.y += bookBonus.speed;

  // Draw the actual PNG cover without a rectangle behind it.
  if (
    bookBonus.image &&
    bookBonus.image.width > 0 &&
    bookBonus.image.height > 0
  ) {
    drawFittedImage(
      bookBonus.image,
      bookBonus.x,
      bookBonus.y,
      bookBonus.w,
      bookBonus.h
    );

  } else {
    // Visible fallback only if the PNG could not load.
    push();

    rectMode(CENTER);
    fill("#f7c9dc");
    stroke("#d93670");
    strokeWeight(2);

    rect(
      bookBonus.x,
      bookBonus.y,
      bookBonus.w,
      bookBonus.h,
      5
    );

    noStroke();
    fill("#754b5c");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(12);
    text("BOOK", bookBonus.x, bookBonus.y);

    pop();
  }

  // Catching a book awards 10 points.
  if (isColliding(catcher, bookBonus)) {
    addPoints(10);

    bookBonusAnimation = true;
    bookBonusAnimationStartTime = millis();

    bookBonusAnimationX = bookBonus.x;
    bookBonusAnimationY = bookBonus.y;

    bookBonusMessage = random([
      "BOOK BONUS! +10",
      "A PAGE-TURNING BONUS! +10",
      "KNOWLEDGE IS POWER! +10",
      "GLOW UP BONUS! +10"
    ]);

    bookBonus = null;
    return;
  }

  // Remove books that fall offscreen.
  if (bookBonus.y - bookBonus.h / 2 > height) {
    bookBonus = null;
  }
}


/* BOOK BONUS ANIMATION */
function drawBookBonusAnimation() {
  if (!bookBonusAnimation) {
    return;
  }

  let elapsed = millis() - bookBonusAnimationStartTime;

  if (elapsed < 1100) {
    fill("#a64ac9");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(18);
    text(
      bookBonusMessage,
      bookBonusAnimationX,
      bookBonusAnimationY - elapsed / 24
    );
  } else {
    bookBonusAnimation = false;
  }
}
