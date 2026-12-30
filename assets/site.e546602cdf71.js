'use strict';

// Detect only on this device. Both packages stay available irrespective of the browser.
const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
const windows = /^win/i.test(platform) || /Windows NT/i.test(navigator.userAgent);
const mac = /^mac/i.test(platform) && navigator.maxTouchPoints < 2;
const navDownload = document.querySelector('.nav-download');
const downloads = document.querySelector('#downloads');
if (windows) {
  const preferred = downloads.querySelector('[data-platform="win"]');
  downloads.prepend(preferred);
  downloads.querySelector('[data-platform="mac"] a').classList.replace('primary', 'ghost');
  preferred.querySelector('a').classList.replace('ghost', 'primary');
  navDownload.href = preferred.querySelector('a').href;
  navDownload.querySelector('span').textContent = 'Windows 体验版';
  navDownload.setAttribute('aria-label', '下载 Windows 体验版');
} else if (!mac) {
  navDownload.removeAttribute('download');
  navDownload.href = '#downloads';
  navDownload.querySelector('span').textContent = '选择版本';
}

const platforms = document.querySelector('.platforms');
function showGuide(os) {
  platforms.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.select === os));
  });
  document.querySelectorAll('[data-guide]').forEach(group => {
    group.hidden = group.dataset.guide !== os;
  });
}
platforms.hidden = false;
showGuide(windows ? 'win' : 'mac');
platforms.querySelectorAll('button').forEach(button => {
  button.addEventListener('click', () => showGuide(button.dataset.select));
});
downloads.querySelectorAll('[data-platform]').forEach(group => {
  group.querySelector('a').addEventListener('click', () => showGuide(group.dataset.platform));
});
navDownload.addEventListener('click', () => {
  if (navDownload.hasAttribute('download')) showGuide(windows ? 'win' : 'mac');
});

const macHelp = document.querySelector('#mac-open');
function showMacHelp() {
  if (location.hash !== '#mac-open') return;
  showGuide('mac');
  macHelp.open = true;
  macHelp.scrollIntoView({block: 'start', behavior: 'instant'});
}
showMacHelp();
window.addEventListener('hashchange', showMacHelp);

const copyButton = document.querySelector('#copy-mac');
const copyLabel = copyButton.querySelector('span');
const copyHelp = document.querySelector('#copy-help');
const command = document.querySelector('#mac-command');
let resetCopy;
copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  clearTimeout(resetCopy);
  copyHelp.textContent = '';
  copyButton.disabled = true;
  try {
    await navigator.clipboard.writeText(command.textContent);
    copyLabel.textContent = '已复制';
    resetCopy = setTimeout(() => { copyLabel.textContent = '复制指令'; }, 2200);
  } catch {
    copyLabel.textContent = '复制指令';
    copyHelp.textContent = '浏览器未能复制。请按 ⌘ C 复制选中的指令，或长按指令手动复制。';
    command.focus({preventScroll: true});
    window.getSelection()?.selectAllChildren(command);
  } finally {
    copyButton.disabled = false;
  }
});

const nav = document.querySelector('#nav');
const hamburger = document.querySelector('.hamburger');
function toggleNav(open) {
  nav.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
}
hamburger.addEventListener('click', () => toggleNav(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!hamburger.contains(event.target)) toggleNav(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false);
    hamburger.focus();
  }
});

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const cat = document.querySelector('.cat');
const portrait = cat.querySelector('img');
const hello = cat.querySelector('.speech');
const still = portrait.getAttribute('src');
const poses = cat.dataset.poses.split(',');
const lines = ['点点我，喵～', '接住我！', '嘿咻！', '洗洗脸。', '吃饱啦！', '一起玩？'];
let next = 0, rest;
function settle() {
  portrait.src = reduced.matches ? still : poses[0];
  hello.textContent = lines[0];
}
cat.addEventListener('click', () => {
  clearTimeout(rest);
  next = next % (poses.length - 1) + 1;
  portrait.src = poses[next];
  hello.textContent = lines[next];
  rest = setTimeout(settle, 4200);
});
reduced.addEventListener('change', settle);
settle();

const actions = document.querySelector('.fun .scene');
const actionImage = actions.querySelector('img');
const actionNames = ['抛嘿咻', '开心蹦', '伸懒腰', '飞奔', '秋风吹落叶', '逗嘿咻'];
const motion = actions.dataset.poses.split(',');
const staticAction = actionImage.getAttribute('src');
let action = 0;
function firstAction() {
  action = 0;
  actionImage.src = reduced.matches ? staticAction : motion[0];
  actionImage.alt = actionNames[action];
}
firstAction();
reduced.addEventListener('change', firstAction);
actions.addEventListener('click', () => {
  action = (action + 1) % motion.length;
  actionImage.src = motion[action];
  actionImage.alt = actionNames[action];
  actions.setAttribute('aria-label', actionNames[action] + '，换个动作');
});

const clocks = document.querySelector('.clock .scene');
const styles = clocks.dataset.poses.split(',');
const clockNames = ['尾巴时钟', '嘿咻排排坐', '空间传送门', '嘿咻值班'];
let clock = 0;
clocks.addEventListener('click', () => {
  clock = (clock + 1) % styles.length;
  clocks.querySelector('img').src = styles[clock];
  clocks.querySelector('img').alt = clockNames[clock];
  clocks.setAttribute('aria-label', clockNames[clock] + '，切换时钟样式');
  clocks.querySelectorAll('b').forEach((dot,i) => dot.classList.toggle('selected', i === clock));
});

const chat = document.querySelector('.chat .scene');
const [me, him] = chat.querySelectorAll('.conversation span');
const examples = [[me.textContent, him.textContent], ['休息 25 分钟', '好，到点叫你。'], ['你跑哪儿去啦？', '没跑远。就在这。'], ['想师父了吗？','嗯。想一起吃饭。'], ['陪我加班？', '好。记得吃饭。']];
let line = 0;
chat.addEventListener('click', () => {
  line = (line + 1) % examples.length;
  [me.textContent, him.textContent] = examples[line];
});

// These are local examples. The page never creates a room or schedules a clock.
const chime = document.querySelector('.chime');
const chimeButton = chime.querySelector('.scene');
const chimeImage = chimeButton.querySelector('img');
const chimeArt = chimeButton.dataset.poses.split(',');
const cues = [chimeImage.alt, '18:00，嘿咻从传送门里跳出来', '10:00，嘿咻探头报时'];
let cue = 0;
chimeButton.addEventListener('click', () => {
  cue = (cue + 1) % cues.length;
  chime.dataset.hour = cues[cue].slice(0,2);
  chimeImage.src = chimeArt[cue];
  chimeImage.alt = cues[cue];
  chimeButton.setAttribute('aria-label', cues[cue] + '，换种报时');
});

const roomDemo = document.querySelector('.room .scene');
const replies = [...roomDemo.querySelectorAll('.room-friends > span > span')];
const exchanges = [
  replies.map(reply => reply.textContent),
  ['暗号收到！', '欢迎进小屋', '我也来啦～'],
  ['到点啦！', '去喝杯水吧', '再眯五分钟']
];
let exchange = 0;
roomDemo.addEventListener('click', () => {
  exchange = (exchange + 1) % exchanges.length;
  replies.forEach((reply, i) => { reply.textContent = exchanges[exchange][i]; });
});
