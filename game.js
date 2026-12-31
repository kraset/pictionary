'use strict';

const $ = id => document.getElementById(id);
const teams = [
    { name: 'Blue Team', color: 'blue', ink: '#1565c0' },
    { name: 'Red Team', color: 'red', ink: '#c62828' },
    { name: 'Green Team', color: 'green', ink: '#287d36' },
    { name: 'Purple Team', color: 'purple', ink: '#7b1fa2' }
];
const phaseIds = ['setupPhase', 'nextRoundPhase', 'drawPhase'];
const ALL_DRAW_CHANCE = 0.20;
const rules = { afterCorrectGuess: 'winner', maxOtherWords: 3, resetTimerOnOtherWord: false };
const game = {
    teams: [], active: 0, timeLimit: 60, pointsToWin: 5, words: null,
    currentWord: null, allDraw: false, phase: 'setupPhase',
    status: 'setup', interval: null, remaining: 0, deadline: 0, audio: null,
    otherWordsPicked: 0
};
const nameDrafts = teams.map(team => team.name);

function openSettings() {
    $('afterCorrectGuess').value = rules.afterCorrectGuess;
    $('maxOtherWords').value = Number.isFinite(rules.maxOtherWords) ? String(rules.maxOtherWords) : 'unlimited';
    $('resetTimerOnOtherWord').value = rules.resetTimerOnOtherWord ? 'yes' : 'no';
    $('settingsDialog').showModal();
}

function saveSettings() {
    rules.afterCorrectGuess = $('afterCorrectGuess').value;
    rules.maxOtherWords = $('maxOtherWords').value === 'unlimited' ? Infinity : Number($('maxOtherWords').value);
    rules.resetTimerOnOtherWord = $('resetTimerOnOtherWord').value === 'yes';
    $('settingsDialog').close();
}

function renderNameFields() {
    // Preserve names even if a team is temporarily removed.
    $('teamNameFields').querySelectorAll('input').forEach(input => {
        nameDrafts[Number(input.dataset.index)] = input.value;
    });
    $('teamNameFields').replaceChildren();
    teams.slice(0, Number($('numTeams').value)).forEach((team, index) => {
        const group = document.createElement('div');
        group.className = 'form-group';
        const label = document.createElement('label');
        label.htmlFor = 'teamName' + index;
        label.style.color = team.ink;
        label.textContent = team.name + ' name:';
        const input = document.createElement('input');
        input.id = label.htmlFor;
        input.dataset.index = index;
        input.value = nameDrafts[index];
        input.maxLength = 40;
        input.required = true;
        input.autocomplete = 'off';
        group.append(label, input);
        $('teamNameFields').append(group);
    });
}

function showError(message) {
    $('errorMessage').textContent = message;
    $('errorMessage').classList.toggle('hidden', !message);
}

async function loadWords() {
    try {
        const response = await fetch('words.json');
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json();
        for (const type of ['nouns', 'verbs']) {
            if (!Array.isArray(data[type]) || !data[type].length ||
                !data[type].every(word => word && ['sv', 'en', 'th'].every(
                    lang => typeof word[lang] === 'string' && word[lang].trim()))) {
                throw new Error('Invalid word list: ' + type);
            }
        }
        game.words = data;
        $('startGameButton').disabled = false;
    } catch (error) {
        console.error(error);
        showError('Could not load words.json. Open the game through an HTTP web server.');
    }
}

function initSounds() {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        game.audio = new AudioContext();
        game.audio.resume().catch(() => {});
    } catch (error) {
        console.warn('Audio is unavailable', error);
    }
}

function beep(frequency, duration, volume) {
    const audio = game.audio;
    if (!audio || audio.state !== 'running') return;
    try {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.connect(gain);
        gain.connect(audio.destination);
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(volume, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audio.currentTime + duration);
        oscillator.start();
        oscillator.stop(audio.currentTime + duration);
    } catch (error) {
        console.warn('Unable to play sound', error);
    }
}

function showPhase(id) {
    game.phase = id;
    phaseIds.forEach(phase => $(phase).classList.toggle('hidden', phase !== id));
}

