/* VARIABLES */
let enterButton;
let a1Button;
let a2Button;
let b1Button;
let b2Button;
let c1Button;
let c2Button;
let reviveButton;
let challengeRestartButton;
let bossMenuButton;
let screen = 0;
let particles = [];
let playerX;
let lives = 3;
let challengeStartedAt = 0;
let challengeDuration = 15000;
let lastHitAt = 0;
let jumpHeight = 0;
let jumpVelocity = 0;
let toneOscillator;
let spikeOscillator;
let backgroundMusic;
let audioEnabled = false;
let musicLoopDuration = 0;
let bombs = [];
let bossRound = 0;
let bossDots = [];
let bossPhase = "collecting";
let bossPhaseStartedAt = 0;
let bossBombY = -80;
let bossFlashAlpha = 0;
let bossDefeated = false;
let bossAttacks = [];
let nextBossAttackAt = 0;
const guardRoomSpikes = [
  { x: 180, state: "idle", nextAt: 0, warningUntil: 0, raisedAt: 0, hit: false },
  { x: 420, state: "idle", nextAt: 0, warningUntil: 0, raisedAt: 0, hit: false }
];
let shakeUntil = 0;
let reviveCharges = 0;
let challengePausedAt = 0;
let bombImage;
let bombFallSound;
let bombExplosionSound;
const bombWarningDuration = 950;
const explosionDuration = 460;
const bombRespawnDelay = 700;

function preload() {
  bombImage = loadImage("assets/falling-bomb.png");
  bombFallSound = loadSound("assets/undertale-bomb-fall.mp3");
  bombExplosionSound = loadSound("assets/undertale-bomb-explosion.mp3");
  backgroundMusic = loadSound("assets/background-music.mp3");
}

/* SETUP RUNS ONCE */
function setup() {
  createCanvas(600, 400);
  bombFallSound.playMode("sustain");
  bombExplosionSound.playMode("sustain");
  backgroundMusic.setVolume(0.25);
  bombFallSound.setVolume(0.42);
  bombExplosionSound.setVolume(0.52);
  musicLoopDuration = findMusicLoopDuration();
  textAlign(CENTER, CENTER);
  textSize(20);
  noStroke();

  // Create buttons
  enterButton = {
    x: 300,
    y: 300,
    w: 100,
    h: 50,
    text: "Enter"
  };

  a1Button = {
    x: 200,
    y: 300,
    w: 100,
    h: 50,
    text: "Old door"
  };

  a2Button = {
    x: 400,
    y: 300,
    w: 100,
    h: 50,
    text: "Dark hall"
  };

  b1Button = {
    x: 200,
    y: 300,
    w: 100,
    h: 50,
    text: "Sneak"
  };

  b2Button = {
    x: 400,
    y: 300,
    w: 100,
    h: 50,
    text: "Give up"
  };

   c1Button = {
    x: 200,
    y: 300,
    w: 100,
    h: 50,
    text: "Back door"
  };

  c2Button = {
    x: 400,
    y: 300,
    w: 100,
    h: 50,
    text: "Explore"
  };

  reviveButton = {
    x: 490,
    y: 28,
    w: 160,
    h: 34,
    text: "Revive [R] x3"
  };

  challengeRestartButton = {
    x: 400,
    y: 300,
    w: 130,
    h: 50,
    text: "Try Again"
  };

  bossMenuButton = {
    x: 300,
    y: 310,
    w: 190,
    h: 48,
    text: "Continue Battle"
  };

  playerX = width / 2;
  for (let i = 0; i < 28; i++) {
    particles.push({
      x: random(width),
      y: random(height),
      vx: random(-0.25, 0.25),
      vy: random(-0.6, -0.1),
      life: 255,
      color: [170, 150, 110],
      ambient: true
    });
  }
}

/* DRAW LOOP REPEATS */
function draw() {
  if (audioEnabled && !backgroundMusic.isPlaying()) {
    startBackgroundMusic();
  }

  push();
  if (millis() < shakeUntil) {
    translate(random(-7, 7), random(-6, 6));
  }
  drawBrickBackground();
  updateParticles();

  // Display the correct screen
  if (screen == 0) {
    showScreen0();
  } else if (screen == 1) {
    showScreen1();
  } else if (screen == 2) {
    showScreen2();
  } else if (screen == 3) {
    showScreen3();
  } else if (screen == 4) {
    showScreen4();
  } else if (screen == 5) { // End Game Screen
    showScreen5();
  } else if (screen == 6) {
    drawChallenge(1);
  } else if (screen == 7) {
    showScreen7();
  } else if (screen == 8) {
    drawChallenge(2);
  } else if (screen == 9) {
    showScreen9();
  } else if (screen === 10) {
    drawBossBattle();
  } else if (screen === 11) {
    drawBossMenu();
  } else {
    text("Error");
  }
  drawParticles();
  if (screen === 10 && bossFlashAlpha > 0) {
    rectMode(CORNER);
    noStroke();
    fill(255, bossFlashAlpha);
    rect(0, 0, width, height);
  }
  if (screen === 10 && bossPhase === "explosion") {
    drawBossExplosion(millis() - bossPhaseStartedAt);
  }
  pop();
}

