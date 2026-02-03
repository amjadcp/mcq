// ===== Input Page Script =====
// Handles the input screen: parsing questions, answer key, and starting the test

// ===== DOM Elements =====
const questionsInput = document.getElementById('questions-input');
const answersInput = document.getElementById('answers-input');
const durationInput = document.getElementById('duration-input');
const startTestBtn = document.getElementById('start-test-btn');

// ===== Parsing Functions =====
function parseQuestions(text) {
    const lines = text.trim().split('\n').filter(line => line.trim());
    const parsed = [];

    for (const line of lines) {
        // Try comma first, then tab
        let parts = line.includes('\t') ? line.split('\t') : line.split(',');
        parts = parts.map(p => p.trim());

        if (parts.length >= 5) {
            parsed.push({
                question: parts[0],
                options: [parts[1], parts[2], parts[3], parts[4]]
            });
        }
    }

    return parsed;
}

function parseAnswerKey(text) {
    // Handle both comma-separated and newline-separated
    const cleaned = text.replace(/\n/g, ',');
    const parts = cleaned.split(',').map(p => p.trim()).filter(p => p);
    return parts.map(p => parseInt(p, 10));
}

// ===== Fisher-Yates Shuffle =====
function shuffleWithAnswers(questionsArray, answersArray) {
    // Create array of indices
    const indices = questionsArray.map((_, i) => i);

    // Shuffle indices
    for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    // Reorder questions and answers based on shuffled indices
    const shuffledQuestions = indices.map(i => questionsArray[i]);
    const shuffledAnswers = indices.map(i => answersArray[i]);

    return { questions: shuffledQuestions, answers: shuffledAnswers };
}

// ===== Start Test =====
function startTest() {
    // Parse inputs
    const parsedQuestions = parseQuestions(questionsInput.value);
    const parsedAnswers = parseAnswerKey(answersInput.value);
    const duration = parseInt(durationInput.value, 10) || 30;

    // Validation
    if (parsedQuestions.length === 0) {
        alert('Please enter at least one question in the correct format.');
        return;
    }

    if (parsedAnswers.length !== parsedQuestions.length) {
        alert(`Number of answers (${parsedAnswers.length}) doesn't match number of questions (${parsedQuestions.length}).`);
        return;
    }

    // Shuffle questions with answers
    const shuffled = shuffleWithAnswers(parsedQuestions, parsedAnswers);

    // Store data in localStorage for test page
    const testData = {
        questions: shuffled.questions,
        answerKey: shuffled.answers,
        duration: duration,
        startTime: Date.now()
    };

    localStorage.setItem('mcqTestData', JSON.stringify(testData));

    // Navigate to test page
    window.location.href = 'test.html';
}

// ===== Event Listeners =====
startTestBtn.addEventListener('click', startTest);

// Clear any stale test data on page load
localStorage.removeItem('mcqTestResults');
