import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const [html, script, json] = await Promise.all(['index.html', 'game.js', 'words.json']
    .map(file => readFile(new URL('../' + file, import.meta.url), 'utf8')));
const elements = new Map();

class Element {
    constructor(tag = 'div', id = '') {
        this.tag = tag;
        this.id = id;
        this.children = [];
        this.style = {};
        this.dataset = {};
        this.listeners = {};
        this.classes = new Set();
        this.classList = {
            add: c => this.classes.add(c),
            remove: c => this.classes.delete(c),
            contains: c => this.classes.has(c),
            toggle: (c, flag = !this.classes.has(c)) => flag ? this.classes.add(c) : this.classes.delete(c)
        };
        this.value = '';
        this.textContent = '';
        this.disabled = false;
    }
    set className(value) { this.classes = new Set(value.split(/\s+/)); }
    append(...children) {
        this.children.push(...children);
        for (const child of children) if (child.id) elements.set(child.id, child);
    }
    replaceChildren(...children) { this.children = []; this.append(...children); }
    querySelectorAll(tag) {
        return this.children.flatMap(child => [...(child.tag === tag ? [child] : []), ...child.querySelectorAll(tag)]);
    }
    querySelector(tag) { return this.querySelectorAll(tag)[0]; }
    addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
    dispatchEvent(event) { for (const fn of this.listeners[event.type] || []) fn(event); }
    click() { if (!this.disabled) this.dispatchEvent({ type: 'click' }); }
    requestSubmit() { this.dispatchEvent({ type: 'submit', preventDefault() {} }); }
    showModal() { this.open = true; }
    close() { this.open = false; }
}
for (const match of html.matchAll(/<(\w+)[^>]*?\bid="([^"]+)"[^>]*>/g)) {
    const [, tag, id] = match;
    const element = new Element(tag, id);
    if (/class="[^"]*\bhidden\b/.test(match[0])) element.classList.add('hidden');
    if (/\bdisabled\b/.test(match[0])) element.disabled = true;
    elements.set(id, element);
}
elements.get('numTeams').value = '2';
elements.get('timeLimit').value = '60';
elements.get('pointsToWin').value = '5';
const context = vm.createContext({
    document: {
        getElementById: id => elements.get(id),
        createElement: tag => new Element(tag)
    },
    window: {}, console, Event: class { constructor(type) { this.type = type; } },
    fetch: async () => ({ ok: true, json: async () => JSON.parse(json) }),
    setInterval: () => 1,
    clearInterval: () => {},
    location: { reload() {} }
});
vm.runInContext(script, context);
await new Promise(resolve => setImmediate(resolve));
assert(vm.runInContext('!!game.words', context));
const result = vm.runInContext(
`(() => {
        const check = (v, msg) => { if (!v) throw Error(msg); };
        const setCount = n => { $('numTeams').value = n; $('numTeams').dispatchEvent(new Event('change')); };
        const setRandom = values => { let i = 0; Math.random = () => values[i++ % values.length]; };
        const click = id => $(id).click();
        const visible = id => !$(id).classList.contains('hidden');
        const setRules = (afterGuess, maxPicks, resetTimer) => {
            click('settingsButton');
            $('afterCorrectGuess').value = afterGuess;
            $('maxOtherWords').value = String(maxPicks);
            $('resetTimerOnOtherWord').value = resetTimer ? 'yes' : 'no';
            click('saveSettingsButton');
        };
        click('settingsButton');
        check($('settingsDialog').open && $('maxOtherWords').value === '3' &&
            $('afterCorrectGuess').value === 'winner' && $('resetTimerOnOtherWord').value === 'no', 'Default settings');
        $('maxOtherWords').value = '1';
        click('cancelSettingsButton');
        click('settingsButton');
        check($('maxOtherWords').value === '3', 'Cancel leaves settings unchanged');
        click('cancelSettingsButton');
        setCount(4);
        ['Lund', 'Bangkok', 'Malmö', 'Chiang Mai'].forEach((name, i) => $('teamName' + i).value = name);
        setCount(2); setCount(4);
        check($('teamName3').value === 'Chiang Mai', 'Preserve names');
        $('pointsToWin').value = 2;
        setRandom([0]);
        $('setupForm').requestSubmit();
        check(visible('nextRoundPhase') && game.teams.length === 4, 'Start with four teams');
        check($('readyButton').textContent === 'Start Round: Lund' && game.interval === null, 'Suggested first team, timer not running');
        check($('scoreboard').children.every(score => score.classList.contains('score-line') && score.style.color), 'Scores use colored text only');
        setRandom([0, 0, .8]);
        click('readyButton');
        check(visible('drawPhase') && !game.allDraw && game.remaining === 60, 'Normal round');
        check($('wordSv').textContent && $('wordEn').textContent && $('wordTh').textContent, 'Three languages');
        let previous = game.currentWord;
        const deadline = game.deadline;
        setRandom([0, 0, .19]);
        click('otherWordButton');
        check(game.currentWord !== previous && game.allDraw && visible('allDrawNotice'), 'Reroll all-draw');
        check(game.deadline === deadline && $('guessActions').querySelectorAll('button').length === 4, 'One timer and four scoring buttons');
        setRandom([0, 0, .2]);
        click('otherWordButton');
        check(!game.allDraw && !visible('allDrawNotice'), '20% boundary and normal mode reset');
        setRandom([0, 0, .01]);
        click('otherWordButton');
        check(!visible('otherWordButton') && game.otherWordsPicked === 3, 'Third pick hides the button');
        previous = game.currentWord;
        getOtherWord();
        check(game.currentWord === previous && game.otherWordsPicked === 3, 'Limit enforced in logic');
        $('guessActions').querySelectorAll('button')[3].click();
        check(game.teams[3].score === 1 && game.teams[0].score === 0 && game.active === 3, 'Correct all-draw team receives point');
        check(visible('nextRoundPhase') && game.interval === null && $('readyButton').textContent === 'Start Round: Chiang Mai', 'Winning team suggested, waiting for players');
        setRandom([0, 0, .8]);
        click('readyButton');
        check(visible('otherWordButton') && game.otherWordsPicked === 0, 'New turn resets pick count');
        game.deadline = Date.now() - 10;
        checkTimer();
        check(visible('timeUpModal') && game.status === 'expired', 'Time up');
        click('continueButton');
        check(game.teams[3].score === 1 && visible('nextRoundPhase') && game.active === 0 && game.interval === null, 'No point on timeout, next team suggested');
        check($('roundResult').textContent === 'No point this round.' && $('teamButtons').children.length === 3, 'Round result and alternatives');
        $('teamButtons').children.find(button => button.textContent === 'Chiang Mai').click();
        check(game.active === 3 && visible('drawPhase') && game.status === 'drawing', 'Alternative team starts directly');
        game.deadline = Date.now() - 10;
        checkTimer();
        $('lateGuessActions').querySelector('button').click();
        check(game.teams[3].score === 2 && visible('winnerModal') && !visible('timeUpModal'), 'Late correct guess and winner');
        correctGuess(3);
        check(game.teams[3].score === 2, 'Prevent duplicate points');
        for (const seconds of [30, 45, 60, 90, 120]) {
            game.status = 'setup';
            $('timeLimit').value = String(seconds);
            $('setupForm').requestSubmit();
            check(game.status === 'ready' && game.timeLimit === seconds, 'Accept time limit ' + seconds);
            click('readyButton');
            check(game.remaining === seconds, 'Timer starts at ' + seconds);
            stopTimer();
        }
        // Settings variations, including unlimited and the next-team rule.
        for (const limit of [1, 2, 5, 'unlimited']) {
            game.status = 'setup';
            setRules('winner', limit, true);
            $('setupForm').requestSubmit();
            click('readyButton');
            const count = limit === 'unlimited' ? 8 : limit;
            for (let i = 0; i < count; i++) {
                game.deadline = Date.now() + 20000;
                click('otherWordButton');
                check(game.remaining === game.timeLimit && game.deadline > Date.now() + 20000, 'Timer reset on pick');
            }
            check(visible('otherWordButton') === (limit === 'unlimited'), 'Maximum picks: ' + limit);
            stopTimer();
        }
        game.status = 'setup';
        setRules('next', 3, false);
        $('setupForm').requestSubmit();
        setRandom([0, 0, .1]);
        $('teamButtons').children.find(button => button.textContent === 'Chiang Mai').click();
        correctGuess(1);
        check(game.teams[1].score === 1 && game.active === 0 && visible('nextRoundPhase') && game.interval === null, 'All-draw suggests next scheduled team and wraps');
        setRandom([0, 0, .8]);
        click('readyButton');
        correctGuess(0);
        check(game.teams[0].score === 1 && game.active === 1, 'Normal round advances to next team');
        return 'Passed: game flow, settings dialog, all pick limits, timer reset, and both turn rules.';
    })()`, context);
console.log(result);