/* DRAW BRICK BACKGROUND */
function drawBrickBackground() {
  const brickWidth = 100;
  const brickHeight = 40;
  const mortarWidth = 5;
  const brickColors = [
    [78, 82, 84],
    [91, 95, 97],
    [68, 72, 74]
  ];

  background(35, 38, 40);
  rectMode(CORNER);
  noStroke();

  for (let row = 0; row * brickHeight < height; row++) {
    const offset = row % 2 === 0 ? 0 : -brickWidth / 2;

    for (let col = -1; col * brickWidth < width; col++) {
      fill(brickColors[(row + col + 3) % 3]);
      rect(
        offset + col * brickWidth + mortarWidth / 2,
        row * brickHeight + mortarWidth / 2,
        brickWidth - mortarWidth,
        brickHeight - mortarWidth,
        3
      );
    }
  }

  const flameSize = 9 + sin(frameCount * 0.12) * 2;
  for (const torchX of [35, width - 35]) {
    fill(25, 20, 18);
    rect(torchX - 7, 62, 14, 34, 3);
    fill(235, 113, 42, 170);
    ellipse(torchX, 57, flameSize + 10, flameSize + 15);
    fill(255, 190, 83, 220);
    ellipse(torchX, 59, flameSize / 2, flameSize);
  }
}

/* MOUSE CLICK DETECTION */
function mousePressed() {
  startAudio();

  // Screen 0 -> Screen 1
  if (screen == 0) {
    if (buttonClicked(enterButton)) {
      screen = 1;
      playTone(440);
      mixButtonPositions(a1Button, a2Button);
    }
  }

  // Choose a passage or walk into the trap.
  else if (screen == 1) {
    if (buttonClicked(a1Button)) {
      screen = 2;
      playTone(520);
      mixButtonPositions(b1Button, b2Button);
    } else if (buttonClicked(a2Button)) {
      screen = 4;
      playTone(150);
    }
  }

  // Sneak past the guard or retreat.
  else if (screen == 2) {
    if (buttonClicked(b1Button)) {
      startChallenge(1);
    } else if (buttonClicked(b2Button)) {
      screen = 4;
      playTone(150);
    }
  }
  
  // Escape immediately or take the watchtower challenge.
  else if (screen == 3) {
    if (buttonClicked(c1Button)) {
      screen = 5;
      playTone(660);
      spawnBurst(width / 2, height / 2, [255, 215, 120], 35);
    } else if (buttonClicked(c2Button)) {
      startChallenge(2);
    }
  }

  else if (screen === 8 && buttonClicked(reviveButton)) {
    useRevive();
  }

  else if (screen === 9) {
    if (buttonClicked(reviveButton)) {
      useRevive();
    } else if (buttonClicked(challengeRestartButton)) {
      screen = 0;
      enterButton.text = "Enter";
      lives = 3;
      playerX = width / 2;
      playTone(440);
    }
  }

  else if (screen === 11 && buttonClicked(bossMenuButton)) {
    if (bossDefeated) {
      screen = 0;
      enterButton.text = "Enter";
      lives = 3;
      playerX = width / 2;
      bossDefeated = false;
      playTone(440);
    } else {
      screen = 10;
      bossPhase = "recovering";
      bossPhaseStartedAt = millis();
      nextBossAttackAt = millis() + 1800;
      playTone(520);
    }
  }

  // Restart after either ending.
  else if (screen == 4 || screen == 5 || screen == 7) {
    if (buttonClicked(enterButton)) {
      screen = 0;
      enterButton.text = "Enter";
      lives = 3;
      playerX = width / 2;
      bossDefeated = false;
      playTone(440);
    }
  }
}

function keyPressed() {
  if ((screen === 8 || screen === 9) && key.toLowerCase() === "r") {
    useRevive();
    return false;
  }

  if (screen === 3 && key.toLowerCase() === "e") {
    screen = 7;
    startAudio();
    playTone(740);
    spawnBurst(width / 2, height / 2, [150, 220, 255], 45);
    return false;
  }

  if ((screen === 6 || screen === 8 || screen === 10) &&
      (keyCode === 32 || keyCode === UP_ARROW || key.toLowerCase() === "w")) {
    if (jumpHeight === 0 && jumpVelocity === 0) {
      startAudio();
      jumpVelocity = 10;
      playJumpSound();
    }
    return false;
  }
}

function startChallenge(level) {
  screen = level === 1 ? 6 : 8;
  challengeDuration = level === 1 ? 15000 : 18000;
  challengeStartedAt = millis();
  lastHitAt = millis();
  playerX = width / 2;
  jumpHeight = 0;
  jumpVelocity = 0;
  lives = 3;
  reviveCharges = level === 2 ? 3 : 0;
  challengePausedAt = 0;
  if (level === 1) {
    guardRoomSpikes.forEach((spike, index) => {
      spike.state = "idle";
      spike.nextAt = millis() + 700 + index * 1200 + random(0, 500);
      spike.hit = false;
    });
  }
  if (level === 2) {
    reviveButton.x = 490;
    reviveButton.y = 28;
    reviveButton.w = 160;
    reviveButton.h = 34;
  }
  bombs = level === 2 ? createBombWave() : [];
  playTone(level === 1 ? 350 : 500);
}

function startBossBattle() {
  screen = 10;
  bossRound = 0;
  bossDefeated = false;
  lives = 3;
  playerX = width / 2;
  jumpHeight = 0;
  jumpVelocity = 0;
  bossPhase = "collecting";
  bossPhaseStartedAt = millis();
  bossBombY = -80;
  bossFlashAlpha = 0;
  bossDots = createBossDots();
  bossAttacks = [];
  lastHitAt = millis();
  nextBossAttackAt = millis() + 1100;
}