function updateScoreboard() {
    const board = $('scoreboard');
    board.replaceChildren();
    game.teams.forEach(team => {
        const score = document.createElement('div');
        score.className = 'score-line';
        score.style.color = team.ink;
        score.textContent = team.name + ': ' + team.score;
        board.append(score);
    });
}

function showTeam(element, team) {
    element.textContent = team.name;
    element.style.color = team.ink;
}

function startGame(event) {
    event.preventDefault();
    if (!game.words || game.status !== 'setup') return;
    const count = Number($('numTeams').value);
    const points = Number($('pointsToWin').value);
    const time = Number($('timeLimit').value);
    if (!Number.isInteger(count) || count < 2 || count > 4 ||
        !Number.isInteger(points) || points < 1 || points > 20 ||
        ![30, 45, 60, 90, 120].includes(time)) {
        showError('Please check your game settings.');
        return;
    }
    const names = Array.from({ length: count }, (_, i) => $('teamName' + i).value.trim());
    if (names.some(name => !name) || new Set(names.map(name => name.toLowerCase())).size !== count) {
        showError('Please enter a different, non-empty name for every team.');
        return;
    }
    showError('');
    game.teams = names.map((name, i) => ({ ...teams[i], name, score: 0 }));
    game.timeLimit = time;
    game.pointsToWin = points;
    initSounds();
    showNextRound(Math.floor(Math.random() * count), '', true);
}

function showNextRound(index, result = '', firstRound = false) {
    stopTimer();
    $('timeUpModal').classList.add('hidden');
    game.active = index;
    game.status = 'ready';
    updateScoreboard();
    $('roundTitle').textContent = firstRound ? 'Start First Round' : 'Start Next Round';
    $('roundResult').textContent = result;
    $('roundResult').classList.toggle('hidden', !result);
    $('roundActions').classList.remove('hidden');
    const primary = $('readyButton');
    const team = game.teams[index];
    primary.className = 'large-button next-round-button team-' + team.color;
    primary.textContent = 'Start Round: ' + team.name;
    const buttons = $('teamButtons');
    buttons.replaceChildren();
    game.teams.forEach((alternative, alternativeIndex) => {
        if (alternativeIndex === index) return;
        const button = createButton(alternative.name, 'alternate-team-button', () => startDrawing(alternativeIndex));
        button.style.color = alternative.ink;
        button.style.borderColor = alternative.ink;
        buttons.append(button);
    });
    showPhase('nextRoundPhase');
}

// Retain the original 50/50 balance of nouns and verbs.
// Exclude the current word when drawing another card, but reroll the mode independently.
function chooseWord() {
    const available = ['nouns', 'verbs'].map(type => ({
        type, words: game.words[type].filter(word => word !== game.currentWord)
    })).filter(group => group.words.length);
    const group = available[Math.floor(Math.random() * available.length)];
    game.currentWord = group.words[Math.floor(Math.random() * group.words.length)];
    game.allDraw = Math.random() < ALL_DRAW_CHANCE;
    $('wordType').textContent = group.type === 'nouns' ? 'Substantiv / Noun' : 'Verb';
    $('wordSv').textContent = game.currentWord.sv;
    $('wordEn').textContent = game.currentWord.en;
    $('wordTh').textContent = game.currentWord.th;
    $('drawingTeamName').classList.toggle('hidden', game.allDraw);
    $('allDrawNotice').classList.toggle('hidden', !game.allDraw);
    showTeam($('drawingTeamName'), game.teams[game.active]);
    renderGuessActions($('guessActions'));
}

function createButton(text, css, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'large-button ' + css;
    button.textContent = text;
    button.addEventListener('click', action);
    return button;
}

function renderGuessActions(container, late = false) {
    container.replaceChildren();
    if (game.allDraw) {
        const label = document.createElement('p');
        label.className = 'guess-caption';
        label.textContent = late ? 'Who guessed just in time?' : 'Which team guessed correctly?';
        container.append(label);
        game.teams.forEach((team, index) => {
            container.append(createButton(team.name + ' +1', 'team-' + team.color, () => correctGuess(index)));
        });
    } else {
        container.append(createButton(late ? 'Correct Guess just in time!' : 'Correct Guess!',
            'success-button', () => correctGuess(game.active)));
    }
}

