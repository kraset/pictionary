import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const words = JSON.parse(await readFile(new URL('../words.json', import.meta.url), 'utf8'));
for (const [type, cards] of Object.entries(words)) {
    assert(Array.isArray(cards) && cards.length > 0, type);
    for (const card of cards) {
        for (const key of ['sv', 'en', 'th', 'category']) {
            assert(typeof card[key] === 'string' && card[key].trim(), JSON.stringify(card));
        }
        assert(/[\u0E00-\u0E7F]/u.test(card.th), 'Missing Thai script: ' + card.sv);
    }
    for (const lang of ['sv', 'en']) {
        assert.equal(new Set(cards.map(card => card[lang].toLowerCase())).size, cards.length,
            'Duplicate ' + lang + ' ' + type);
    }
}
assert(words.nouns.filter(card => card.category === 'fruit').length >= 15);
assert(words.nouns.filter(card => card.category === 'home').length >= 40);
assert(words.nouns.filter(card => card.category === 'sports').length >= 30);
console.log('Validated ' + words.nouns.length + ' nouns and ' + words.verbs.length + ' verbs.');
