// ===== Test Page Script =====
// Handles the test screen: timer, navigation, answer selection, and submission

// ===== Check for Test Data =====
const testDataStr = localStorage.getItem('mcqTestData');
if (!testDataStr) {
    // No test data, redirect to input page
    window.location.href = 'index.html';
}

const testData = JSON.parse(testDataStr);
const questions = testData.questions;
const answerKey = testData.answerKey;
const duration = testData.duration;

// ===== State Management =====
let currentQuestionIndex = 0;
let questionStates = questions.map(() => ({
    visited: false,
    answered: false,
    markedForReview: false,
    selectedOption: null
}));
let timerInterval = null;
let remainingSeconds = duration * 60;
let testActive = true;

// ===== DOM Elements =====
const timerDisplay = document.getElementById('timer-display');
const questionNumber = document.getElementById('question-number');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const questionButtons = document.getElementById('question-buttons');
const warningModal = document.getElementById('warning-modal');

const saveNextBtn = document.getElementById('save-next-btn');
const markReviewBtn = document.getElementById('mark-review-btn');
const clearResponseBtn = document.getElementById('clear-response-btn');
const submitTestBtn = document.getElementById('submit-test-btn');

// ===== Timer Functions =====
function startTimer() {
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        remainingSeconds--;
        updateTimerDisplay();

        if (remainingSeconds <= 0) {
            endTest(false);
        }
    }, 1000);
}

function updateTimerDisplay() {
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    // Change color when time is low
    if (remainingSeconds <= 60) {
        timerDisplay.parentElement.style.background = 'rgba(239, 68, 68, 0.8)';
    } else if (remainingSeconds <= 300) {
        timerDisplay.parentElement.style.background = 'rgba(245, 158, 11, 0.8)';
    }
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

// ===== Question Display =====
function displayQuestion(index) {
    const q = questions[index];
    const state = questionStates[index];

    // Mark as visited
    state.visited = true;

    // Update question number and text
    questionNumber.textContent = `Question No:${index + 1}`;
    questionText.textContent = q.question;

    // Render options
    optionsContainer.innerHTML = '';
    q.options.forEach((option, i) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option' + (state.selectedOption === i + 1 ? ' selected' : '');
        optionDiv.innerHTML = `
            <input type="radio" name="option" id="option-${i}" value="${i + 1}" ${state.selectedOption === i + 1 ? 'checked' : ''}>
            <span class="radio-circle"></span>
            <span class="option-text">${option}</span>
        `;

        optionDiv.addEventListener('click', () => selectOption(i + 1));
        optionsContainer.appendChild(optionDiv);
    });

    // Update current index
    currentQuestionIndex = index;

    // Update review button text
    if (state.markedForReview) {
        markReviewBtn.innerHTML = '<span>Unmark Review</span>';
    } else {
        markReviewBtn.innerHTML = '<span>Mark for Review</span>';
    }

    // Update question palette
    updateQuestionPalette();
}

function selectOption(optionNumber) {
    const state = questionStates[currentQuestionIndex];
    state.selectedOption = optionNumber;
    state.answered = true;

    // Update UI
    const options = optionsContainer.querySelectorAll('.option');
    options.forEach((opt, i) => {
        opt.classList.toggle('selected', i + 1 === optionNumber);
    });

    updateQuestionPalette();
}

// ===== Question Palette =====
function renderQuestionPalette() {
    questionButtons.innerHTML = '';

    questions.forEach((_, i) => {
        const btn = document.createElement('button');
        btn.className = 'q-btn not-visited';
        btn.textContent = i + 1;
        btn.addEventListener('click', () => displayQuestion(i));
        questionButtons.appendChild(btn);
    });

    updateQuestionPalette();
}

function updateQuestionPalette() {
    const buttons = questionButtons.querySelectorAll('.q-btn');

    buttons.forEach((btn, i) => {
        const state = questionStates[i];

        // Remove all state classes
        btn.className = 'q-btn';

        // Add appropriate class based on state
        if (state.answered && state.markedForReview) {
            btn.classList.add('answered-marked');
        } else if (state.markedForReview) {
            btn.classList.add('marked-review');
        } else if (state.answered) {
            btn.classList.add('answered');
        } else if (state.visited) {
            btn.classList.add('not-answered');
        } else {
            btn.classList.add('not-visited');
        }

        // Highlight current question
        if (i === currentQuestionIndex) {
            btn.classList.add('current');
        }
    });
}

