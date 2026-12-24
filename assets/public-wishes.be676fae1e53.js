'use strict';

(() => {
  const endpoint = 'https://wishes.skyelab.online/api/wishes';
  const form = document.getElementById('wish-form');
  const text = form.elements.namedItem('text');
  const nickname = form.elements.namedItem('nickname');
  const website = form.elements.namedItem('website');
  const send = form.querySelector('button[type=submit]');
  const status = document.getElementById('wish-status');
  const count = document.getElementById('wish-count');
  const receipt = document.querySelector('#wishes .wish-receipt');
  // A lost response can leave the first delivery successful. Reuse its ID only
  // for the same message in this tab, without persisting a copy of the letter.
  let letter;
  function updateCounter() {
    count.textContent = text.value.length + ' / ' + text.maxLength;
  }
  function sending(active) {
    text.readOnly = nickname.readOnly = send.disabled = active;
    send.querySelector('span').textContent = active ? '投递中…' : '投递心愿';
    form.setAttribute('aria-busy', String(active));
  }
  form.addEventListener('input', () => {
    updateCounter();
    status.textContent = '';
  });
  // Pressing Return to finish a nickname should never send an unfinished draft.
  nickname.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) event.preventDefault();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (form.hidden || send.disabled || event.submitter !== send) return;
    const body = text.value.trim();
    const name = nickname.value.trim();
    if (!body || body.length > text.maxLength) {
      status.textContent = '请写下 1 到 500 个字的心愿。';
      text.focus();
      return;
    }
    if (name.length > nickname.maxLength) {
      status.textContent = '昵称最多 24 个字，也可以留空。';
      nickname.focus();
      return;
    }
    if (location.protocol !== 'https:' || !window.crypto?.randomUUID) {
      status.textContent = '请在新版浏览器中打开官网的 HTTPS 页面后投递。';
      return;
    }
    if (!letter || letter.text !== body || letter.nickname !== name || letter.website !== website.value) {
      letter = { text: body, nickname: name, website: website.value, id: crypto.randomUUID() };
    }
    status.textContent = '';
    sending(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'omit',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(letter),
        signal: controller.signal
      });
      if (response.status === 429) {
        status.textContent = '嘿咻还在送信，请稍等一会儿再投递。';
        return;
      }
      if (!response.ok) {
        status.textContent = '这封信还没送到，内容已保留，请稍后再试。';
        return;
      }
      const result = await response.json();
      if (result.ok !== true || result.id !== letter.id) throw new Error('Missing receipt');
      form.reset();
      updateCounter();
      letter = undefined;
      form.hidden = true;
      receipt.hidden = false;
      receipt.querySelector('h3').focus({ preventScroll: true });
    } catch {
      status.textContent = '还没收到投递回执，内容已保留。请检查网络后重试。';
    } finally {
      clearTimeout(timeout);
      sending(false);
    }
  });
  receipt.querySelector('button').addEventListener('click', () => {
    receipt.hidden = true;
    form.hidden = false;
    text.focus();
  });
  updateCounter();
  form.hidden = false;
})();