function createBossDots() {
  const positions = [
    [100, 280],
    [300, 270],
    [500, 280]
  ];
  return positions.map(([x, y], index) => ({
    x,
    y,
    baseX: x,
    baseY: y,
    offset: index * TWO_PI / 3,
    collected: false
  }));
}

function createBombWave(startDelay = 0) {
  return Array.from({ length: 6 }, (_, index) =>
    createBomb(60 + index * 96, startDelay + index * 150)
  );
}

function createBomb(x, warningDelay = 0) {
  return {
    x,
    y: -40,
    speed: random(14, 18),
    state: "warning",
    warningUntil: millis() + warningDelay + bombWarningDuration,
    explodedAt: 0,
    hitPlayer: false
  };
}

function startAudio() {
  if (typeof userStartAudio === "function") {
    userStartAudio();
  }
  audioEnabled = true;
  if (!toneOscillator) {
    toneOscillator = new p5.Oscillator("sine");
    toneOscillator.start();
    toneOscillator.amp(0);
  }
  if (!spikeOscillator) {
    spikeOscillator = new p5.Oscillator("triangle");
    spikeOscillator.start();
    spikeOscillator.amp(0);
  }
  startBackgroundMusic();
}

function startBackgroundMusic() {
  if (!backgroundMusic.isPlaying()) {
    backgroundMusic.loop(0, 1, 0.25, 0, musicLoopDuration);
  }
}

function findMusicLoopDuration() {
  const buffer = backgroundMusic.buffer;
  let lastAudibleSample = 0;
  for (let channelIndex = 0; channelIndex < buffer.numberOfChannels; channelIndex++) {
    const channel = buffer.getChannelData(channelIndex);
    for (let sampleIndex = channel.length - 1; sampleIndex > lastAudibleSample; sampleIndex--) {
      if (Math.abs(channel[sampleIndex]) > 0.0001) {
        lastAudibleSample = sampleIndex;
        break;
      }
    }
  }
  return lastAudibleSample / buffer.sampleRate;
}

function playTone(frequency) {
  if (!toneOscillator) return;
  toneOscillator.setType("sine");
  toneOscillator.freq(frequency);
  toneOscillator.amp(0.12, 0.02);
  setTimeout(() => toneOscillator.amp(0, 0.14), 110);
}

function playSpikeWarningSound() {
  if (!spikeOscillator) return;
  spikeOscillator.setType("sine");
  spikeOscillator.freq(760);
  spikeOscillator.amp(0, 0);
  spikeOscillator.amp(0.07, 0.01);
  setTimeout(() => spikeOscillator.amp(0, 0.09), 90);
}

function playSpikePopSound() {
  if (!spikeOscillator) return;
  spikeOscillator.setType("sawtooth");
  spikeOscillator.freq(390);
  spikeOscillator.amp(0, 0);
  spikeOscillator.amp(0.11, 0.01);
  spikeOscillator.freq(135, 0.16);
  setTimeout(() => spikeOscillator.amp(0, 0.14), 160);
}

function playBombFallSound() {
  bombFallSound.play();
}

function useRevive() {
  if (reviveCharges <= 0) return;

  const now = millis();
  if (screen === 9) {
    screen = 8;
    challengeStartedAt += now - challengePausedAt + 1000;
    challengePausedAt = 0;
  } else if (screen === 8 && lives < 3) {
    challengeStartedAt += 1000;
  } else {
    return;
  }

  lives = 3;
  bombs = createBombWave(1000);

  reviveCharges--;
  lastHitAt = now + 1000;
  playTone(880);
  spawnBurst(playerX, 320 - jumpHeight, [120, 235, 190], 22);
}

function playJumpSound() {
  toneOscillator.setType("triangle");
  toneOscillator.freq(360);
  toneOscillator.amp(0.16, 0.01);
  toneOscillator.freq(620, 0.12);
  toneOscillator.amp(0, 0.2);
  setTimeout(() => toneOscillator.setType("sine"), 220);
}

function playExplosionSound() {
  bombExplosionSound.play();
}

function spawnBurst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = random(TWO_PI);
    const speed = random(1, 4);
    particles.push({
      x,
      y,
      vx: cos(angle) * speed,
      vy: sin(angle) * speed,
      life: 255,
      color,
      ambient: false
    });
  }
}

function updateParticles() {
  for (const particle of particles) {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.life -= particle.ambient ? 0.35 : 5;
    if (particle.ambient && particle.life <= 0) {
      particle.x = random(width);
      particle.y = height + random(5, 30);
      particle.life = 255;
    }
  }
  particles = particles.filter((particle) => particle.ambient || particle.life > 0);
}

function drawParticles() {
  noStroke();
  for (const particle of particles) {
    fill(particle.color[0], particle.color[1], particle.color[2], particle.life);
    circle(particle.x, particle.y, particle.ambient ? 3 : 5);
  }
}

