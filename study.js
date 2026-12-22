// The home page shares the unit selector and resource links with Study.
(() => {
  'use strict';
  const find = q => document.querySelector(q);
  const all = q => document.querySelectorAll(q);
  const picker = find('[data-unit-pick]');
  if (!picker) return;
  const guide = find('#lesson-data');
  const units = guide ? JSON.parse(guide.textContent) : null;
  const page = [10, 14, 28, 42, 56, 70, 84, 98, 112, 126];
  const counts = [25, 29, 30, 30, 32, 31, 31, 33, 31, 30];
  const views = ['catch-up', 'review', 'ahead'];
  const key = 'ak-study-unit-v1';
  const valid = value => typeof value === 'string' && /^[0-9]$/.test(value);
  const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  let unit, lesson, mode, card, back;
  function storedUnit() {
    try {
      const last = sessionStorage.getItem(key);
      if (valid(last)) return Number(last);
    } catch {}
    return 3;
  }
  const initial = storedUnit();

  function updateLinks() {
    picker.value = String(unit);
    try { sessionStorage.setItem(key, String(unit)); } catch {}
    const routes = {
      words: ['vocabulary.html#vocab-unit-' + unit, counts[unit] + ' words and phrases'],
      cards: ['vocabulary.html?cards=1#vocab-unit-' + unit, 'Spanish and English'],
      book: ['aula-1.html?unit=' + unit, 'Textbook · p. ' + page[unit]],
      practice: ['practice.html#unit-' + unit, 'Unit ' + unit + ' activities'],
      audio: ['aula-1.html?unit=' + unit + '#audio'],
      guide: ['study.html?unit=' + unit]
    };
    for (const link of all('[data-link]')) {
      const [href, caption] = routes[link.dataset.link];
      link.href = href;
      const small = link.querySelector('small');
      if (small && caption) small.textContent = caption;
    }
    if (!guide) {
      const link = find('nav a[href^="study.html"]');
      if (link) link.href = routes.guide[0];
      return;
    }
    const u = units[unit];
    document.title = 'Unit ' + unit + ' · ' + u.title + ' | Ak’s Spanish Class';
    for (const link of all('[data-choose]')) {
      if (+link.dataset.choose === unit) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    find('#sheet').href = 'files/study/U0' + unit + '_Review.pdf';
    find('#sheet').setAttribute('aria-label', 'Download Unit ' + unit + ' review PDF');
    find('#topic').textContent = u.title;
    find('#description').textContent = u.desc;
    find('#kicker').textContent = 'Aula 1   /   Unit ' + unit + '   /   ' + u.lessons.length + ' lessons';
  }

  // Link directly to a unit, reading or lesson. Never put student answers in the URL.
  function sync(push = false) {
    const url = new URL(location.href);
    url.searchParams.set('unit', unit);
    if (guide) {
      if (mode) url.searchParams.set('view', views[mode]);
      else url.searchParams.delete('view');
      if (lesson) url.searchParams.set('lesson', lesson + 1);
      else url.searchParams.delete('lesson');
    }
    if (url.href !== location.href) {
      if (push) history.pushState(null, '', url);
      else history.replaceState(null, '', url);
    }
  }
  function select(next, restore = false) {
    unit = next;
    mode = lesson = card = 0;
    back = false;
    if (guide && restore) {
      const query = new URL(location.href).searchParams;
      mode = Math.max(0, views.indexOf(query.get('view')));
      const requested = Number(query.get('lesson')) - 1;
      if (Number.isInteger(requested) && requested >= 0 && requested < units[unit].lessons.length) lesson = requested;
    }
    updateLinks();
    if (!restore) sync(true);
    if (guide) render();
  }
  function restore() {
    const n = new URL(location.href).searchParams.get('unit');
    select(valid(n) ? Number(n) : initial, true);
  }

  function question(q, label) {
    return `<div class="check"><div class="eyebrow">${label}</div>
      <p class="question" id="question" lang="es">${esc(q.prompt)}</p>
      <div class="choices" role="group" aria-labelledby="question" lang="es">
        ${q.choices.map((t, i) => `<button aria-pressed="false" data-choice="${i}">${esc(t)}</button>`).join('')}
      </div><p role="status" class="reply" id="reply"></p></div>`;
  }
  function grade(choice) {
    const u = units[unit];
    const q = mode === 2 ? u.rq : u.lessons[lesson].quiz;
    const ok = choice === q.index;
    all('[data-choice]').forEach((node, i) => {
      node.className = choice === i ? (ok ? 'yes' : 'no') : '';
      node.setAttribute('aria-pressed', String(i === choice));
    });
    const reply = find('#reply');
    reply.className = ok ? 'reply' : 'reply retry';
    reply.textContent = ok ? 'Correct. ' + q.why : 'Try again. ' + (mode === 2
      ? 'Look back at the details in the passage.' : 'Compare the examples above and choose again.');
  }

  function notes(u) {
    const l = u.lessons[lesson];
    const pages = l.pages.includes('–') || l.pages.includes(' y ') ? 'pp. ' : 'p. ';
    return `<div class="card">
      <div class="between lessonbar"><label class="eyebrow" for="lessons">Choose a lesson</label>
        <select id="lessons" lang="es">${u.lessons.map((item,i) =>
          `<option value="${i}" ${i === lesson ? 'selected' : ''}>${i+1} · ${esc(item.title)}</option>`).join('')}</select>
      </div>
      <div class="title"><div class="eyebrow">Aula 1 &nbsp; / &nbsp; ${pages}${esc(l.pages)}</div>
        <h2 lang="es">${esc(l.title)}</h2><p class="muted" lang="es">${esc(l.goal)}</p></div>
      <p class="explain">${esc(l.expl)}</p>
      <div class="examples" lang="es"><p>${esc(l.first)}</p><p>${esc(l.second)}</p></div>
      ${question(l.quiz, 'Try it yourself')}</div>
      <div class="foot">${lesson ? '<button class="text" data-step="-1">← Previous lesson</button>'
        : '<span class="muted">Lesson 1 of ' + u.lessons.length + '</span>'}
        <button class="btn" data-step="1">${lesson === u.lessons.length - 1 ? 'Review this unit' : 'Next lesson'} →</button>
      </div>`;
  }
  function flashcards(u) {
    return `<div class="card">
      <div class="between"><span class="eyebrow">Flashcards</span><span class="muted" id="place"></span></div>
      <h2>Recall the meaning</h2><p class="muted">Say the word in English, then turn the card over. Try again in Spanish.</p>
      <button class="flash" id="flash" aria-live="polite"></button>
      <div class="actions center"><button class="btn secondary" data-card="-1">← Previous</button>
        <button class="btn" data-card="1">Next card →</button></div>
      <div class="printonly"><ol>${u.cards.map(c =>
        `<li><span lang="es">${esc(c[0])}</span> &nbsp; · &nbsp; ${esc(c[1])}</li>`).join('')}</ol></div></div>
      <div class="foot"><button class="text" data-to="0">← Lesson notes</button>
        <button class="btn secondary" data-to="2">Try a reading →</button></div>`;
  }
  function showCard() {
    const cards = units[unit].cards;
    find('#place').textContent = (card + 1) + ' of ' + cards.length;
    find('#flash').innerHTML = `<span class="eyebrow">${back ? 'English' : 'Español'}</span>
      <strong lang="${back ? 'en' : 'es'}">${esc(cards[card][+back])}</strong>
      <span>Show ${back ? 'Spanish' : 'English'} ↻</span>`;
  }
  function reading(u) {
    const next = units[unit + 1];
    return `<div class="card"><div class="eyebrow">Optional reading &nbsp; / &nbsp; Unit ${unit}</div>
      <h2 lang="es">${esc(u.read[0])}</h2>
      <p class="muted">Read once for the main idea. Read again and find the words that support your choice.</p>
      <div class="reading" lang="es">${esc(u.read[1])}</div>${question(u.rq,'Find the clue')}</div>
      <div class="foot"><button class="text" data-to="1">← Flashcards</button>
      ${next ? `<button class="btn" data-unit="${next.n}">Preview Unit ${next.n} · ${esc(next.label)} →</button>`
        : '<button class="btn" data-to="0">Revisit Unit 9 →</button>'}</div>`;
  }
  function render(focus = false) {
    all('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.mode === mode)));
    find('#body').innerHTML = [notes, flashcards, reading][mode](units[unit]);
    if (mode === 1) showCard();
    if (mode === 0) find('#lessons').onchange = event => {
      lesson = Number(event.target.value);
      sync();
      render();
      find('#lessons').focus({preventScroll:true});
    };
    if (focus) {
      const title = find('#body h2');
      title.tabIndex = -1;
      title.focus({preventScroll:true});
      find('#activities').scrollIntoView({block:'start'});
    }
  }

  picker.addEventListener('change', () => select(Number(picker.value)));
  window.addEventListener('popstate', restore);
  window.addEventListener('pageshow', event => {
    if (event.persisted && !guide && unit !== storedUnit()) select(storedUnit(), true);
  });
  restore();
  if (!guide) return;
  for (const link of all('[data-choose]')) {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(+link.dataset.choose);
      window.scrollTo(0, 0);
    });
  }
  find('#content').addEventListener('click', event => {
    const t = event.target.closest('button');
    if (!t) return;
    const d = t.dataset;
    if ('unit' in d) {
      select(+d.unit);
      window.scrollTo(0, 0);
      find('#topic').tabIndex = -1;
      find('#topic').focus({preventScroll:true});
    } else if ('mode' in d || 'to' in d) {
      mode = Number(d.mode ?? d.to);
      back = false;
      sync();
      render('to' in d);
    } else if ('choice' in d) {
      grade(+d.choice);
    } else if ('step' in d) {
      if (lesson + Number(d.step) >= units[unit].lessons.length) mode = 1;
      else lesson += Number(d.step);
      back = false;
      sync();
      render(true);
    } else if ('card' in d) {
      const count = units[unit].cards.length;
      card = (card + count + Number(d.card)) % count;
      back = false;
      showCard();
    } else if (t.id === 'flash') {
      back = !back;
      showCard();
    } else if (t.id === 'print') window.print();
  });
})();
