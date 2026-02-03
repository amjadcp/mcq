// ===== Report Page Script =====
// Handles the report screen: displaying results and restart functionality

// ===== Check for Results Data =====
const resultsStr = localStorage.getItem('mcqTestResults');
if (!resultsStr) {
    // No results data, redirect to input page
    window.location.href = 'index.html';
}

const results = JSON.parse(resultsStr);

// ===== DOM Elements =====
const totalQuestions = document.getElementById('total-questions');
const attendedCount = document.getElementById('attended-count');
const skippedCount = document.getElementById('skipped-count');
const correctCount = document.getElementById('correct-count');
const incorrectCount = document.getElementById('incorrect-count');
const scorePercentage = document.getElementById('score-percentage');
const reportMessage = document.getElementById('report-message');
const restartBtn = document.getElementById('restart-btn');

// ===== Display Results =====
function displayResults() {
    const percentage = results.total > 0 ? Math.round((results.correct / results.total) * 100) : 0;

    // Update stats
    totalQuestions.textContent = results.total;
    attendedCount.textContent = results.attended;
    skippedCount.textContent = results.skipped;
    correctCount.textContent = results.correct;
    incorrectCount.textContent = results.incorrect;
    scorePercentage.textContent = `${percentage}%`;

    // Update message based on how test ended
    if (results.tabSwitched) {
        reportMessage.textContent = 'Test terminated due to tab/window switch!';
        reportMessage.classList.add('warning');
    } else {
        reportMessage.textContent = 'Test completed successfully!';
        reportMessage.classList.remove('warning');
    }
}

// ===== Restart Test =====
function restartTest() {
    // Clear all stored data
    localStorage.removeItem('mcqTestResults');
    localStorage.removeItem('mcqTestData');

    // Navigate to input page
    window.location.href = 'index.html';
}

// ===== Event Listeners =====
restartBtn.addEventListener('click', restartTest);

// ===== Initialize =====
displayResults();