function drawChallenge(level) {
  const remaining = Math.max(
    0,
    Math.ceil((challengeDuration - (millis() - challengeStartedAt)) / 1000)
  );
  if (remaining === 0) {
    if (level === 2) {
      startBossBattle();
      return;
    }
    screen = 3;
    mixButtonPositions(c1Button, c2Button);
    playTone(level === 1 ? 620 : 780);
    spawnBurst(width / 2, 300, [255, 205, 105], 30);
    return;
  }

  if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) playerX -= 4.5;
  if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) playerX += 4.5;
  playerX = constrain(playerX, 35, width - 35);

  if (jumpVelocity !== 0 || jumpHeight > 0) {
    jumpHeight = Math.max(0, jumpHeight + jumpVelocity);
    jumpVelocity -= 0.62;
    if (jumpHeight === 0 && jumpVelocity < 0) jumpVelocity = 0;
  }

  stroke(145, 117, 83);
  strokeWeight(3);
  line(24, 350, width - 24, 350);
  noStroke();

  if (level === 1) {
    for (const spike of guardRoomSpikes) {
      const raised = drawGuardSpike(spike);
      if (raised &&
          !spike.hit &&
          jumpHeight < 38 &&
          abs(playerX - spike.x) < 25 &&
          millis() - lastHitAt > 900) {
        spike.hit = true;
        lives--;
        lastHitAt = millis();
        playerX = spike.x < width / 2 ? width - 55 : 55;
        spawnBurst(spike.x, 335, [225, 83, 61], 14);
        playTone(190);
        if (lives <= 0) {
          screen = 4;
          return;
        }
      }
      if (!raised) spike.hit = false;
    }

    const guardX = width / 2 + sin(frameCount * 0.032) * (width / 2 - 45);
    drawGuard(guardX, 321);
    const playerLanding = jumpVelocity < 0 && jumpHeight < 28;
    if ((jumpHeight === 0 || playerLanding) &&
        abs(playerX - guardX) < 34 &&
        millis() - lastHitAt > 900) {
      lives--;
      lastHitAt = millis();
      playerX = guardX < width / 2 ? width - 55 : 55;
      spawnBurst(guardX, 320, [245, 90, 62], 14);
      playTone(190);
      if (lives <= 0) {
        screen = 4;
        return;
      }
    }
  } else if (updateBombs()) {
    return;
  }

  drawPlayer(playerX, 324 - jumpHeight);

  fill(255);
  textSize(20);
  text(level === 1 ? "GUARD ROOM" : "THE WATCHTOWER", width / 2, 45);
  textSize(16);
  text(
    level === 1
      ? "Jump over the popping spikes and dodge the patrolling guard!"
      : "Watch the strike markers! Move or jump before they hit.",
    width / 2,
    78
  );

  fill(255, 218, 150);
  textSize(18);
  text("ESCAPE IN  " + remaining, width / 2, 112);
  textAlign(LEFT, CENTER);
  text("Lives: " + "\u2665 ".repeat(lives), 28, 28);
  textAlign(CENTER, CENTER);
  if (level === 2) {
    reviveButton.x = 490;
    reviveButton.y = 28;
    reviveButton.w = 160;
    reviveButton.h = 34;
    reviveButton.text = "REVIVE [R] x" + reviveCharges;
    drawReviveButton(lives < 3 && reviveCharges > 0);
  }
}

