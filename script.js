// --- Paragraph Data (Offline Storage) ---
const paragraphs = {
    easy: [
        "The quick brown fox jumps over the lazy dog. Small steps lead to big changes.",
        "A clear sky at night is a beautiful sight. Birds sing in the early morning sun.",
        "Coding is like a puzzle where every piece matters. Practice makes perfect results."
    ],
    medium: [
        "Success is not final, failure is not fatal: it is the courage to continue that counts in life.",
        "Technology is best when it brings people together. Our digital world is expanding rapidly every day.",
        "The journey of a thousand miles begins with a single step. Focus on the goal and move forward."
    ],
    hard: [
        "Inexplicable phenomena often challenge the fundamental principles of quantum mechanics and relativity.",
        "The juxtaposition of traditional architecture with modern skyscraper designs creates a unique urban aesthetic.",
        "Algorithmic complexity requires significant optimization to ensure high-performance execution across distributed systems."
    ]
};

const compliments = [
    "Excellent speed!", "Good job!", "Keep practicing!", 
    "You can do it!", "Outstanding!", "Simply amazing!"
];

// --- State Variables ---
let timeLeft = 60;
let timer = null;
let isTyping = false;
let charIndex = 0;
let mistakes = 0;
let soundEnabled = true;
let totalTime = 60;

// --- Elements ---
const textDisplay = document.getElementById('text-display');
const hiddenInput = document.getElementById('hidden-input');
const timerEl = document.getElementById('timer');
const wpmEl = document.getElementById('wpm');
const mistakesEl = document.getElementById('mistakes');
const accuracyEl = document.getElementById('accuracy');
const progressBar = document.getElementById('progress-bar');
const difficultySelect = document.getElementById('difficulty-select');
const timeBtns = document.querySelectorAll('.time-btn');
const restartBtn = document.getElementById('restart-btn');
const modal = document.getElementById('results-modal');

// --- Audio Engine (No external files) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTypingSound() {
    if (!soundEnabled) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
}

// --- Logic ---

function loadParagraph() {
    const diff = difficultySelect.value;
    const pList = paragraphs[diff];
    const rand = Math.floor(Math.random() * pList.length);
    textDisplay.innerHTML = "";
    pList[rand].split("").forEach(char => {
        let span = ` <span class="char">${char}</span>`;
        textDisplay.innerHTML += span;
    });
    textDisplay.querySelectorAll('.char')[0].classList.add('active');
    
    // Focus input whenever user clicks the box
    document.getElementById('typing-box').addEventListener('click', () => hiddenInput.focus());
}

function startTest() {
    isTyping = true;
    timer = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            timerEl.innerText = timeLeft;
            
            // Progress Bar
            let progress = ((totalTime - timeLeft) / totalTime) * 100;
            progressBar.style.width = progress + "%";
            
            // Update WPM Live
            updateStats();
        } else {
            endTest();
        }
    }, 1000);
}

function updateStats() {
    let timeSpent = totalTime - timeLeft;
    if (timeSpent <= 0) return;

    // (Correct chars / 5) / (minutes)
    let correctChars = charIndex - mistakes;
    let wpm = Math.round((correctChars / 5) / (timeSpent / 60));
    wpmEl.innerText = wpm < 0 ? 0 : wpm;

    // Accuracy
    let accuracy = Math.round(((charIndex - mistakes) / charIndex) * 100);
    accuracyEl.innerText = isNaN(accuracy) ? "100%" : accuracy + "%";
}

function handleTyping(e) {
    const chars = textDisplay.querySelectorAll('.char');
    let typedChar = e.target.value.split("")[charIndex];

    if (charIndex < chars.length && timeLeft > 0) {
        if (!isTyping) startTest();

        if (typedChar == null) {
            // Backspace handling
            if (charIndex > 0) {
                charIndex--;
                if (chars[charIndex].classList.contains('incorrect')) mistakes--;
                chars[charIndex].classList.remove('correct', 'incorrect');
            }
        } else {
            if (chars[charIndex].innerText === typedChar) {
                chars[charIndex].classList.add('correct');
            } else {
                mistakes++;
                chars[charIndex].classList.add('incorrect');
            }
            charIndex++;
            playTypingSound();
        }

        // Active class handling
        chars.forEach(c => c.classList.remove('active'));
        if (charIndex < chars.length) chars[charIndex].classList.add('active');
        
        mistakesEl.innerText = mistakes;
        updateStats();
    } else if (charIndex >= chars.length) {
        endTest();
    }
}

function endTest() {
    clearInterval(timer);
    isTyping = false;
    
    // Fill Results
    document.getElementById('final-wpm').innerText = wpmEl.innerText;
    document.getElementById('final-accuracy').innerText = accuracyEl.innerText;
    document.getElementById('final-errors').innerText = mistakes;
    document.getElementById('compliment').innerText = compliments[Math.floor(Math.random() * compliments.length)];
    
    modal.classList.add('active');
}

function resetTest() {
    clearInterval(timer);
    charIndex = 0;
    mistakes = 0;
    timeLeft = totalTime;
    isTyping = false;
    timerEl.innerText = timeLeft;
    wpmEl.innerText = 0;
    mistakesEl.innerText = 0;
    accuracyEl.innerText = "100%";
    progressBar.style.width = "0%";
    hiddenInput.value = "";
    modal.classList.remove('active');
    loadParagraph();
}

// --- Event Listeners ---

hiddenInput.addEventListener('input', handleTyping);

difficultySelect.addEventListener('change', resetTest);

timeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        timeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        totalTime = parseInt(btn.getAttribute('data-time'));
        resetTest();
    });
});

document.getElementById('sound-toggle').addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    document.getElementById('sound-icon').innerText = soundEnabled ? "🔊" : "🔇";
});

restartBtn.addEventListener('click', resetTest);
document.getElementById('close-results').addEventListener('click', resetTest);

// Initialize
window.onload = loadParagraph;