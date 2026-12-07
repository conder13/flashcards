import allUnits from './terms.js';

const flashcard = document.getElementById("flashcard");
const cardInner = document.getElementById("card-inner");
const frontText = document.getElementById("front-text");
const backText = document.getElementById("back-text");
const toggleOptions = document.querySelectorAll(".toggle-option");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const shuffleBtn = document.getElementById("shuffle");
const counter = document.getElementById("counter");

function buildList(units) {
    const cards = [];
    for (const unit of units) {
        for (const [t, d] of Object.entries(unit)) {
            cards.push([t, d]);
        }
    }
    return cards;
}

let cards = buildList(allUnits);
let current = 0;
let frontSide = "term";

// The whole card (both faces together) rotates as one piece.
function isFlipped() {
    return cardInner.classList.contains("flipped");
}

function flip() {
    cardInner.classList.toggle("flipped");
}

function resetToFront() {
    if (!isFlipped()) return;
    cardInner.style.transition = "none";
    cardInner.classList.remove("flipped");
    void cardInner.offsetWidth; // apply the change before turning the animation back on
    cardInner.style.transition = "";
}

function render() {
    resetToFront();
    const [t, d] = cards[current];
    if (frontSide === "term") {
        frontText.innerText = t;
        backText.innerText = d;
    } else {
        frontText.innerText = d;
        backText.innerText = t;
    }
    counter.innerText = `${current + 1} / ${cards.length}`;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === cards.length - 1;
}

const SLIDE_MS = 280;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let animating = false;

// Slide the current card off one side, swap the content while it's
// out of view, then slide the new card in from the other side.
// direction: 1 = next (exit left, enter from right), -1 = previous.
async function slideTo(newIndex, direction) {
    if (animating) return;

    if (reduceMotion.matches) {
        current = newIndex;
        render();
        return;
    }

    animating = true;

    const offscreen = (side) =>
        `translateX(${side * 120}%) rotate(${side * 8}deg)`;

    const out = flashcard.animate(
        [
            { transform: "none", opacity: 1 },
            { transform: offscreen(-direction), opacity: 0 }
        ],
        { duration: SLIDE_MS, easing: "cubic-bezier(0.5, 0, 0.75, 0)", fill: "forwards" }
    );
    await out.finished;

    current = newIndex;
    render(); // also turns a flipped card back to its front while it's hidden

    out.cancel();
    const inn = flashcard.animate(
        [
            { transform: offscreen(direction), opacity: 0 },
            { transform: "none", opacity: 1 }
        ],
        { duration: SLIDE_MS, easing: "cubic-bezier(0.25, 1, 0.5, 1)" }
    );
    await inn.finished;

    animating = false;
}

function next() {
    if (current < cards.length - 1) {
        slideTo(current + 1, 1);
    }
}

function prev() {
    if (current > 0) {
        slideTo(current - 1, -1);
    }
}

// Fisher-Yates shuffle
function shuffle() {
    for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    current = 0;
    render();
}

flashcard.addEventListener("click", (e) => {
    e.preventDefault();
    flip();
});

nextBtn.addEventListener("click", next);
prevBtn.addEventListener("click", prev);
shuffleBtn.addEventListener("click", shuffle);

toggleOptions.forEach((option) => {
    option.addEventListener("click", () => {
        frontSide = option.dataset.side;
        toggleOptions.forEach((o) => {
            const selected = o === option;
            o.classList.toggle("active", selected);
            o.setAttribute("aria-checked", selected);
        });
        render();
    });
});

document.addEventListener("keydown", (event) => {
    switch (event.key) {
        case "ArrowRight":
            next();
            break;
        case "ArrowLeft":
            prev();
            break;
    }
    if(event.code === "Space"){
        flip();
    }
});

render();