function drawBossBattle() {
  const now = millis();
  const elapsed = now - bossPhaseStartedAt;
  playerX = constrain(playerX, 35, width - 35);
  if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) playerX -= 4.5;
  if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) playerX += 4.5;
  playerX = constrain(playerX, 35, width - 35);

  if (jumpVelocity !== 0 || jumpHeight > 0) {
    jumpHeight = Math.max(0, jumpHeight + jumpVelocity);
    jumpVelocity -= 0.62;
    if (jumpHeight === 0 && jumpVelocity < 0) jumpVelocity = 0;
  }

  stroke(145, 117, 83);
  strokeWeight(3);
  line(24, 350, width - 24, 350);
  noStroke();

  if (bossPhase === "collecting") {
    updateBossDots(elapsed);
    for (const dot of bossDots) {
      if (dot.collected) continue;
      drawBossDot(dot);
      if (dist(playerX, 314 - jumpHeight, dot.x, dot.y) < 27) {
        dot.collected = true;
        playTone(880);
        spawnBurst(dot.x, dot.y, [255, 227, 70], 12);
      }
    }
    if (updateBossAttacks(now)) return;
    if (bossDots.every((dot) => dot.collected)) {
      bossPhase = "bombFall";
      bossPhaseStartedAt = now;
      bossAttacks = [];
      playBombFallSound();
    }
  } else if (bossPhase === "bombFall") {
    bossBombY = lerp(-75, 235, constrain(elapsed / 850, 0, 1));
    if (elapsed >= 850) {
      bossBombY = 235;
      bossPhase = "explosion";
      bossPhaseStartedAt = now;
      shakeUntil = now + 520;
      playExplosionSound();
      spawnBurst(width / 2, 245, [255, 142, 48], 55);
      spawnBurst(width / 2, 245, [255, 230, 120], 35);
    }
  } else if (bossPhase === "explosion") {
    bossFlashAlpha = 255 * constrain(elapsed / 600, 0, 1);
    if (elapsed >= 720) {
      bossPhase = "flashIn";
      bossPhaseStartedAt = now;
    }
  } else if (bossPhase === "flashIn") {
    bossFlashAlpha = 255 * (1 - constrain(elapsed / 850, 0, 1));
    if (elapsed >= 850) {
      bossFlashAlpha = 0;
      bossRound++;
      bossAttacks = [];
      if (bossRound >= 3) {
        bossDefeated = true;
        bossPhase = "knockedOut";
        screen = 11;
        bossMenuButton.text = "Play Again";
        playTone(780);
        spawnBurst(width / 2, 240, [255, 225, 95], 45);
        return;
      }
      bossPhase = "knockedOut";
      bossPhaseStartedAt = now;
    }
  } else if (bossPhase === "knockedOut" && elapsed >= 1700) {
    screen = 11;
    bossMenuButton.text = "Continue Battle";
    return;
  } else if (bossPhase === "recovering" && elapsed >= 900) {
    bossDots = createBossDots();
    bossAttacks = [];
    nextBossAttackAt = now + 1100;
    bossPhase = "collecting";
    bossPhaseStartedAt = now;
  }

  drawBossMonster(now);
  if (bossPhase === "bombFall") {
    drawBomb(width / 2, bossBombY, 128);
  }

  drawPlayer(playerX, 324 - jumpHeight);
  fill(255);
  textSize(20);
  text("THE CASTLE BOSS", width / 2, 43);
  textSize(15);
  text(
    bossPhase === "collecting"
      ? "Collect 3 golden sparks to call down a bomb!"
      : bossPhase === "knockedOut" || bossPhase === "recovering"
        ? "Boss hits: " + bossRound + " / 3"
        : "The bomb is striking!",
    width / 2,
    75
  );
  fill(255, 224, 92);
  textSize(18);
  const collected = bossDots.filter((dot) => dot.collected).length;
  text(
    bossPhase === "collecting"
      ? "SPARKS  " + collected + " / 3"
      : "BOSS HITS  " + bossRound + " / 3",
    width / 2,
    108
  );
  if (bossPhase === "collecting") {
    for (let index = 0; index < bossDots.length; index++) {
      const iconX = width / 2 - 25 + index * 25;
      noStroke();
      fill(bossDots[index].collected ? 100 : 255, bossDots[index].collected ? 100 : 220, 65);
      circle(iconX, 133, bossDots[index].collected ? 10 : 14);
      if (bossDots[index].collected) {
        stroke(255, 250, 190);
        strokeWeight(2);
        line(iconX - 3, 133, iconX - 1, 135);
        line(iconX - 1, 135, iconX + 4, 130);
        noStroke();
      }
    }
  }
  fill(255, 210, 170);
  textSize(14);
  text("Lives: " + "\u2665 ".repeat(lives), width / 2, 160);
  textSize(14);
  fill(230);
  text(
    "Move: A/D or arrow keys    Jump: Space    Dodge the boss attacks!",
    width / 2,
    380
  );
}

function updateBossDots(elapsed) {
  for (let index = 0; index < bossDots.length; index++) {
    const dot = bossDots[index];
    if (dot.collected) continue;

    if (bossRound === 0) {
      dot.x = dot.baseX;
      dot.y = dot.baseY + sin(elapsed * 0.004 + dot.offset) * 8;
    } else if (bossRound === 1) {
      dot.x = dot.baseX + sin(elapsed * 0.0025 + dot.offset) * 70;
      dot.y = dot.baseY + sin(elapsed * 0.004 + dot.offset) * 14;
    } else {
      const progress = (elapsed * 0.00022 + index / 3) % 1;
      const triangleWave = 1 - abs(progress * 2 - 1);
      dot.x = 55 + triangleWave * (width - 110);
      dot.y = 270 + index * 10 + cos(elapsed * 0.003 + dot.offset) * 10;
    }
    dot.x = constrain(dot.x, 55, width - 55);
    dot.y = constrain(dot.y, 245, 305);
  }
}

function updateBossAttacks(now) {
  if (now >= nextBossAttackAt) {
    if (bossRound === 0) {
      bossAttacks.push({
        kind: "drop",
        x: constrain(playerX + random(-45, 45), 55, width - 55),
        y: 145,
        state: "warning",
        warningUntil: now + 650,
        radius: 15,
        hit: false
      });
    } else if (bossRound === 1) {
      const fromLeft = random() < 0.5;
      bossAttacks.push({
        kind: "sweep",
        x: fromLeft ? -20 : width + 20,
        y: random([275, 310]),
        vx: fromLeft ? 4.2 : -4.2,
        radius: 14,
        hit: false
      });
    } else {
      const fromLeft = random() < 0.5;
      const startX = fromLeft ? 0 : width;
      const direction = fromLeft ? 1 : -1;
      for (let index = 0; index < 3; index++) {
        bossAttacks.push({
          kind: "wave",
          x: startX,
          y: 287 + index * 19,
          vx: direction * (3.4 + index * 0.45),
          radius: 12,
          hit: false
        });
      }
    }
    nextBossAttackAt = now + Math.max(1050, 2100 - bossRound * 400);
  }

  for (const attack of bossAttacks) {
    if (attack.state === "warning" && now >= attack.warningUntil) {
      attack.state = "active";
      attack.vy = 4.5;
      playTone(250);
    }

    if (attack.state === "active" || !attack.state) {
      if (attack.kind === "drop") attack.y += attack.vy;
      else attack.x += attack.vx;
    }

    if (attack.kind === "drop" && attack.state === "warning") {
      noFill();
      stroke(255, 90, 62, 180);
      strokeWeight(3);
      ellipse(attack.x, 340, 48 + sin(frameCount * 0.25) * 8, 12);
      noStroke();
    } else {
      noStroke();
      fill(255, 96, 54, 95);
      circle(attack.x, attack.y, attack.radius * 2.6);
      fill(255, attack.kind === "wave" ? 205 : 145, 62);
      circle(attack.x, attack.y, attack.radius * 2);
      fill(255, 238, 170);
      circle(attack.x - 3, attack.y - 3, 5);
    }

    if (!attack.hit &&
        attack.state !== "warning" &&
        dist(playerX, 314 - jumpHeight, attack.x, attack.y) < attack.radius + 12 &&
        now - lastHitAt > 800) {
      attack.hit = true;
      lives--;
      lastHitAt = now;
      playerX = constrain(playerX + (playerX < attack.x ? -55 : 55), 35, width - 35);
      spawnBurst(playerX, 314 - jumpHeight, [255, 94, 58], 18);
      playTone(165);
      if (lives <= 0) {
        screen = 4;
        return true;
      }
    }
  }

  bossAttacks = bossAttacks.filter((attack) =>
    attack.y < height + 40 && attack.x > -50 && attack.x < width + 50
  );
  return false;
}

