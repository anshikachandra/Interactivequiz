let currentQuestionIndex = 0;
let score = 0;
let questions = [];

const questionText = document.getElementById("question-text");
const answerContainer = document.getElementById("answers-container");
const nextBtn = document.getElementById("next-btn");
const scoreEl = document.getElementById("score");
const progressText = document.getElementById("progress-text");

const API_URL = "https://opentdb.com/api.php?amount=10&type=multiple";

// Fetch questions from API
async function fetchQuestions() {
    try {
        const res = await fetch(API_URL);
        const data = await res.json();
        questions = data.results;
        startQuiz();
    } catch (err) {
        questionText.textContent = "Error loading questions.";
        console.error(err);
    }
}

// Start the quiz
function startQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    scoreEl.textContent = score;
    nextBtn.textContent = "Next Question";
    nextBtn.style.display = "none";
    showQuestion();
}

// Display a question
function showQuestion() {
    resetState();

    const currentQuestion = questions[currentQuestionIndex];
    const correctAnswer = currentQuestion.correct_answer;
    const decodedQuestion = decodeHTML(currentQuestion.question);

    // Insert question
    questionText.innerHTML = decodedQuestion;

    // Prepare answers
    const answers = [
        ...currentQuestion.incorrect_answers.map(decodeHTML),
        decodeHTML(correctAnswer)
    ];

    // Shuffle answers
    answers.sort(() => Math.random() - 0.5);

    // Create answer buttons
    answers.forEach(answer => {
        const btn = document.createElement("button");
        btn.classList.add("answer-btn");
        btn.textContent = answer;

        btn.addEventListener("click", () => {
            selectAnswer(btn, answer, decodeHTML(correctAnswer));
        });

        answerContainer.appendChild(btn);
    });

    updateProgress();
}

// Reset UI state for next question
function resetState() {
    nextBtn.style.display = "none";
    answerContainer.innerHTML = "";
}

// Handle answer selection
function selectAnswer(selectedBtn, answer, correctAnswer) {
    const buttons = answerContainer.querySelectorAll(".answer-btn");

    // Disable all answer buttons
    buttons.forEach(btn => (btn.disabled = true));

    // Highlight correctness
    buttons.forEach(btn => {
        if (btn.textContent === correctAnswer) {
            btn.classList.add("correct");
        } else {
            btn.classList.add("wrong");
        }
    });

    // Update score
    if (answer === correctAnswer) {
        score++;
        scoreEl.textContent = score;
    }

    nextBtn.style.display = "block";
}

// Next question logic
nextBtn.addEventListener("click", () => {
    currentQuestionIndex++;

    if (currentQuestionIndex < questions.length) {
        showQuestion();
    } else {
        showResults();
    }
});

// Show final results
function showResults() {
    questionText.innerHTML = `
        <h2>Quiz Completed!</h2>
        <p>You scored <strong>${score}</strong> out of <strong>${questions.length}</strong>.</p>
    `;

    answerContainer.innerHTML = "";
    nextBtn.textContent = "Restart Quiz";
    nextBtn.style.display = "block";

    nextBtn.onclick = () => {
        fetchQuestions();
    };
}

// Update progress text
function updateProgress() {
    progressText.textContent = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
}

// Decode HTML entities from the API
function decodeHTML(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

// Start the quiz
fetchQuestions();
