// Shared unit navigation. The vocabulary page remains the source for the card faces.
(() => {
  'use strict';
  const units = [
    ['En el aula', 'Greetings, the alphabet and classroom Spanish', 10, 25],
    ['Nosotros y nosotras', 'Personal information, nationalities and jobs', 14, 29],
    ['Quiero aprender español', 'Activities, reasons for learning Spanish and regular verbs', 28, 30],
    ['¿Dónde está Santiago?', 'Location, geography and the weather', 42, 30],
    ['¿Cuál prefieres?', 'Clothing, prices and preferences', 56, 32],
    ['Tus amigos son mis amigos', 'Family, descriptions and likes', 70, 31],
    ['Día a día', 'Daily routines, habits and telling the time', 84, 31],
    ['¡A comer!', 'Food, drinks and ordering in a restaurant', 98, 33],
    ['El barrio ideal', 'Places in town and directions', 112, 31],
    ['¿Sabes conducir?', 'Abilities and past experiences', 126, 30]
  ];
  const byId = id => document.getElementById(id);
  const all = selector => document.querySelectorAll(selector);
  const study = Boolean(byId('unit-title'));
  const picker = document.querySelector('[data-unit-pick]');
  const storeKey = 'ak-study-unit-v1';
  const valid = value => typeof value === 'string' && /^[0-9]$/.test(value);
  const current = () => {
    const requested = new URL(location.href).searchParams.get('unit');
    if (valid(requested)) return Number(requested);
    try {
      const last = sessionStorage.getItem(storeKey);
      if (valid(last)) return Number(last);
    } catch {}
    return 3;
  };
  let unit, bank, card, english;
  function showCard() {
    const deck = bank?.[unit];
    const available = Boolean(deck?.length);
    all('[data-flip], #card-next').forEach(b => b.disabled = !available);
    byId('flash-unit').textContent = 'Unit ' + unit + ' · Flashcards';
    byId('card-position').textContent = available ? (card + 1) + ' / ' + deck.length : '';
    byId('card-language').textContent = available ? (english ? 'English' : 'Español') : '';
    byId('card-word').lang = english || !available ? 'en' : 'es';
    byId('card-word').textContent = available ? deck[card][english ? 1 : 0] :
      bank ? 'Open the full flashcards in the unit list.' : 'Loading…';
    document.querySelector('.flash .flex [data-flip]').textContent = english ? 'Show Spanish' : 'Show English';
  }
  function selectUnit(next, push = false) {
    unit = next;
    const [name, description, page, count] = units[unit];
    picker.value = String(unit);
    try { sessionStorage.setItem(storeKey, String(unit)); } catch {}
    const routes = {
      words: ['vocabulary.html#vocab-unit-' + unit, count + ' words and phrases'],
      cards: ['vocabulary.html?cards=1#vocab-unit-' + unit, 'Spanish and English'],
      book: ['aula-1.html?unit=' + unit, 'Textbook · p. ' + page],
      practice: ['practice.html#unit-' + unit, 'Unit ' + unit + ' activities'],
      audio: ['aula-1.html?unit=' + unit + '#audio']
    };
    for (const link of all('[data-link]')) {
      const [href, caption] = routes[link.dataset.link];
      link.href = href;
      if (caption) link.querySelector('small').textContent = caption;
    }
    if (!study) {
      const studyLink = document.querySelector('nav a[href^="study.html"]');
      if (studyLink) studyLink.href = 'study.html?unit=' + unit;
      return;
    }
    if (push) {
      const url = new URL(location.href);
      url.searchParams.set('unit', unit);
      if (url.href !== location.href) history.pushState(null, '', url);
    }
    byId('unit-title').textContent = name;
    byId('unit-page').textContent = 'Aula 1 / Unit ' + unit + ' / p. ' + page;
    byId('unit-description').textContent = description;
    document.title = 'Unit ' + unit + ' · ' + name + ' | Ak’s Spanish Class';
    for (const link of all('[data-choose]')) {
      if (Number(link.dataset.choose) === unit) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    card = 0;
    english = false;
    showCard();
  }
  picker.addEventListener('change', () => selectUnit(Number(picker.value), true));
  for (const link of all('[data-choose]')) {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectUnit(Number(link.dataset.choose), true);
    });
  }
  const initial = current();
  selectUnit(initial);
  window.addEventListener('popstate', () => {
    const value = new URL(location.href).searchParams.get('unit');
    selectUnit(valid(value) ? Number(value) : initial);
  });
  window.addEventListener('pageshow', e => { if (e.persisted && unit !== current()) selectUnit(current()); });
  if (!study) return;

  all('[data-flip]').forEach(button => button.addEventListener('click', () => {
    english = !english;
    showCard();
  }));
  byId('card-next').addEventListener('click', () => {
    card = (card + 1) % bank[unit].length;
    english = false;
    showCard();
  });
  fetch('vocabulary.html').then(r => {
    if (!r.ok) throw Error('Vocabulary unavailable');
    return r.text();
  }).then(markup => {
    const doc = new DOMParser().parseFromString(markup, 'text/html');
    bank = units.map((_, i) => Array.from(
      doc.querySelectorAll('#vocab-unit-' + i + ' .vocab-bank-table tbody tr'),
      row => [row.cells[0].textContent.trim(), row.cells[1].textContent.trim()]
    ));
    showCard();
  }).catch(() => { bank = []; showCard(); });
  fetch('weekly-board.json', {cache:'no-store'}).then(r => r.json()).then(data => {
    const item = data.announcements?.[0];
    if (!item?.title) return;
    const h = document.createElement('h3');
    h.textContent = item.title.slice(0, 160);
    byId('notice-preview').append(h);
    if (item.message && item.message.split('\n')[0].trim() !== item.title) {
      const p = document.createElement('p');
      p.textContent = item.message.length > 135 ? item.message.slice(0, 132) + '…' : item.message;
      byId('notice-preview').append(p);
    }
  }).catch(() => {}); // The permanent bulletin link remains usable.
})();