function drawBossMenu() {
  drawBossMonster(millis(), 135, 245);
  rectMode(CENTER);
  fill(22, 24, 28, 225);
  stroke(205, 182, 123);
  strokeWeight(2);
  rect(410, 270, 340, 190, 12);
  noStroke();
  if (bossDefeated) fill(255, 225, 105);
  else fill(220, 239, 218);
  textSize(23);
  text(bossDefeated ? "BOSS DEFEATED!" : "BOSS KNOCKED OUT!", 410, 218);
  fill(255);
  textSize(16);
  text(
    bossDefeated
      ? "The castle is safe. You defeated the boss!"
      : "Hit " + bossRound + " / 3 complete. The boss is stirring...",
    410,
    255
  );
  bossMenuButton.x = 410;
  bossMenuButton.text = bossDefeated ? "Play Again" : "Continue Battle";
  drawButton(bossMenuButton);
}

function drawBossDot(dot) {
  const pulse = 13 + sin(frameCount * 0.16 + dot.offset) * 3;
  noStroke();
  fill(255, 207, 48, 65);
  circle(dot.x, dot.y, pulse * 2.5);
  fill(255, 225, 66);
  circle(dot.x, dot.y, pulse);
  fill(255, 250, 190);
  circle(dot.x - 3, dot.y - 3, 5);
}

function drawBossMonster(now, centerX = width / 2, centerY = 225) {
  const recovering = bossPhase === "recovering";
  const knockedOut = bossPhase === "knockedOut";
  const recoverProgress = recovering
    ? constrain((now - bossPhaseStartedAt) / 900, 0, 1)
    : 0;
  const fallAngle = knockedOut ? HALF_PI : recovering ? HALF_PI * (1 - recoverProgress) : 0;
  const bob = knockedOut ? 0 : sin(now * 0.004 + bossRound) * 5;
  const colors = [
    [118, 63, 155],
    [166, 68, 56],
    [48, 124, 129]
  ];
  const colorIndex = bossPhase === "knockedOut"
    ? Math.max(0, bossRound - 1) % colors.length
    : bossRound % colors.length;
  const color = colors[colorIndex];

  push();
  translate(centerX, centerY + bob + (recovering ? 22 * (1 - recoverProgress) : 0));
  rotate(fallAngle);
  noStroke();
  fill(color[0] - 25, color[1] - 20, color[2] - 20);
  triangle(-35, -22, -85, -55, -65, 12);
  triangle(35, -22, 85, -55, 65, 12);
  fill(color[0], color[1], color[2]);
  ellipse(0, 12, 88, 98);
  ellipse(0, -28, 76, 64);
  fill(235, 190, 133);
  triangle(-29, -46, -22, -77, -8, -49);
  triangle(29, -46, 22, -77, 8, -49);
  fill(255, 224, 105);
  ellipse(-15, -29, 10, 14);
  ellipse(15, -29, 10, 14);
  fill(42, 30, 34);
  circle(-15, -29, 4);
  circle(15, -29, 4);
  fill(50, 36, 39);
  rect(-19, -6, 38, 8, 3);
  fill(246, 235, 214);
  triangle(-12, -6, -6, -6, -9, 0);
  triangle(6, -6, 12, -6, 9, 0);
  pop();
}

function drawBomb(x, y, size = 54) {
  push();
  translate(x, y);
  rotate(sin(frameCount * 0.09 + x) * 0.12);
  imageMode(CENTER);
  image(bombImage, 0, 0, size, size);
  pop();
}

function drawBossExplosion(elapsed) {
  const progress = constrain(elapsed / 720, 0, 1);
  const radius = 30 + progress * 155;
  noStroke();
  fill(255, 105, 35, 205 * (1 - progress));
  circle(width / 2, 245, radius * 2);
  fill(255, 220, 82, 235 * (1 - progress));
  circle(width / 2, 245, radius * 1.25);
  fill(255, 250, 215, 245 * (1 - progress));
  circle(width / 2, 245, radius * 0.55);
}

