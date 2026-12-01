/* Чтение с разбором слов, песни, «Мой текст», «Мои слова», задание дня, план. */
(() => {
  const A = window.App, { h, ico, say, sayBtn, toast, lower, S, Store, VIDX, conj, open } = A;
  const $ = s => document.querySelector(s);
  const TFULL = { pres: 'Presente — настоящее время', pps: 'Pretérito Perfeito — законченное прошлое', imp: 'Pretérito Imperfeito — длительное или привычное прошлое' };
  const PRON = { se: 'себя / -ся (возвратная частица)', me: 'меня, мне', te: 'тебя, тебе', lhe: 'ему, ей, вам', lhes: 'им, вам', o: 'его (объект)', a: 'её (объект)', os: 'их', as: 'их (ж.р.)', nos: 'нас, нам', vos: 'вас', lo: 'его', la: 'её', no: 'его', na: 'её' };

  /* словарь из тематических колод: одно слово без артикля → перевод */
  const LEX = new Map();
  for (const t of [...TOPICS, ...(window.BOOKS || []), ...(window.BASIC_PACKS || [])]) for (const w of t.words) for (const part of w[0].split(' / ')) {
    const bare = lower(part).replace(/^(o|a|os|as|um|uma)\s+/, '').replace(/[!?.…]/g, '').trim();
    if (bare && !bare.includes(' ') && !LEX.has(bare)) LEX.set(bare, { pt: w[0], ru: w[1], topic: t.title });
  }
  /* бразильские слова из пака «Бразильский → европейский»: подсказываем, как говорят в Португалии */
  const BRW = new Map();
  for (const w of window.BR_PT || []) { const bare = lower(w[0]).replace(/^(o|a|os|as)\s+/, ''); if (!/[\s,]/.test(bare)) BRW.set(bare, w); }
  const known = w => window.GLOSS[w] ? { ru: GLOSS[w][0] } : LEX.get(w) || (VIDX.get(w) ? { ru: VIDX.get(w)[0].v.ru } : null);

  function verbEntry(r) {
    const v = r.v;
    if (r.t === 'inf') return { k: 'Глагол · инфинитив', m: `${v.inf} — ${v.ru}`, g: 'Начальная форма глагола.', v: true };
    if (r.t === 'part') return { k: 'Глагол ' + v.inf, m: v.ru, g: 'Particípio (причастие), ' + ['м.р.', 'ж.р.', 'м.р. мн.ч.', 'ж.р. мн.ч.'][r.g] + '. Пример: feito — сделанный.', v: true };
    const irr = r.p.some(i => conj(v).x[r.t][i]);
    return { k: 'Глагол ' + v.inf + (irr ? ' · неправильная форма' : ''), m: v.ru, g: `${TFULL[r.t]}; лицо: ${r.p.map(i => A.PERS[i]).join(' или ')}.`, v: true };
  }
  function lookup(raw) {
    const w = lower(raw).replace(/^[-'’]+|[-'’]+$/g, '').replace(/’/g, "'");
    const out = [];
    const g = GLOSS[w];
    if (g) out.push({ k: 'Словарь кота', m: g[0], g: g[1] });
    const br = BRW.get(w);
    if (br) out.push({ k: 'Бразильский вариант', m: br[1], g: br[4] });
    for (const r of VIDX.get(w) || []) out.push(verbEntry(r));
    if (w.includes('-') && !g) {
      const [first, ...rest] = w.split('-');
      const vr = VIDX.get(first) || [];
      vr.forEach(r => out.push(verbEntry(r)));
      if (!vr.length && known(first)) out.push({ k: 'Слово', m: known(first).ru, g: first });
      for (const p of rest) {
        if (PRON[p]) out.push({ k: 'Местоимение -' + p, m: PRON[p], g: 'В Португалии безударное местоимение ставится после глагола через дефис: chama-se, dá-me, comeu-o.' });
        else if (first.endsWith(p)) { out.push({ k: 'Эхо в песне', m: 'повтор последнего слога', g: 'Так поют для ритма: gato-to, morreu-reu.' }); break; }
      }
    }
    const lx = LEX.get(w);
    if (lx && !br && !out.some(e => e.m === lx.ru)) out.push({ k: 'Из темы «' + lx.topic + '»', m: lx.ru, g: lx.pt });
    if (!out.length) {
      const tries = [];
      if (w.endsWith('ões') || w.endsWith('ães')) tries.push([w.slice(0, -3) + 'ão', 'мн. число от']);
      if (w.endsWith('es')) tries.push([w.slice(0, -2), 'мн. число от']);
      if (w.endsWith('s')) tries.push([w.slice(0, -1), 'мн. число от']);
      if (w.endsWith('as')) tries.push([w.slice(0, -2) + 'o', 'ж.р. мн.ч. от']);
      if (w.endsWith('a')) tries.push([w.slice(0, -1) + 'o', 'ж.р. от']);
      for (const [base, how] of tries) { const k = known(base); if (k) { out.push({ k: 'Форма слова', m: k.ru, g: `${how} «${base}»` }); break; } }
      if (/(z?inh[oa]s?)$/.test(w)) out.push({ k: 'Уменьшительная форма', m: 'суффикс -inho / -inha', g: 'Ласкательное: gatinho — котик, pouquinho — чуточку.' });
    }
    return out;
  }

  /* ---------- текст из слов, на которые можно нажать ---------- */
  const WORD = /[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/gu;
  function tokens(text) {
    const frag = document.createDocumentFragment(); let last = 0;
    for (const m of text.matchAll(WORD)) {
      if (m.index > last) frag.append(text.slice(last, m.index));
      frag.append(h('span', { class: 'w', 'data-w': m[0] }, m[0]));
      last = m.index + m[0].length;
    }
    if (last < text.length) frag.append(text.slice(last));
    return frag;
  }
  function sentenceOf(text, word) {
    const parts = text.match(/[^.!?…]+[.!?…»]*/g) || [text];
    return (parts.find(p => p.includes(word)) || text).trim().slice(0, 300);
  }
  const savedSet = () => new Set(S.words.map(w => lower(w.w)));
  function markSaved(root) { const set = savedSet(); root.querySelectorAll('.w').forEach(s => s.classList.toggle('saved', set.has(lower(s.dataset.w)))); }
  function readerize(root) {
    root.addEventListener('click', e => {
      const s = e.target.closest('.w'); if (!s) return;
      const holder = s.closest('[data-text]');
      showWord(s.dataset.w, holder ? sentenceOf(holder.dataset.text, s.dataset.w) : '', s, root);
    });
    markSaved(root);
  }

  /* ---------- всплывающая карточка слова ---------- */
  A.lookup = lookup;
  const pop = $('#pop');
  function closePop() { pop.classList.remove('on'); document.querySelectorAll('.w.sel').forEach(x => x.classList.remove('sel')); }
  A.closePop = closePop;
  function popHead(title, extra) {
    return h('div', { class: 'hw' }, h('b', null, title), extra || null,
      h('button', { class: 'ibtn', 'aria-label': 'Закрыть', html: ico('x'), onclick: closePop }));
  }
  function anBlock(e) { return h('div', { class: 'an' }, h('div', { class: 'k' + (e.v ? ' v' : '') }, e.k), h('div', { class: 'm' }, e.m), e.g ? h('div', { class: 'g' }, e.g) : null); }
  function claudeErr(e, box) {
    const c = e && e.code;
    box.innerHTML = '';
    if (c === 'not_granted' || c === 'sampling_disabled' || c === 'capability_disabled' || c === 'not_declared') { Store.sample = null; box.append(anBlock({ k: 'Claude', m: 'Claude недоступен в этом окне.', g: 'Словарь кота и Priberam работают без него.' })); }
    else if (c === 'rate_limited') box.append(anBlock({ k: 'Claude', m: 'Слишком много вопросов подряд.', g: 'Подожди минуту и спроси снова.' }));
    else if (c !== 'cancelled') box.append(anBlock({ k: 'Claude', m: 'Не получилось получить ответ.', g: 'Попробуй ещё раз чуть позже.' }));
  }
  /* ---------- перевод из сети: когда кот слово не знает, а Claude рядом нет ----------
     MyMemory даёт русский перевод, английский Викисловарь — начальную форму и грамматику. Ответы копятся в браузере. */
  const WEB_KEY = 'kot-web';
  let webMemo = {}; try { webMemo = JSON.parse(localStorage.getItem(WEB_KEY) || '{}'); } catch (e) { }
  function memoSave() {
    const keys = Object.keys(webMemo); if (keys.length > 3000) keys.slice(0, 500).forEach(k => delete webMemo[k]);
    try { localStorage.setItem(WEB_KEY, JSON.stringify(webMemo)); } catch (e) { }
  }
  const POS_RU = { Verb: 'глагол', Noun: 'существительное', Adjective: 'прилагательное', Adverb: 'наречие', Preposition: 'предлог', Pronoun: 'местоимение', Conjunction: 'союз', Article: 'артикль', Determiner: 'определитель', Contraction: 'слияние', Interjection: 'междометие', Numeral: 'числительное', Participle: 'причастие', 'Proper noun': 'имя собственное' };
  const GRAM = [['present indicative', 'Presente'], ['preterite indicative', 'Pretérito Perfeito'], ['imperfect indicative', 'Imperfeito'], ['pluperfect indicative', 'Mais-que-perfeito'],
    ['future indicative', 'Futuro'], ['conditional', 'Condicional'], ['present subjunctive', 'Presente do Conjuntivo'], ['imperfect subjunctive', 'Imperfeito do Conjuntivo'],
    ['future subjunctive', 'Futuro do Conjuntivo'], ['negative imperative', 'Imperativo с não'], ['affirmative imperative', 'Imperativo'], ['imperative', 'Imperativo'],
    ['personal infinitive', 'Infinitivo pessoal'], ['gerund', 'Gerúndio'], ['past participle', 'Particípio'], ['first', '1-е'], ['second', '2-е'], ['third', '3-е'], ['-person', ' лицо'],
    ['singular', 'ед. ч.'], ['plural', 'мн. ч.'], ['masculine', 'м. р.'], ['feminine', 'ж. р.'], ['diminutive', 'уменьшительное'], ['augmentative', 'увеличительное'], ['superlative', 'превосходная степень']];
  const GRAM_HINT = /person|singular|plural|participle|infinitive|gerund|imperative|feminine|masculine|diminutive|augmentative|superlative/i;
  const gramRu = s => GRAM.reduce((t, [en, ru]) => t.split(en).join(ru), s.toLowerCase()).replace(/\//g, ' и ').replace(/\s+/g, ' ').trim();
  async function getJSON(url) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 8000);
    try { const r = await fetch(url, { signal: ac.signal }); return r.ok ? await r.json() : null; } finally { clearTimeout(t); }
  }
  async function mmTranslate(q) {
    const j = await getJSON('https://api.mymemory.translated.net/get?langpair=pt-PT|ru-RU&q=' + encodeURIComponent(q));
    const text = (j && j.responseData && j.responseData.translatedText) || '';
    if (j && (+j.responseStatus === 429 || /MYMEMORY WARNING/i.test(text))) throw Object.assign(new Error('quota'), { quota: true });
    return j ? { text, matches: j.matches || [] } : null;
  }
  async function webWord(raw) {
    const w = lower(raw);
    if (webMemo[w]) return webMemo[w];
    const [mm, wk] = await Promise.allSettled([mmTranslate(raw), getJSON('https://en.wiktionary.org/api/rest_v1/page/definition/' + encodeURIComponent(w))]);
    const r = {};
    if (mm.status === 'rejected' && mm.reason && mm.reason.quota) r.quota = true;
    if (mm.status === 'fulfilled' && mm.value) {
      /* в памяти MyMemory много случайных переводов от анонимов: выше ставим машинный перевод и Википедию,
         остальное — только если лучше ничего нет; и только короткие чисто русские варианты */
      const { text, matches } = mm.value, rank = m => m['created-by'] === 'MT!' ? 3 : m['created-by'] === 'Wikipedia' || +m.quality >= 70 ? 2 : 1;
      const list = [...matches.filter(m => m.match >= .85).map(m => ({ t: m.translation, s: rank(m) })), { t: text, s: 1 }]
        .map(x => ({ t: String(x.t || '').trim().toLocaleLowerCase('ru'), s: x.s })).filter(x => /^[а-яё][а-яё\s,()-]*$/i.test(x.t) && x.t.length < 30)
        .sort((a, b) => b.s - a.s);
      r.ru = [...new Set(list.filter((x, i) => i === 0 || x.s >= 2).map(x => x.t))].slice(0, 3).join(', ');
    }
    const en = [];
    for (const e of (wk.status === 'fulfilled' && wk.value && wk.value.pt) || []) for (const d of e.definitions || []) {
      const t = String(d.definition || '').replace(/<[^>]+>/g, '').trim(); if (!t) continue;
      const f = t.match(/^(.+?) of ([\p{L}-]+)/u);
      if (f && GRAM_HINT.test(f[1])) { if (!r.form) Object.assign(r, { lemma: f[2], form: gramRu(f[1]), pos: POS_RU[e.partOfSpeech] || '' }); }
      else if (en.length < 2) { en.push(t.replace(/\s*\([^)]*\)/g, '')); r.pos = r.pos || POS_RU[e.partOfSpeech] || ''; }
    }
    if (en.length) r.en = [...new Set(en.join('; ').split(/[;,]\s*/).filter(Boolean))].slice(0, 4).join(', ');
    if (!r.quota && (r.ru || r.form || r.en)) { webMemo[w] = r; memoSave(); }
    return r;
  }
  /* разбор из сети в виде записи словаря: перевод, «от comer: 3-е лицо ед. ч. Pretérito Perfeito» */
  function webEntry(raw, r) {
    const lemma = r.lemma && lower(r.lemma) !== lower(raw) ? r.lemma : '', lk = lemma && known(lower(lemma));
    const from = lemma ? `от ${lemma}${lk ? ' — ' + lk.ru : ''}${r.form ? ': ' + r.form : ''}` : r.form;
    const m = r.ru || (lk && lk.ru) || r.en || '';
    return { k: (r.pos ? r.pos + ' · ' : '') + (r.ru ? 'из сети' : 'Викисловарь'), m, g: [from, r.en && m !== r.en ? 'англ.: ' + r.en : '', r.quota ? 'Лимит русских переводов на сегодня кончился, завтра снова заработает.' : ''].filter(Boolean).join('. ') };
  }
  async function showWeb(raw, box, entries) {
    box.append(anBlock({ k: 'Ищу в сети', m: '…' }));
    let r = {}; try { r = await webWord(raw); } catch (e) { }
    box.innerHTML = '';
    if (!r.ru && !r.form && !r.en) {
      box.append(anBlock({ k: 'Перевод не нашёлся', m: r.quota ? 'Лимит бесплатных переводов на сегодня кончился.' : 'Ни у кота, ни в сети.', g: r.quota ? 'Завтра снова заработает. Пока можно открыть Priberam.' : 'Проверь интернет или открой толковый словарь Priberam.' }));
      return;
    }
    const e = webEntry(raw, r);
    box.append(anBlock(e));
    entries.unshift(e);
    const sw = S.words.find(x => lower(x.w) === lower(raw));
    if (sw && !sw.ru) { sw.ru = e.m; sw.g = e.g; Store.save('words'); }
  }
  async function phraseWeb(ctx, box) {
    const key = 's:' + ctx, out = anBlock({ k: 'Перевод фразы · из сети', m: webMemo[key] || 'Перевожу…' });
    box.innerHTML = ''; box.append(out);
    if (webMemo[key]) return;
    try {
      const r = await mmTranslate(ctx.slice(0, 480));
      if (!r || !r.text) throw new Error('empty');
      out.querySelector('.m').textContent = webMemo[key] = r.text; memoSave();
    } catch (e) { out.querySelector('.m').textContent = e.quota ? 'Лимит бесплатных переводов на сегодня кончился, завтра снова заработает.' : 'Не получилось перевести. Проверь интернет.'; }
  }
  function showWord(raw, ctx, span, root) {
    document.querySelectorAll('.w.sel').forEach(x => x.classList.remove('sel'));
    if (span) span.classList.add('sel');
    const entries = lookup(raw);
    pop.innerHTML = '';
    pop.append(popHead(raw, sayBtn(raw)));
    const webBox = h('div'), aiBox = h('div');
    if (entries.length) entries.forEach(e => pop.append(anBlock(e)));
    else if (Store.sample) pop.append(anBlock({ k: 'Нет в словаре кота', m: 'Это слово кот пока не знает.', g: 'Спроси Claude или открой толковый словарь Priberam.' }));
    else showWeb(raw, webBox, entries);
    pop.append(webBox, aiBox);
    const isSaved = savedSet().has(lower(raw));
    const saveBtn = h('button', { class: 'btn gold', disabled: isSaved ? true : null, onclick: () => {
      const best = entries[0];
      S.words.unshift({ w: raw, ru: best ? best.m : '', g: best ? best.g || '' : '', ctx, at: Date.now() });
      Store.save('words'); saveBtn.disabled = true; saveBtn.textContent = 'Сохранено ✓';
      if (root) markSaved(root); toast('Слово в «Моих словах»');
    } }, isSaved ? 'Уже в моих словах' : 'В мои слова');
    const acts = h('div', { class: 'acts' }, saveBtn);
    if (Store.sample) {
      acts.append(h('button', { class: 'btn', onclick: async ev => {
        ev.currentTarget.disabled = true; aiBox.innerHTML = ''; aiBox.append(anBlock({ k: 'Claude', m: 'Думаю…' }));
        try {
          const r = await Store.sample.json(`Ты — репетитор европейского португальского (pt-PT) для русскоязычной ученицы уровня A1–A2, живущей в Лиссабоне. Разбери слово «${raw}» в предложении: «${ctx || raw}». Ответь только JSON-объектом: {"lemma": "начальная форма", "pos": "часть речи по-русски", "form": "грамматическая форма по-русски (время, лицо, число, род) или пустая строка", "ru": "перевод в этом контексте", "note": "одно короткое пояснение: особенность pt-PT, устойчивое выражение или отличие от бразильского варианта; или пустая строка"}`, { modelTier: 'quick' });
          aiBox.innerHTML = '';
          aiBox.append(anBlock({ k: 'Claude · ' + (r.pos || 'разбор'), m: (r.ru || '') + (r.lemma && lower(r.lemma) !== lower(raw) ? ` (от ${r.lemma})` : ''), g: [r.form, r.note].filter(Boolean).join('. ') }));
          const sw = S.words.find(x => lower(x.w) === lower(raw));
          if (sw && (!sw.ru || !entries.length)) { sw.ru = r.ru || sw.ru; sw.g = [r.lemma, r.form].filter(Boolean).join(' · '); Store.save('words'); }
          entries.unshift({ k: 'Claude', m: r.ru || '', g: [r.lemma, r.form].filter(Boolean).join(' · ') });
        } catch (e) { claudeErr(e, aiBox); }
      } }, 'Спросить Claude'));
      if (ctx && ctx !== raw) acts.append(h('button', { class: 'btn', onclick: async ev => {
        ev.currentTarget.disabled = true; aiBox.innerHTML = '';
        const out = anBlock({ k: 'Перевод фразы', m: 'Думаю…' }); aiBox.append(out);
        try {
          await Store.sample(`Переведи на русский предложение на европейском португальском и коротко (2–3 пункта) поясни грамматику, которая может быть непонятна ученице уровня A1–A2. Если в предложении есть бразильские слова или конструкции, отметь, как сказать в Португалии. Ответ — простой текст без markdown. Предложение: «${ctx}»`,
            { modelTier: 'quick', onText: ({ text }) => { out.querySelector('.m').textContent = text; } });
        } catch (e) { claudeErr(e, aiBox); }
      } }, 'Перевести фразу'));
    } else if (ctx && ctx !== raw) acts.append(h('button', { class: 'btn', onclick: ev => { ev.currentTarget.disabled = true; phraseWeb(ctx, aiBox); } }, 'Перевести фразу'));
    acts.append(h('a', { class: 'btn ghost', href: 'https://dicionario.priberam.org/' + encodeURIComponent(lower(raw)), target: '_blank', rel: 'noopener', html: 'Priberam ' + '↗' }));
    pop.append(acts);
    pop.classList.add('on');
  }
  A.showCardPop = c => {
    pop.innerHTML = ''; pop.append(popHead(c.pt));
    const b = A.backContent(c); b.style.padding = '8px 0 0'; b.querySelector('.bh') && b.querySelector('.bh').remove();
    pop.append(h('div', { class: 'an' }, h('div', { class: 'm' }, c.ru)), b);
    pop.classList.add('on');
  };

  /* ---------- размер шрифта в читалке ---------- */
  let rs = 21; try { rs = +localStorage.getItem('kot-rs') || 21; } catch (e) { }
  function sizeBtns(extra, target) {
    const set = d => { rs = Math.max(16, Math.min(30, rs + d)); target.style.setProperty('--rs', rs + 'px'); try { localStorage.setItem('kot-rs', rs); } catch (e) { } };
    extra.append(h('div', { style: 'display:flex;gap:6px' }, h('button', { class: 'ibtn', 'aria-label': 'Мельче', onclick: () => set(-2) }, 'A−'), h('button', { class: 'ibtn', 'aria-label': 'Крупнее', onclick: () => set(2) }, 'A+')));
    target.style.setProperty('--rs', rs + 'px');
  }

  /* ---------- сказки ---------- */
  A.openStories = () => open('Налево — сказка', w => {
    w.append(h('p', { class: 'lead' }, 'Короткие истории про кота и Лиссабон. Нажми на любое слово — кот скажет, что это и в какой оно форме. Кнопка с динамиком читает абзац вслух.'));
    for (const s of STORIES) w.append(h('div', { class: 'row' }, h('div', { class: 't' }, h('b', null, s.title), h('span', null, s.ru + ' · ' + s.level)), h('button', { class: 'btn gold', onclick: () => openStory(s.id) }, 'Читать')));
  });
  function openStory(id) {
    const s = STORIES.find(x => x.id === id); if (!s) return;
    open(s.title, (w, extra) => {
      const box = h('div', { class: 'reader' });
      sizeBtns(extra, box);
      let all = false; const trs = [];
      w.append(h('div', { class: 'chips' }, h('span', { class: 'tag' + (s.tale ? ' irr' : '') }, s.level),
        h('button', { class: 'chip', onclick: e => { all = !all; trs.forEach(t => t.hidden = !all); e.currentTarget.classList.toggle('on', all); } }, 'Весь перевод')));
      for (const [pt, ru] of s.paras) {
        const tr = h('p', { class: 'tr', hidden: true }, ru); trs.push(tr);
        box.append(h('div', { 'data-text': pt }, h('p', null, tokens(pt)),
          h('div', { class: 'ptools' }, sayBtn(pt, true), h('button', { class: 'chip', onclick: () => tr.hidden = !tr.hidden }, 'RU')), tr));
      }
      w.append(box);
      readerize(box);
      const next = STORIES[STORIES.indexOf(s) + 1];
      w.append(h('div', { class: 'chips' }, h('button', { class: 'btn', onclick: () => A.openWords() }, 'Мои слова'), next ? h('button', { class: 'btn gold', onclick: () => { A.back(); openStory(next.id); } }, 'Дальше: ' + next.title) : null));
    });
  }
  A.openStory = openStory;

  /* ---------- песни ---------- */
  A.openSongs = () => open('Направо — песня', w => {
    w.append(h('p', { class: 'lead' }, 'Народные песни с переводом построчно и разбором слов. Ниже — что послушать, чтобы привыкать к португальскому на слух.'));
    for (const s of SONGS) w.append(h('div', { class: 'row' }, h('div', { class: 't' }, h('b', null, s.title), h('span', null, s.ru)), h('button', { class: 'btn gold', onclick: () => openSong(s.id) }, 'Открыть')));
    w.append(h('h4', null, 'Что послушать'), h('p', { class: 'lead', style: 'font-size:14px' }, 'Слушай и лови эти слова. Полный текст песни легко найти по названию.'));
    const list = h('div', { class: 'list' });
    for (const l of LISTEN) list.append(h('div', { class: 'li' }, h('div', { class: 't' }, h('b', null, l.song), h('span', null, l.who + ' — ' + l.about), h('span', { style: 'color:var(--mist)' }, l.words)),
      h('a', { class: 'btn ghost', href: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(l.who + ' ' + l.song), target: '_blank', rel: 'noopener' }, 'Слушать ↗')));
    w.append(list);
  });
  function openSong(id) {
    const s = SONGS.find(x => x.id === id); if (!s) return;
    open(s.title, (w, extra) => {
      const box = h('div', { class: 'reader' }); sizeBtns(extra, box);
      let shown = true; const trs = [];
      w.append(h('div', { class: 'note' }, s.about),
        h('div', { class: 'chips' }, h('button', { class: 'chip', onclick: () => say(s.lines.map(l => l[0]).join('. ')) }, 'Прочитать целиком'),
          h('button', { class: 'chip on', onclick: e => { shown = !shown; trs.forEach(t => t.hidden = !shown); e.currentTarget.classList.toggle('on', shown); } }, 'Перевод')));
      for (const [pt, ru] of s.lines) {
        const tr = h('p', { class: 'tr', style: 'margin-bottom:10px' }, ru); trs.push(tr);
        box.append(h('div', { 'data-text': pt, style: 'display:flex;gap:10px;align-items:flex-start' }, h('div', { style: 'flex:1;min-width:0' }, h('p', { class: 'line' }, tokens(pt)), tr), sayBtn(pt, true)));
      }
      w.append(box); readerize(box);
    });
  }

  /* ---------- мой текст ---------- */
  A.openMyText = book => open('Мой текст', (w, extra) => {
    const bk = book && book.title ? book : null;
    let draft = ''; try { draft = localStorage.getItem('kot-mytext') || ''; } catch (e) { }
    const ta = h('textarea', { id: 'mytext', placeholder: 'Вставь сюда абзац из «Алисы», «Гарри Поттера» или любого португальского текста…' });
    ta.value = draft || 'A Alice estava a começar a ficar muito cansada de estar sentada ao lado da irmã, sem nada para fazer.';
    const box = h('div', { class: 'reader' }); sizeBtns(extra, box);
    const info = h('p', { class: 'lead', style: 'font-size:14px' });
    const setInfo = () => { info.textContent = Store.sample ? 'Слова из словаря кота разберутся сразу. Незнакомые можно спросить у Claude прямо в карточке слова.' : 'Нажми на любое слово. Если кот его не знает, он найдёт его в интернете: перевод — в MyMemory, начальную форму и грамматику — в Викисловаре (CC BY-SA). Найденное запоминается в этом браузере.'; };
    setInfo(); document.addEventListener('kot:sample', setInfo, { once: true });
    const go = () => {
      const text = ta.value.trim(); try { localStorage.setItem('kot-mytext', ta.value); } catch (e) { }
      box.innerHTML = '';
      for (const para of text.split(/\n\s*\n|\n/).filter(p => p.trim())) box.append(h('div', { 'data-text': para }, h('p', { style: 'margin-bottom:14px' }, tokens(para))));
    };
    w.append(h('p', { class: 'lead' }, bk
      ? `Вставь абзац из «${bk.title}» — каждое слово станет кликабельным.` + (bk.v === 'br' ? ' Книга бразильская: частые бразильские слова кот узнаёт и подсказывает, как говорят в Португалии.' : ' Читай по чуть-чуть: одна страница в день уже много.')
      : 'Вставь абзац из своей книги — каждое слово станет кликабельным. Читай по чуть-чуть: одна страница в день уже много.'), ta,
      h('div', { class: 'chips' }, h('button', { class: 'btn gold', onclick: go }, 'Разметить текст'), h('button', { class: 'btn ghost', onclick: () => say(ta.value) }, 'Прочитать вслух')), info, box);
    readerize(box); go();
  });

  /* ---------- книжная полка ---------- */
  A.openBooks = () => open('Книжная полка', w => {
    const all = A.decks(), D = id => all.find(d => d.id === id);
    const learn = (id, label) => h('button', { class: 'btn gold', onclick: () => A.startDeck(id) }, label);
    const list = id => h('button', { class: 'btn ghost', onclick: () => A.openDeck(id) }, 'Список');
    w.append(h('p', { class: 'lead' }, 'Книги по уровням. Сами тексты защищены авторским правом, поэтому кот их не хранит. Возьми книгу, бумажную или электронную, и вставляй по абзацу в «Мой текст»: там каждое слово нажимается. А здесь — слова, которые стоит выучить до чтения, и что учесть.'));
    const br = D('br');
    if (br) w.append(h('div', { class: 'note' }, h('b', null, 'Три книги здесь бразильские. '), 'Читать их полезно, но говорить так в Лиссабоне не стоит. Начни с пака о главных отличиях: você и tu, ônibus и autocarro, estou fazendo и estou a fazer.'),
      h('div', { class: 'row' }, h('div', { class: 't' }, h('b', null, br.title), h('span', null, A.deckSub(br))), list('br'), learn('br', 'Учить')));
    for (const b of window.BOOKS || []) {
      const d = D(b.id); if (!d) continue;
      w.append(h('div', { class: 'stage-c book' },
        h('div', { class: 'chips' }, h('span', { class: 'tag' }, b.lvl), h('span', { class: 'tag' + (b.v === 'pt' ? ' irr' : '') }, b.v === 'pt' ? 'Португалия' : 'Бразилия')),
        h('h5', null, b.title), h('div', { class: 'by' }, b.by),
        h('p', null, b.about), h('div', { class: 'note' }, b.heed),
        h('div', { class: 'goal' }, `Слова перед чтением: ${A.deckSub(d)}`),
        h('div', { class: 'chips' }, learn(b.id, 'Учить слова'), list(b.id), h('button', { class: 'btn ghost', onclick: () => A.openMyText(b) }, 'Вставить страницу'))));
    }
  });

  /* ---------- мои слова ---------- */
  A.openWords = () => open('Мои слова', w => {
    const draw = () => {
      w.innerHTML = '';
      w.append(h('p', { class: 'lead' }, Store.db
        ? 'Слова, которые ты сохранила при чтении. Из слов с переводом собирается колода. Можешь написать мне в чате «сделай карточки из моих слов» — я увижу этот список и соберу колоду с примерами.'
        : 'Слова, которые ты сохранила при чтении. Из слов с переводом собирается колода. Список хранится только в этом браузере. Чтобы получить из него карточки с примерами, скопируй его и вставь в чат с Claude.'));
      const withRu = S.words.filter(x => x.ru).length, missing = S.words.filter(x => !x.ru);
      const row = h('div', { class: 'chips' });
      if (withRu) row.append(h('button', { class: 'btn gold', onclick: () => A.startDeck('mine') }, `Учить карточками (${withRu})`));
      if (!Store.db && S.words.length) row.append(h('button', { class: 'btn', onclick: async () => {
        const text = 'Мои слова из «Кота учёного»:\n' + S.words.map(x => `${x.w} — ${x.ru || '?'}${x.ctx ? ' («' + x.ctx + '»)' : ''}`).join('\n');
        try { await navigator.clipboard.writeText(text); toast('Список скопирован — вставь его в чат'); }
        catch (e) { const ta = h('textarea', { readonly: true }); ta.value = text; row.after(ta); ta.select(); toast('Выдели и скопируй текст ниже'); }
      } }, 'Скопировать список'));
      if (Store.sample && missing.length) row.append(h('button', { class: 'btn', onclick: async ev => {
        ev.currentTarget.disabled = true; ev.currentTarget.textContent = 'Claude думает…';
        try {
          const r = await Store.sample.json('Ты — репетитор европейского португальского (pt-PT). Для каждого слова дай перевод на русский в данном контексте и короткую грамматическую пометку (начальная форма, время или род). Ответь только JSON-массивом [{"w": "слово как дано", "ru": "перевод", "g": "пометка"}] в том же порядке. Слова: ' + JSON.stringify(missing.slice(0, 40).map(x => ({ w: x.w, ctx: x.ctx || '' }))), { modelTier: 'quick' });
          if (Array.isArray(r)) for (const it of r) { const sw = S.words.find(x => lower(x.w) === lower(String(it.w || ''))); if (sw && it.ru) { sw.ru = String(it.ru); sw.g = String(it.g || ''); } }
          Store.save('words'); toast('Переводы добавлены');
        } catch (e) { toast(e && e.code === 'rate_limited' ? 'Слишком много запросов, попробуй позже' : 'Claude сейчас не ответил'); }
        draw();
      } }, `Перевести с Claude (${missing.length})`));
      else if (missing.length) row.append(h('button', { class: 'btn', onclick: async ev => {
        const b = ev.currentTarget; b.disabled = true;
        let done = 0;
        for (const sw of missing.slice(0, 40)) {
          b.textContent = `Ищу в сети… ${done + 1} из ${Math.min(missing.length, 40)}`;
          try { const r = await webWord(sw.w); if (r.ru || r.form || r.en) { const e = webEntry(sw.w, r); sw.ru = e.m; sw.g = e.g; done++; } } catch (e) { }
        }
        Store.save('words'); toast(done ? `Нашлись переводы: ${done}` :'Перевести не получилось. Проверь интернет.');
        draw();
      } }, `Перевести из сети (${missing.length})`));
      w.append(row);
      if (!S.words.length) { w.append(h('div', { class: 'note' }, 'Пока пусто. Открой любую историю, нажми на слово и выбери «В мои слова».')); return; }
      const list = h('div', { class: 'list' });
      S.words.forEach((x, i) => list.append(h('div', { class: 'li' },
        h('div', { class: 't' }, h('b', null, x.w), h('span', null, x.ru || 'без перевода'), x.ctx ? h('span', { style: 'font-style:italic;color:var(--mist)' }, x.ctx) : null),
        sayBtn(x.w, true),
        h('button', { class: 'say sm', 'aria-label': 'Удалить', html: ico('x'), onclick: () => { S.words.splice(i, 1); Store.save('words'); draw(); } }))));
      w.append(list);
    };
    draw();
  });

  /* ---------- задание дня ---------- */
  A.openMission = () => open('Задание дня', w => {
    const i = A.missionIndex(), m = MISSIONS[i], done = S.missions[A.todayKey()] != null;
    const total = Object.keys(S.missions).length;
    w.append(h('div', { class: 'stage-c' }, h('div', { class: 'wk' }, 'Сегодня · в реальном Лиссабоне'), h('h5', null, m.title), h('div', null, m.task),
      ...m.phrases.map(([pt, ru]) => h('div', { class: 'ex', style: 'display:flex;gap:10px;align-items:center;margin-top:6px' }, h('div', { style: 'flex:1' }, h('span', { style: 'font-family:var(--f-display);font-size:19px' }, pt), h('i', null, ru)), sayBtn(pt, true)))));
    const btn = h('button', { class: 'btn gold', disabled: done ? true : null, onclick: () => {
      S.missions[A.todayKey()] = i; Store.save('progress'); A.refreshLights();
      A.home('Parabéns!', 'Поздравляю! +3 огонька');
    } }, done ? 'Выполнено сегодня ✓' : 'Сделала! +3 огонька');
    w.append(h('div', { class: 'chips' }, btn), h('p', { class: 'lead', style: 'font-size:14px' }, `Выполнено заданий: ${total}. Каждое зажигает три огонька на дубе. Новое задание — завтра.`));
    w.append(h('h4', null, 'Все задания'));
    const list = h('div', { class: 'list' });
    MISSIONS.forEach(x => list.append(h('div', { class: 'li' }, h('div', { class: 't' }, h('b', null, x.title), h('span', null, x.task)))));
    w.append(list);
  });

  /* ---------- план ---------- */
  A.openPlan = () => open('План обучения', w => {
    const go = {
      irr: ['Неправильные глаголы', () => A.openDeck('irr')], reg: ['Правильные глаголы', () => A.openDeck('reg')],
      drill: ['Тренажёр форм', A.openDrill], songs: ['Песни', A.openSongs], mytext: ['Мой текст', A.openMyText], words: ['Мои слова', A.openWords], books: ['Книжная полка', A.openBooks],
      lessons: ['Уроки с репетитором', A.openLessons], phrases: ['Фразы на каждый день', () => A.openPackList('phrase')], fuse: ['Слияния предлогов', () => A.openPackList('fuse')]
    };
    for (const t of TOPICS) go[t.id] = [t.title, () => A.openDeck(t.id)];
    for (const s of STORIES) go[s.id] = [s.title, () => openStory(s.id)];
    for (const d of A.decks()) if (!go[d.id]) go[d.id] = [d.title, () => A.openDeck(d.id)];
    w.append(h('p', { class: 'lead' }, 'План идёт параллельно с «Gramática Ativa 1»: сначала настоящее время и слова для улицы, потом прошедшие времена и чтение. Если что-то уже прошла с репетитором — пролистывай карточками: «знаю» уберёт их надолго.'),
      h('div', { class: 'note' }, h('b', null, 'Каждый день, 20 минут. '), '10 минут карточек (сначала повторение), 5 минут чтения вслух с динамиком, одна фраза из задания дня — в реальном разговоре. Раз в неделю приноси репетитору «Мои слова» и спрашивай про то, что осталось непонятным.'));
    for (const st of PLAN) w.append(h('div', { class: 'stage-c' }, h('div', { class: 'wk' }, st.wk), h('h5', null, st.title),
      h('ul', null, ...st.grammar.map(g => h('li', null, g))),
      h('div', { class: 'goal' }, 'Темы: ' + st.topics), h('div', { class: 'goal' }, 'Цель: ' + st.goal),
      h('div', { class: 'chips' }, ...st.open.filter(k => go[k]).map(k => h('button', { class: 'chip', onclick: go[k][1] }, go[k][0])))));
  });
})();
