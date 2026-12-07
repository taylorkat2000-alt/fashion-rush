// Game variables
let bagX;
let items = [];
let score = 0;
let lives = 3;
let timeLeft = 30;
let playing = false;
let startTime;
let moveLeft = false;
let moveRight = false;

// Fashion item data in JSON format
const fashionItems = JSON.parse(`[
    {"emoji": "👟", "points": 10},
    {"emoji": "👜", "points": 10},
    {"emoji": "🕶️", "points": 10},
    {"emoji": "👖", "points": 10},
    {"emoji": "👚", "points": 10},
    {"emoji": "💄", "points": 10},
    {"emoji": "🗑️", "points": -1}
]`);

// Create the canvas
function setup() {
    let canvas = createCanvas(700, 400);
    canvas.parent("game-container");

    canvas.elt.setAttribute("aria-label",
        "Catch falling fashion items with your shopping bag.");

    bagX = width / 2;

    document.getElementById("start-button")
        .addEventListener("click", startGame);

    document.getElementById("restart-button")
        .addEventListener("click", startGame);

    setupControls();
}

// Main game loop
function draw() {
    background("#F8E8EE");

    if (playing) {
        moveBag();
        updateTimer();

        // Create falling items
        if (frameCount % 40 === 0) {
            createItem();
        }

        updateItems();
        updateScoreboard();
    }

    drawBag();

    if (!playing) {
        fill("#70283F");
        textAlign(CENTER, CENTER);
        textSize(26);

        if (lives === 0 || timeLeft === 0) {
            text("Game Over!", width / 2, height / 2 - 20);
            textSize(18);
            text("Final Score: " + score, width / 2, height / 2 + 20);
        } else {
            text("Press Start to Play!", width / 2, height / 2);
        }
    }
}

// Start or restart the game
function startGame() {
    score = 0;
    lives = 3;
    timeLeft = 30;
    items = [];
    bagX = width / 2;
    startTime = millis();
    playing = true;

    document.getElementById("game-status").textContent =
        "Game started!";

    updateScoreboard();
}

// Move the shopping bag
function moveBag() {
    if (keyIsDown(LEFT_ARROW) || moveLeft) {
        bagX -= 7;
    }

    if (keyIsDown(RIGHT_ARROW) || moveRight) {
        bagX += 7;
    }

    bagX = constrain(bagX, 45, width - 45);
}

// Draw the shopping bag
function drawBag() {
    stroke("#70283F");
    strokeWeight(3);
    noFill();

    // Bag handle
    arc(bagX, height - 55, 40, 40, PI, TWO_PI);

    // Bag
    fill("#D58EA9");
    rect(bagX - 45, height - 55, 90, 45, 5);

    // Bag text
    noStroke();
    fill("#70283F");
    textAlign(CENTER, CENTER);
    textSize(13);
    text("FASHION", bagX, height - 32);
}

// Create a random falling item
function createItem() {
    let item = random(fashionItems);

    items.push({
        emoji: item.emoji,
        points: item.points,
        x: random(30, width - 30),
        y: -20,
        speed: random(2, 5)
    });
}

// Move items and check for catches
function updateItems() {
    for (let i = items.length - 1; i >= 0; i--) {
        let item = items[i];

        item.y += item.speed;

        textSize(32);
        textAlign(CENTER, CENTER);
        text(item.emoji, item.x, item.y);

        // Check if the bag catches an item
        if (
            item.y >= height - 70 &&
            item.y <= height - 10 &&
            abs(item.x - bagX) < 50
        ) {
            if (item.points === -1) {
                lives--;
            } else {
                score += item.points;
            }

            items.splice(i, 1);

            if (lives <= 0) {
                endGame();
                break;
            }

        } else if (item.y > height + 30) {
            items.splice(i, 1);
        }
    }
}

// Update the countdown timer
function updateTimer() {
    let elapsed = floor((millis() - startTime) / 1000);

    timeLeft = max(0, 30 - elapsed);

    if (timeLeft === 0) {
        endGame();
    }
}

// Update the scoreboard
function updateScoreboard() {
    document.getElementById("score").textContent = score;
    document.getElementById("timer").textContent = timeLeft;
    document.getElementById("lives").textContent = lives;
}

// End the game
function endGame() {
    playing = false;
    items = [];

    document.getElementById("game-status").textContent =
        "Game over! Your final score is " + score + ".";
}

// Prevent arrow keys from scrolling the page
function keyPressed() {
    if (playing &&
        (keyCode === LEFT_ARROW || keyCode === RIGHT_ARROW)) {
        return false;
    }
}

// Mobile movement controls
function setupControls() {
    let leftButton = document.getElementById("left-button");
    let rightButton = document.getElementById("right-button");

    leftButton.addEventListener("pointerdown", function () {
        moveLeft = true;
    });

    rightButton.addEventListener("pointerdown", function () {
        moveRight = true;
    });

    window.addEventListener("pointerup", function () {
        moveLeft = false;
        moveRight = false;
    });

    window.addEventListener("pointercancel", function () {
        moveLeft = false;
        moveRight = false;
    });

    leftButton.addEventListener("click", function () {
        if (playing) {
            bagX = constrain(bagX - 20, 45, width - 45);
        }
    });

    rightButton.addEventListener("click", function () {
        if (playing) {
            bagX = constrain(bagX + 20, 45, width - 45);
        }
    });
}