function updateBombs() {
  for (const bomb of bombs) {
    if (bomb.state === "warning") {
      drawBombWarning(bomb);
      if (millis() >= bomb.warningUntil) {
        bomb.state = "falling";
        bomb.y = -35;
        playBombFallSound();
      } else {
        continue;
      }
    }

    if (bomb.state === "falling") {
      bomb.y += bomb.speed;
      drawBomb(bomb.x, bomb.y);
      if (bomb.y >= 337) {
        bomb.y = 337;
        bomb.state = "exploded";
        bomb.explodedAt = millis();
        bomb.hitPlayer = false;
        shakeUntil = millis() + 260;
        playExplosionSound();
        spawnBurst(bomb.x, 340, [255, 142, 48], 32);
        spawnBurst(bomb.x, 340, [255, 224, 120], 16);
      } else {
        continue;
      }
    }

    if (bomb.state === "exploded") {
      drawExplosion(bomb);
      const blastRadius = 8 + constrain(
        (millis() - bomb.explodedAt) / explosionDuration,
        0,
        1
      ) * 34;
      if (!bomb.hitPlayer &&
          dist(playerX, 314 - jumpHeight, bomb.x, 340) < blastRadius + 13 &&
          millis() - lastHitAt > 450) {
        bomb.hitPlayer = true;
        lives--;
        lastHitAt = millis();
        playerX = bomb.x < width / 2 ? width - 55 : 55;
        spawnBurst(playerX, 320, [255, 75, 45], 18);
        if (lives <= 0) {
          if (reviveCharges > 0) {
            screen = 9;
            challengePausedAt = millis();
          } else {
            screen = 4;
          }
          return true;
        }
      }

      if (millis() - bomb.explodedAt > explosionDuration) {
        const lane = floor(random(6));
        bomb.x = 60 + lane * 96;
        bomb.y = -40;
        bomb.speed = random(14, 18);
        bomb.state = "warning";
        bomb.warningUntil = millis() + bombRespawnDelay;
        bomb.hitPlayer = false;
      }
    }
  }
  return false;
}

function drawReviveButton(enabled) {
  rectMode(CENTER);
  fill(enabled ? 41 : 49, enabled ? 91 : 54, enabled ? 73 : 58);
  stroke(enabled ? 139 : 100, enabled ? 224 : 105, enabled ? 178 : 110);
  rect(reviveButton.x, reviveButton.y, reviveButton.w, reviveButton.h, 6);
  noStroke();
  fill(enabled ? 245 : 165);
  textSize(14);
  text(reviveButton.text, reviveButton.x, reviveButton.y);
  textSize(20);
}

function drawBombWarning(bomb) {
  const pulse = 34 + sin(frameCount * 0.24) * 7;
  const timeLeft = constrain(
    (bomb.warningUntil - millis()) / bombWarningDuration,
    0,
    1
  );
  stroke(255, 75, 35, 90 + sin(frameCount * 0.24) * 55);
  strokeWeight(2);
  for (let y = 120; y < 325; y += 24) {
    line(bomb.x, y, bomb.x, y + 10);
  }
  noStroke();
  fill(255, 65, 30, 50 + (1 - timeLeft) * 85);
  ellipse(bomb.x, 340, pulse * 2, 20);
  noFill();
  stroke(255, 198, 77, 220);
  strokeWeight(3);
  ellipse(bomb.x, 340, pulse, 16);
  noStroke();
}

function drawBomb(x, y) {
  push();
  translate(x, y);
  rotate(sin(frameCount * 0.09 + x) * 0.12);
  imageMode(CENTER);
  image(bombImage, 0, 0, 54, 54);
  pop();
}

function drawExplosion(bomb) {
  const age = millis() - bomb.explodedAt;
  const progress = constrain(age / explosionDuration, 0, 1);
  const radius = 12 + progress * 40;
  noFill();
  stroke(255, 178, 45, 230 * (1 - progress));
  strokeWeight(7 * (1 - progress) + 1);
  circle(bomb.x, 340, radius * 2);
  noStroke();
  fill(255, 224, 110, 220 * (1 - progress));
  circle(bomb.x, 340, Math.max(0, 38 * (1 - progress)));
  fill(255, 94, 30, 190 * (1 - progress));
  circle(bomb.x, 340, radius);
}

function drawGuard(x, y) {
  push();
  translate(x, y + sin(frameCount * 0.12 + x) * 3);
  noStroke();
  fill(49, 42, 44);
  ellipse(0, -9, 27, 29);
  fill(117, 48, 47);
  rect(-13, 2, 26, 22, 7, 7, 3, 3);
  fill(226, 176, 113);
  triangle(-13, -20, -8, -31, -2, -18);
  triangle(13, -20, 8, -31, 2, -18);
  fill(255, 194, 92);
  circle(-5, -10, 4);
  circle(5, -10, 4);
  pop();
}