function startDrawing(index = game.active) {
    if (game.status !== 'ready' || !game.teams[index]) return;
    game.active = index;
    game.status = 'drawing';
    game.otherWordsPicked = 0;
    updateOtherWordButton();
    chooseWord();
    showPhase('drawPhase');
    startTimer();
}

function stopTimer() {
    clearInterval(game.interval);
    game.interval = null;
}

function startTimer() {
    stopTimer();
    game.remaining = game.timeLimit;
    game.deadline = Date.now() + game.timeLimit * 1000;
    updateTimerDisplay();
    game.interval = setInterval(checkTimer, 200);
}

function checkTimer() {
    if (game.status !== 'drawing') return;
    const remaining = Math.max(0, Math.ceil((game.deadline - Date.now()) / 1000));
    if (remaining === game.remaining) return;
    game.remaining = remaining;
    updateTimerDisplay();
    if (remaining === 0) {
        stopTimer();
        game.status = 'expired';
        beep(1000, 0.5, 0.5);
        renderGuessActions($('lateGuessActions'), true);
        $('timeUpModal').classList.remove('hidden');
    } else if (remaining <= 15) {
        beep(800, 0.1, 0.3);
    }
}

function updateTimerDisplay() {
    const minutes = Math.floor(game.remaining / 60);
    const seconds = String(game.remaining % 60).padStart(2, '0');
    $('timerText').textContent = minutes + ':' + seconds;
    $('timerText').classList.toggle('timer-warning', game.remaining <= 15);
}

function getOtherWord() {
    if (game.status !== 'drawing' || game.otherWordsPicked >= rules.maxOtherWords) return;
    checkTimer();
    if (game.status !== 'drawing') return;
    game.otherWordsPicked++;
    chooseWord();
    updateOtherWordButton();
    if (rules.resetTimerOnOtherWord) startTimer();
}

function updateOtherWordButton() {
    $('otherWordButton').classList.toggle('hidden', game.otherWordsPicked >= rules.maxOtherWords);
}

function correctGuess(index) {
    if (!['drawing', 'expired'].includes(game.status) ||
        !game.teams[index] || (!game.allDraw && index !== game.active)) return;
    game.status = 'complete';
    stopTimer();
    $('timeUpModal').classList.add('hidden');
    const winner = game.teams[index];
    winner.score++;
    // Rotation follows the active team's scheduled turn, even in an all-draw round.
    const nextTeam = rules.afterCorrectGuess === 'next' ? (game.active + 1) % game.teams.length : index;
    if (winner.score >= game.pointsToWin) {
        game.status = 'won';
        updateScoreboard();
        $('roundTitle').textContent = 'Game Complete!';
        $('roundResult').classList.add('hidden');
        $('roundActions').classList.add('hidden');
        showPhase('nextRoundPhase');
        showTeam($('winnerText'), winner);
        $('winnerText').textContent = winner.name + ', you are the winners!';
        $('winnerModal').classList.remove('hidden');
    } else {
        showNextRound(nextTeam, 'Correct guess: ' + winner.name + ' +1');
    }
}

$('numTeams').addEventListener('change', renderNameFields);
$('settingsButton').addEventListener('click', openSettings);
$('saveSettingsButton').addEventListener('click', saveSettings);
$('cancelSettingsButton').addEventListener('click', () => $('settingsDialog').close());
$('setupForm').addEventListener('submit', startGame);
$('readyButton').addEventListener('click', () => startDrawing());
$('otherWordButton').addEventListener('click', getOtherWord);
$('continueButton').addEventListener('click', () => {
    if (game.status === 'expired') showNextRound((game.active + 1) % game.teams.length, 'No point this round.');
});
$('newGameButton').addEventListener('click', () => location.reload());
renderNameFields();
loadWords();
