let quizData = {
    "quizzes": [],
    "scores": []
};

let currentSection = 'beranda';
let currentParticipant = '';
let currentQuiz = null;
let quizAnswers = [];
let hasSubmitted = false;

async function loadQuizData() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        quizData = data;
    } catch (error) {
        console.error('Error loading quiz data:', error);
    }
}

function loadScores() {
    const saved = localStorage.getItem('quizScores');
    if (saved) {
        quizData.scores = JSON.parse(saved);
    }
}

function saveScores() {
    localStorage.setItem('quizScores', JSON.stringify(quizData.scores));
}

function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    currentSection = sectionId;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (window.innerWidth <= 768) {
        document.getElementById('check').checked = false;
    }

    if (sectionId === 'semua-nilai') {
        displayScores();
    }

    if (sectionId === 'kuis') {
        resetQuizState();
    }
}

function resetQuizState() {
    currentParticipant = '';
    currentQuiz = null;
    quizAnswers = [];
    hasSubmitted = false;

    document.getElementById('name-input-container').style.display = 'block';
    document.getElementById('quiz-selection').style.display = 'none';
    document.getElementById('quiz-content').style.display = 'none';
    document.getElementById('participant-name').value = '';
}

function setParticipantName() {
    const name = document.getElementById('participant-name').value.trim();
    if (!name) {
        alert('Silakan masukkan nama Anda terlebih dahulu!');
        return;
    }

    currentParticipant = name;
    document.getElementById('current-participant').textContent = name;

    document.getElementById('name-input-container').style.display = 'none';
    document.getElementById('quiz-selection').style.display = 'block';

    loadQuizOptions();
}

function loadQuizOptions() {
    const container = document.getElementById('quiz-options');
    container.innerHTML = '';

    quizData.quizzes.forEach(quiz => {
        const card = document.createElement('div');
        card.className = 'card';
        card.onclick = () => startQuiz(quiz.id);

        card.innerHTML = `
            <h3>${quiz.icon} ${quiz.title}</h3>
            <p>${quiz.description}</p>
            <p><strong>Jumlah Soal:</strong> ${quiz.questions.length}</p>
        `;

        container.appendChild(card);
    });
}

function startQuiz(quizId) {
    currentQuiz = quizData.quizzes.find(q => q.id === quizId);
    if (!currentQuiz) return;

    quizAnswers = new Array(currentQuiz.questions.length).fill(null);
    hasSubmitted = false;

    document.getElementById('current-participant-quiz').textContent = currentParticipant;
    document.getElementById('quiz-title').textContent = `${currentQuiz.icon} ${currentQuiz.title}`;

    document.getElementById('quiz-selection').style.display = 'none';
    document.getElementById('quiz-content').style.display = 'block';

    loadQuizQuestions();
}

function loadQuizQuestions() {
    const container = document.getElementById('quiz-questions');
    container.innerHTML = '';

    currentQuiz.questions.forEach((question, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'quiz-container';

        let optionsHTML = '';
        question.options.forEach((option, optionIndex) => {
            optionsHTML += `<li onclick="selectAnswer(${index}, ${optionIndex})">${option}</li>`;
        });

        questionDiv.innerHTML = `
            <div class="quiz-question">${index + 1}. ${question.question}</div>
            <ul class="quiz-options" data-question="${index}">
                ${optionsHTML}
            </ul>
        `;

        container.appendChild(questionDiv);
    });

    document.getElementById('submit-quiz').style.display = 'inline-block';
    document.getElementById('show-scores-btn').style.display = 'none';
    document.getElementById('quiz-results').style.display = 'none';
}

function selectAnswer(questionIndex, optionIndex) {
    if (hasSubmitted) return;

    const optionsList = document.querySelectorAll(`[data-question="${questionIndex}"] li`);

    optionsList.forEach(li => {
        li.classList.remove('selected');
    });

    optionsList[optionIndex].classList.add('selected');
    quizAnswers[questionIndex] = optionIndex;
}