function drawGuardSpike(spike) {
  const now = millis();

  if (spike.state === "idle" && now >= spike.nextAt) {
    let nextX = random(65, width - 65);
    for (let attempt = 0; attempt < 8; attempt++) {
      if (guardRoomSpikes.every((other) =>
        other === spike || other.state === "idle" || abs(other.x - nextX) >= 75
      )) break;
      nextX = random(65, width - 65);
    }
    spike.x = nextX;
    spike.state = "warning";
    spike.warningUntil = now + 800;
    spike.hit = false;
    playSpikeWarningSound();
  }

  if (spike.state === "warning" && now >= spike.warningUntil) {
    spike.state = "raised";
    spike.raisedAt = now;
    playSpikePopSound();
  }

  const warning = spike.state === "warning";
  const age = now - spike.raisedAt;
  const active = spike.state === "raised";
  const rise = active
    ? Math.min(constrain(age / 150, 0, 1), constrain((700 - age) / 150, 0, 1))
    : 0;
  const spikeHeight = 34 * rise;
  const baseY = 350;

  if (active && age >= 700) {
    spike.state = "idle";
    spike.nextAt = now + random(500, 1400);
    spike.hit = false;
    return false;
  }

  noStroke();
  if (warning) {
    fill(255, 104, 57, 110 + sin(frameCount * 0.3) * 70);
    rect(spike.x - 27, baseY - 5, 54, 6, 3);
    fill(255, 225, 157);
    textSize(12);
    text("!", spike.x, baseY - 17);
  }

  if (active) {
    fill(69, 63, 61);
    rect(spike.x - 28, baseY - 4, 56, 7, 2);
    fill(190, 196, 190);
    for (const offset of [-17, 0, 17]) {
      triangle(
        spike.x + offset - 8,
        baseY,
        spike.x + offset + 8,
        baseY,
        spike.x + offset,
        baseY - spikeHeight
      );
    }
    fill(235, 87, 67, 170 * rise);
    rect(spike.x - 28, baseY - 2, 56, 2);
  }

  return active && age >= 120 && age < 600;
}

function drawPlayer(x, y) {
  noStroke();
  fill(205, 188, 148);
  circle(x, y - 10, 15);
  fill(53, 91, 94);
  rect(x - 8, y - 3, 16, 20, 5);
  fill(255, 193, 91, 130);
  circle(x + 11, y + 3, 13 + sin(frameCount * 0.2) * 3);
}

/* SWAP OPTIONS BETWEEN THE TWO FIXED BUTTON SLOTS */
function mixButtonPositions(buttonOne, buttonTwo) {
  if (random() < 0.5) {
    const originalX = buttonOne.x;
    buttonOne.x = buttonTwo.x;
    buttonTwo.x = originalX;
  }
}

/* CHECK IF BUTTON WAS CLICKED */
function buttonClicked(button) {
  return (
    mouseX >= button.x - button.w / 2 &&
    mouseX <= button.x + button.w / 2 &&
    mouseY >= button.y - button.h / 2 &&
    mouseY <= button.y + button.h / 2
  );
}

/* DRAW BUTTON */
function drawButton(button) {
  rectMode(CENTER);

  fill(54, 58, 60);
  stroke(133, 138, 140);
  rect(
    button.x,
    button.y,
    button.w,
    button.h,
    5
  );

  noStroke();
  fill("white");
  textSize(20);
  textAlign(CENTER, CENTER);
  text(button.text, button.x, button.y);
}

/* FUNCTIONS TO DISPLAY SCREENS */

function showScreen0() {
  fill("white");
  textSize(20);
  text(
    "You wake up locked inside a castle dungeon.\nFind the key and escape through the back door.",
    width / 2,
    height / 2 - 100
  );

  drawButton(enterButton);
}

function showScreen1() {
  fill("white");
  textSize(20);
  text(
    "The entrance slams shut behind you. You try to open it but it's stuck.\nyou found an old door and a dark hall lie ahead.",
    width / 2,
    height / 2 - 100
  );

  drawButton(a1Button);
  drawButton(a2Button);
}

function showScreen2() {
  fill("white");
  textSize(20);
  text(
    "A guard patrols the room.\nSneak past it, or turn back?",
    width / 2,
    height / 2 - 100
  );

  drawButton(b1Button);
  drawButton(b2Button);
}

function showScreen3() {
  fill("white");
  textSize(20);
  text(
    "You found the iron key!\nEscape now, or brave the watchtower for a shortcut?",
    width / 2,
    height / 2 - 100
  );
  drawButton(c1Button);
  drawButton(c2Button);
}

function showScreen4() {
  fill("white");
  textSize(20);
  text(
    "Your escape attempt ends in the dungeon.\nTry again to find another route.",
    width / 2,
    height / 2 - 100
  );
  enterButton.text = "Try Again";
  drawButton(enterButton);
}

function showScreen5() {
  fill("white");
  textSize(20);
  text(
    bossDefeated
      ? "The castle boss falls for good!\nYou escape the dungeon!"
      : "The key turns in the back door lock!\nYou escape the castle dungeon.",
    width / 2,
    height / 2 - 100
  );
  enterButton.text = "Play Again";
  drawButton(enterButton);
}

function showScreen7() {
  fill(180, 224, 255);
  textSize(23);
  text(
    "A hidden passage opens behind the wall!\nYou discover the castle's secret exit.",
    width / 2,
    height / 2 - 100
  );
  enterButton.text = "Play Again";
  drawButton(enterButton);
}

function showScreen9() {
  fill(255, 220, 180);
  textSize(24);
  text("You were caught in the blast!", width / 2, 115);
  fill(255);
  textSize(18);
  text(
    "Use a revive to rejoin the Watchtower.\nYou have " + reviveCharges + " revive" +
      (reviveCharges === 1 ? "" : "s") + " left.",
    width / 2,
    175
  );

  reviveButton.x = 200;
  reviveButton.y = 300;
  reviveButton.w = 180;
  reviveButton.h = 50;
  reviveButton.text = "Revive [R] x" + reviveCharges;
  drawReviveButton(reviveCharges > 0);

  challengeRestartButton.x = 400;
  drawButton(challengeRestartButton);
}