// ===== Action Handlers =====
function handleSaveNext() {
    if (currentQuestionIndex < questions.length - 1) {
        displayQuestion(currentQuestionIndex + 1);
    } else {
        // Already at last question, show first unanswered or stay
        const firstUnanswered = questionStates.findIndex(s => !s.answered);
        if (firstUnanswered !== -1) {
            displayQuestion(firstUnanswered);
        }
    }
}

function handleMarkReview() {
    const state = questionStates[currentQuestionIndex];
    state.markedForReview = !state.markedForReview;

    // Update button text
    if (state.markedForReview) {
        markReviewBtn.innerHTML = '<span>Unmark Review</span>';
    } else {
        markReviewBtn.innerHTML = '<span>Mark for Review</span>';
    }

    updateQuestionPalette();
}

function handleClearResponse() {
    const state = questionStates[currentQuestionIndex];
    state.selectedOption = null;
    state.answered = false;

    // Update UI
    const options = optionsContainer.querySelectorAll('.option');
    options.forEach(opt => opt.classList.remove('selected'));

    updateQuestionPalette();
}

function handleSubmitTest() {
    if (confirm('Are you sure you want to submit the test?')) {
        endTest(false);
    }
}

// ===== Test End =====
function endTest(tabSwitched = false) {
    testActive = false;
    stopTimer();
    removeVisibilityDetection();

    // Calculate results
    let attended = 0, correct = 0, incorrect = 0;

    questionStates.forEach((state, i) => {
        if (state.answered) {
            attended++;
            if (state.selectedOption === answerKey[i]) {
                correct++;
            } else {
                incorrect++;
            }
        }
    });

    const skipped = questions.length - attended;

    // Store results for report page
    const results = {
        total: questions.length,
        attended: attended,
        skipped: skipped,
        correct: correct,
        incorrect: incorrect,
        tabSwitched: tabSwitched
    };

    localStorage.setItem('mcqTestResults', JSON.stringify(results));
    localStorage.removeItem('mcqTestData'); // Clear test data

    if (tabSwitched) {
        // Show warning modal briefly
        warningModal.classList.add('active');
        setTimeout(() => {
            window.location.href = 'report.html';
        }, 2000);
    } else {
        window.location.href = 'report.html';
    }
}

// ===== Tab Visibility Detection =====
let visibilityHandler = null;

function setupVisibilityDetection() {
    visibilityHandler = () => {
        if (document.hidden && testActive) {
            endTest(true);
        }
    };

    document.addEventListener('visibilitychange', visibilityHandler);

    // Also detect window blur
    window.addEventListener('blur', handleWindowBlur);
}

function handleWindowBlur() {
    if (testActive) {
        endTest(true);
    }
}

function removeVisibilityDetection() {
    if (visibilityHandler) {
        document.removeEventListener('visibilitychange', visibilityHandler);
        visibilityHandler = null;
    }
    window.removeEventListener('blur', handleWindowBlur);
}

// ===== Event Listeners =====
saveNextBtn.addEventListener('click', handleSaveNext);
markReviewBtn.addEventListener('click', handleMarkReview);
clearResponseBtn.addEventListener('click', handleClearResponse);
submitTestBtn.addEventListener('click', handleSubmitTest);

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (!testActive) return;

    if (e.key === 'ArrowRight' || e.key === 'Enter') {
        handleSaveNext();
    } else if (e.key === 'ArrowLeft' && currentQuestionIndex > 0) {
        displayQuestion(currentQuestionIndex - 1);
    } else if (e.key >= '1' && e.key <= '4') {
        selectOption(parseInt(e.key, 10));
    }
});

// ===== Scrollbar-Only Scrolling =====
// Disable mouse wheel scrolling, only allow scrollbar dragging (TCS Ion style)
function setupScrollbarOnlyScrolling() {
    const questionPanel = document.querySelector('.question-panel');
    const navigationPanel = document.querySelector('.navigation-panel');

    // Add class for styling
    if (questionPanel) {
        questionPanel.classList.add('scrollbar-only');
        questionPanel.addEventListener('wheel', preventWheelScroll, { passive: false });
    }

    if (navigationPanel) {
        navigationPanel.classList.add('scrollbar-only');
        navigationPanel.addEventListener('wheel', preventWheelScroll, { passive: false });
    }
}

function preventWheelScroll(e) {
    e.preventDefault();
}

// ===== Initialize Test =====
renderQuestionPalette();
displayQuestion(0);
startTimer();
setupVisibilityDetection();
setupScrollbarOnlyScrolling();