function submitQuiz() {
    if (quizAnswers.includes(null)) {
        alert('Harap jawab semua pertanyaan sebelum menyelesaikan kuis!');
        return;
    }

    hasSubmitted = true;

    let correctAnswers = 0;
    currentQuiz.questions.forEach((question, index) => {
        if (quizAnswers[index] === question.correct) {
            correctAnswers++;
        }
    });

    const totalQuestions = currentQuiz.questions.length;
    const percentage = Math.round((correctAnswers / totalQuestions) * 100);

    showAnswerResults();

    const scoreEntry = {
        id: Date.now(),
        name: currentParticipant,
        quizId: currentQuiz.id,
        quizTitle: currentQuiz.title,
        score: correctAnswers,
        total: totalQuestions,
        percentage: percentage,
        date: new Date().toLocaleDateString('id-ID')
    };

    quizData.scores.push(scoreEntry);
    saveScores();

    showQuizResults(correctAnswers, totalQuestions, percentage);

    document.getElementById('submit-quiz').style.display = 'none';
    document.getElementById('show-scores-btn').style.display = 'inline-block';
    document.getElementById('nilai-link').style.display = 'inline-block';
}

function showAnswerResults() {
    currentQuiz.questions.forEach((question, index) => {
        const optionsList = document.querySelectorAll(`[data-question="${index}"] li`);

        optionsList.forEach((li, optionIndex) => {
            li.classList.add('disabled');

            if (optionIndex === question.correct) {
                li.classList.add('correct');
            } else if (optionIndex === quizAnswers[index] && optionIndex !== question.correct) {
                li.classList.add('incorrect');
            }
        });
    });
}

function showQuizResults(correct, total, percentage) {
    const resultsDiv = document.getElementById('quiz-results');

    let message = '';
    let className = '';

    if (percentage >= 80) {
        message = 'Luar Biasa! 🎉';
        className = 'excellent';
    } else if (percentage >= 70) {
        message = 'Bagus! 👏';
        className = 'good';
    } else if (percentage >= 60) {
        message = 'Cukup Baik! 👍';
        className = 'fair';
    } else {
        message = 'Perlu Belajar Lagi! 📚';
        className = 'needs-improvement';
    }

    resultsDiv.innerHTML = `
        <h3>${message}</h3>
        <div class="score">${correct}/${total}</div>
        <p>Persentase: <strong>${percentage}%</strong></p>
        <p>Kuis: <strong>${currentQuiz.title}</strong></p>
        <p>Peserta: <strong>${currentParticipant}</strong></p>
    `;

    resultsDiv.className = `quiz-results ${className}`;
    resultsDiv.style.display = 'block';
}

function displayScores() {
    const container = document.getElementById('scores-list');

    if (quizData.scores.length === 0) {
        container.innerHTML = '<div class="empty-scores">Belum ada data nilai kuis. Silakan ikuti kuis terlebih dahulu!</div>';
        return;
    }

    let scoresHTML = '';
    quizData.scores.forEach((score, index) => {
        const isTopScore = score.percentage >= 80;
        scoresHTML += `
            <div class="score-item ${isTopScore ? 'top-score' : ''}">
                <div>
                    <div class="participant-name">${score.name}</div>
                    <div class="quiz-info">${score.quizTitle} - ${score.date}</div>
                </div>
                <div>
                    <div class="score-value">${score.score}/${score.total}</div>
                    <div class="percentage">${score.percentage}%</div>
                </div>
            </div>
        `;
    });

    container.innerHTML = scoresHTML;
}

function sortScores(type) {
    let sortedScores = [...quizData.scores];

    switch (type) {
        case 'desc':
            sortedScores.sort((a, b) => b.percentage - a.percentage);
            break;
        case 'asc':
            sortedScores.sort((a, b) => a.percentage - b.percentage);
            break;
        case 'name':
            sortedScores.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }

    const originalScores = [...quizData.scores];
    quizData.scores = sortedScores;
    displayScores();
    quizData.scores = originalScores;
}

document.addEventListener('DOMContentLoaded', function () {
    const burger = document.getElementById('check');
    const navMenu = document.getElementById('nav-menu');

    if (burger && navMenu) {
        burger.addEventListener('change', function () {
            if (this.checked) {
                navMenu.classList.add('show');
            } else {
                navMenu.classList.remove('show');
            }
        });
    }
});

let reflectionData = '';
function saveReflection() {
    const text = document.getElementById('reflection-input').value.trim();
    if (!text) {
        alert('Tulis refleksi dulu!');
        return;
    }
    reflectionData = text;
    alert('Refleksi tersimpan! 💭');
}

document.addEventListener('DOMContentLoaded', function () {
    loadQuizData(); // Load data from JSON file
    loadScores();
    showSection('beranda');
});