import {$, t, copyLink, note} from './paper.js';

const allowed = (bpm, increment) =>
  Number.isInteger(bpm) && bpm >= 30 && bpm <= 240 &&
  [1, 2, 3, 4, 5, 8, 10].includes(increment) && bpm + 4 * increment <= 240;

const goal = $('startBpm');
const step = $('increment');
const marks = Array.from(document.querySelectorAll('#ladder input'));
const links = Array.from(document.querySelectorAll('#ladder a'));
const languages = Array.from(document.querySelectorAll('nav a'));
const printValue = $('printValue');
const tempoUrl = new URL($('practiceLink').href);
let values;
let currentPlan;

function renderPlan(bpm, increment, clear) {
  values = marks.map((_, index) => bpm + index * increment);
  currentPlan = 'steps-' + bpm + '-' + increment;
  goal.max = String(240 - 4 * increment);
  goal.value = String(bpm);
  $('startValue').textContent = bpm + ' BPM';
  step.value = String(increment);
  marks.forEach((mark, index) => {
    if (clear) mark.checked = false;
    const value = values[index];
    mark.nextElementSibling.textContent = value;
    mark.setAttribute('aria-label', value + ' BPM · ' + t('Done', '練習済み', 'Geübt'));
    links[index].href = tempoUrl.href + '#' + value + '-2111';
    links[index].setAttribute('aria-label', t('Open Tapline at ', 'Taplineで開く ', 'Tapline öffnen mit ') + value + ' BPM');
  });
  for (const link of languages) link.hash = currentPlan;
  printValue.textContent = values[0] + ' — ' + values.at(-1) + ' BPM';
  updateProgress();
}

function updateProgress() {
  const done = marks.filter(mark => mark.checked).length;
  $('progress').value = done;
  $('progressText').textContent = done === 5
    ? t('All five steps complete.', '5段すべて完了。', 'Alle fünf Stufen geschafft.')
    : t('Completed ', '練習済み ', 'Geschafft ') + done + ' / 5';
}

function fromHash() {
  const match = /^#steps-(\d{2,3})-(\d{1,2})$/.exec(location.hash);
  if (match && allowed(+match[1], +match[2])) {
    const next = match[0].slice(1);
    renderPlan(+match[1], +match[2], next !== currentPlan);
    note('');
  } else if (!currentPlan) {
    renderPlan(72, 4, true);
    if (location.hash.startsWith('#steps-')) {
      note(t('Invalid plan. Showing a sample.', 'リンクが無効です。練習例を表示します。', 'Ungültiger Plan. Hier ist ein Beispiel.'));
    }
  }
}
function changePlan() {
  const increment = +step.value;
  const bpm = Math.min(240 - 4 * increment, Math.max(30, +goal.value));
  const clear = 'steps-' + bpm + '-' + increment !== currentPlan;
  renderPlan(bpm, increment, clear);
  history.replaceState(null, '', '#' + currentPlan);
  note(clear ? t('New plan. Progress reset.', '練習表を更新し、チェックをリセットしました。', 'Neuer Plan. Fortschritt zurückgesetzt.') : '');
}
goal.addEventListener('input', changePlan);
step.addEventListener('change', changePlan);
marks.forEach(mark => mark.addEventListener('change', updateProgress));
$('sharePlan').addEventListener('click', () => copyLink(currentPlan));
$('printPlan').addEventListener('click', () => window.print());
window.addEventListener('hashchange', fromHash);
fromHash();
