/* Ядро: хранилище, спряжение, озвучка, меню, экраны, карточки, тренажёр. */
(() => {
  const $ = s => document.querySelector(s);
  const DAY = 864e5, INT = [0, 1, 3, 7, 16, 40], NEW_PER_ROUND = 15;
  const PERS = ['eu', 'tu', 'ele / ela / você', 'nós', 'eles / elas / vocês'];
  const PERS_SHORT = ['eu', 'tu', 'ele', 'nós', 'eles'];
  const TNAME = { pres: 'Presente', pps: 'Perfeito', imp: 'Imperfeito', part: 'Particípio', inf: 'инфинитив' };

  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k]; if (v == null || v === false) continue;
      if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k === 'style') e.style.cssText = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) e.append(kid.nodeType ? kid : String(kid));
    return e;
  }
  const ICONS = {
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    cards: '<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>',
    leaf: '<path d="M5 19c0-8 6-14 15-14 0 9-6 15-14 15"/><path d="M5 19l7-7"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    key: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
    note: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    ext: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M19 14v6H4V5h6"/>',
    swap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    restart: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    shelf: '<path d="M5 4v15M9 4v15"/><path d="M13.5 5.5l4.5 13.5"/><path d="M3 20h18"/>',
    talk: '<path d="M3 5h12v8H8l-5 4z"/><path d="M15 9h6v8l-3-2h-6v-2"/>',
    merge: '<path d="M5 3v4a5 5 0 0 0 5 5h4a5 5 0 0 0 5-5V3"/><path d="M12 12v9"/>',
    folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'
  };
  const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
  let toastTimer;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600); }
  const lower = s => s.toLocaleLowerCase('pt-PT');
  const plain = s => lower(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  /* ================= хранилище ================= */
  const LS = 'kot-uchenyi-v1';
  const S = { p: {}, words: [], missions: {}, dir: 'pt' };
  try { Object.assign(S, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) { }
  const Store = {
    db: null, sample: null, decks: [], timers: {}, busy: {}, again: {},
    async init() {
      const C = window.claude;
      if (!C || !C.use) return;
      C.use('sample').then(s => { Store.sample = s; document.dispatchEvent(new Event('kot:sample')); }).catch(() => { });
      try {
        const db = await C.use('db'); if (!db) return;
        Store.db = db;
        const [pr, wd] = await Promise.all([db.doc('state/progress').get(), db.doc('state/words').get()]);
        if (pr.exists) { const d = pr.data(); S.p = Object.assign({}, S.p, d.p || {}); S.missions = Object.assign({}, S.missions, d.missions || {}); if (d.dir) S.dir = d.dir; }
        if (wd.exists) { const list = (wd.data().list || []); const seen = new Set(list.map(w => lower(w.w))); S.words = list.concat(S.words.filter(w => !seen.has(lower(w.w)))); }
        Store.local();
        const dk = await db.collection('decks').get();
        Store.decks = dk.docs.filter(d => d.exists).map(d => Object.assign({ id: d.id }, d.data()));
        document.dispatchEvent(new Event('kot:data'));
      } catch (e) { console.warn('db', e); }
    },
    local() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } },
    save(part) {
      Store.local();
      if (!Store.db) return;
      const parts = part ? [part] : ['progress', 'words'];
      for (const p of parts) { clearTimeout(Store.timers[p]); Store.timers[p] = setTimeout(() => Store.write(p), 1200); }
    },
    async write(p) {
      if (Store.busy[p]) { Store.again[p] = true; return; }
      Store.busy[p] = true;
      try {
        const body = p === 'progress' ? { p: S.p, missions: S.missions, dir: S.dir, at: Date.now() } : { list: S.words.slice(0, 600), at: Date.now() };
        await Store.db.doc('state/' + p).set(body);
      } catch (e) { console.warn('save', e); if (e && e.code === 'quota_exceeded') toast('Хранилище переполнено — прогресс сохранён только на этом устройстве'); }
      Store.busy[p] = false;
      if (Store.again[p]) { Store.again[p] = false; Store.write(p); }
    }
  };

  /* ================= спряжение ================= */
  const END = {
    ar: { pres: ['o', 'as', 'a', 'amos', 'am'], pps: ['ei', 'aste', 'ou', 'ámos', 'aram'], imp: ['ava', 'avas', 'ava', 'ávamos', 'avam'], part: 'ado' },
    er: { pres: ['o', 'es', 'e', 'emos', 'em'], pps: ['i', 'este', 'eu', 'emos', 'eram'], imp: ['ia', 'ias', 'ia', 'íamos', 'iam'], part: 'ido' },
    ir: { pres: ['o', 'es', 'e', 'imos', 'em'], pps: ['i', 'iste', 'iu', 'imos', 'iram'], imp: ['ia', 'ias', 'ia', 'íamos', 'iam'], part: 'ido' }
  };
  function regular(inf) {
    const g = inf.slice(-2), st = inf.slice(0, -2), e = END[g]; if (!e) return null;
    const f = { pres: e.pres.map(x => st + x), pps: e.pps.map(x => st + x), imp: e.imp.map(x => st + x), part: st + e.part };
    if (g === 'ar') {
      if (st.endsWith('c')) f.pps[0] = st.slice(0, -1) + 'quei';
      else if (st.endsWith('g')) f.pps[0] = st + 'uei';
      else if (st.endsWith('ç')) f.pps[0] = st.slice(0, -1) + 'cei';
    } else if (st.endsWith('c')) f.pres[0] = st.slice(0, -1) + 'ço';
    else if (st.endsWith('g')) f.pres[0] = st.slice(0, -1) + 'jo';
    return f;
  }
  function conj(v) {
    if (v._c) return v._c;
    const r = regular(v.inf) || { pres: [], pps: [], imp: [], part: '' };
    const f = { pres: v.pres || r.pres, pps: v.pps || r.pps, imp: v.imp || r.imp, part: v.part || r.part };
    const pure = regular(v.inf);
    const x = {};
    for (const k of ['pres', 'pps', 'imp']) x[k] = f[k].map((w, i) => !pure || pure[k][i] !== w);
    x.part = !pure || pure.part !== f.part;
    return (v._c = { f, x });
  }
  const ALLV = [...window.VERBS, ...[...(window.MORE_VERBS || []), ...(window.EXTRA_VERBS || [])].map(v => Object.assign({ t: 'reg', more: true }, v))];
  const VMAP = new Map(); for (const v of ALLV) if (!VMAP.has(v.inf)) VMAP.set(v.inf, v);
  const VIDX = new Map();
  function addIdx(form, rec) { const k = lower(form); if (!VIDX.has(k)) VIDX.set(k, []); VIDX.get(k).push(rec); }
  for (const v of ALLV) {
    const { f } = conj(v);
    addIdx(v.inf, { v, t: 'inf', p: [] });
    for (const t of ['pres', 'pps', 'imp']) {
      const by = {}; f[t].forEach((w, i) => { (by[w] = by[w] || []).push(i); });
      for (const w in by) addIdx(w, { v, t, p: by[w] });
    }
    if (f.part) { const b = f.part.slice(0, -1); [f.part, b + 'a', b + 'os', b + 'as'].forEach((w, i) => addIdx(w, { v, t: 'part', p: [], g: i })); }
  }

  /* ================= озвучка ================= */
  let voice = null, voiceWarned = false;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    voice = vs.find(v => /pt[-_]PT/i.test(v.lang)) || vs.find(v => /^pt/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function say(text) {
    if (!('speechSynthesis' in window)) { toast('Этот браузер не умеет озвучивать текст'); return; }
    if (!voice) pickVoice();
    if (voice && !/pt[-_]PT/i.test(voice.lang) && !voiceWarned) { voiceWarned = true; toast('Нашёлся только бразильский голос. Установи «Português (Portugal)» в настройках речи телефона'); }
    const u = new SpeechSynthesisUtterance(text.replace(/[«»—]/g, ' '));
    u.lang = 'pt-PT'; if (voice) u.voice = voice; u.rate = .88;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  const sayBtn = (text, sm) => h('button', { class: 'say' + (sm ? ' sm' : ''), 'aria-label': 'Произнести', html: ico('speaker'), onpointerdown: e => e.stopPropagation(), onclick: e => { e.stopPropagation(); say(typeof text === 'function' ? text() : text); } });

  /* ================= колоды ================= */
  const verbCard = v => ({ id: 'v:' + v.inf, kind: 'verb', v, pt: v.inf, ru: v.ru });
  const wordCard = (pref, w) => ({ id: pref + w[0], kind: 'word', pt: w[0], ru: w[1], ex: w[2], exRu: w[3], note: w[4] });
  /* карточка «только настоящее время»; у возвратных местоимение после глагола: chamo-me, chamamo-nos */
  const CL = ['me', 'te', 'se', 'nos', 'se'];
  function presCard(pk, [inf, ex, exRu, ru, note]) {
    const v = VMAP.get(inf); if (!v) return null;
    return { id: (pk.refl ? 'rf:' : 'pr:') + inf, kind: 'pres', refl: !!pk.refl, v, pt: pk.refl ? inf + '-se' : inf, ru: ru || v.ru, ex, exRu, note };
  }
  function presForms(c) {
    const { f, x } = conj(c.v);
    return { forms: f.pres.map((w, i) => c.refl ? (i === 3 ? w.replace(/s$/, '') + '-nos' : w + '-' + CL[i]) : w), x: x.pres };
  }
  const presIrr = c => conj(c.v).x.pres.some(Boolean);
  /* фразы из чата: слияния отмечены скобками — Vou {ao} médico; объект вместо записи — глагол на presente
     ({refl} — возвратный, {full} — карточка со всеми временами) */
  const unmark = s => s.replace(/[{}]/g, '');
  function phraseCard(pref, it) {
    if (!Array.isArray(it)) return it.full ? (VMAP.get(it.verb) ? verbCard(VMAP.get(it.verb)) : null) : presCard({ refl: it.refl }, [it.verb, it.ex, it.exRu, it.ru, it.note]);
    const [pt, ru, note] = it, p = unmark(pt);
    return { id: pref + p, kind: 'word', pt: p, mk: pt.includes('{') ? pt : null, ru, note };
  }
  function marked(s) {
    const f = document.createDocumentFragment();
    for (const part of s.split(/(\{[^}]+\})/)) if (part) f.append(part[0] === '{' ? h('b', { class: 'fz' }, part.slice(1, -1)) : part);
    return f;
  }
  const fusesOf = s => [...new Set([...s.matchAll(/\{([^}]+)\}/g)].map(m => lower(m[1])))].map(w => w + ' = ' + (window.FUSE[w] || ''));
  /* слияния: «формулы» (форма → из чего она, пример из фраз) и паки по десятку фраз */
  function fusionDecks() {
    const FP = window.FUSION_PACKS || [], all = FP.flatMap(pk => pk.items), forms = Object.keys(window.FUSE || {});
    const exOf = f => all.find(it => lower(it[0]).includes('{' + f + '}'));
    const formula = (id, title, sub, list) => ({ id, title, sub, fuse: true, cards: list.map(f => {
      const e = exOf(f); return e && { id: 's:' + id + ':' + f, kind: 'word', formula: true, pt: f, mk: '{' + f + '}', ru: FUSE[f], ex: unmark(e[0]), exRu: e[1] };
    }).filter(Boolean) });
    return [
      formula('slA', 'Формулы: предлог + артикль', 'do = de + o, à = a + a, num = em + um…', forms.slice(0, 24)),
      formula('slB', 'Формулы: dele, deste, nisso', 'с ele, ela, este, esse, aquele, isto…', forms.slice(24, 62)),
      formula('slC', 'Формулы: àquele, daqui, noutro, mo', 'с aquele, наречиями, outro и двумя местоимениями', forms.slice(62)),
      ...FP.map(pk => ({ id: pk.id, title: pk.title, sub: pk.sub, fuse: true, cards: pk.items.map(it => phraseCard('s:' + pk.id + ':', it)) }))
    ];
  }
  function decks() {
    const list = [
      { id: 'irr', title: 'Неправильные глаголы', sub: 'ser, estar, ter, ir, fazer…', verbs: true, cards: VERBS.filter(v => v.t === 'irr').map(verbCard) },
      { id: 'reg', title: 'Правильные глаголы', sub: '-ar, -er, -ir', verbs: true, cards: VERBS.filter(v => v.t === 'reg').map(verbCard) },
      ...TOPICS.map(t => ({ id: t.id, title: t.title, sub: t.sub, topic: true, cards: t.words.map(w => wordCard('w:' + t.id + ':', w)) })),
      { id: 'phr', title: 'Устойчивые выражения', sub: 'pois, se calhar, andar às aranhas…', cards: PHRASES.map(w => wordCard('p:', w)) },
      ...(window.PRES_PACKS || []).map(pk => ({ id: pk.id, title: pk.title, sub: pk.sub, pres: true,
        cards: pk.words ? pk.words.map(w => wordCard('k:', w)) : pk.items.map(it => presCard(pk, it)).filter(Boolean) })),
      ...(window.BASIC_PACKS || []).map(pk => ({ id: pk.id, title: pk.title, sub: pk.sub, basic: true, cards: pk.words.map(w => wordCard('b:' + pk.id + ':', w)) })),
      ...(window.PHRASE_PACKS || []).map(pk => ({ id: pk.id, title: pk.title, sub: pk.sub, phrase: true, cards: pk.items.map(it => phraseCard('f:' + pk.id + ':', it)).filter(Boolean) })),
      ...fusionDecks(),
      ...(window.LESSON_FOLDERS || []).flatMap(f => f.packs.map(pk => ({ id: pk.id, title: pk.title, sub: pk.sub, lesson: f.title, cards: pk.items.map(it => phraseCard('l:' + pk.id + ':', it)).filter(Boolean) }))),
      ...(window.BOOKS || []).map(b => ({ id: b.id, title: b.title + ' · слова', sub: 'слова перед чтением', book: true, cards: b.words.map(w => wordCard('bk:' + b.id + ':', w)) })),
      ...(window.BR_PT ? [{ id: 'br', title: 'Бразильский → европейский', sub: 'чтобы читать бразильские книги', book: true, cards: BR_PT.map(w => wordCard('br:', w)) }] : []),
      { id: 'mine', title: 'Мои слова', sub: 'из чтения', mine: true, cards: S.words.filter(w => w.ru && !w.ph).map(w => wordCard('m:', [w.w, w.ru, w.ctx || '', '', w.g || ''])) },
      /* фразы лежат в том же списке «Моих слов» с пометкой ph */
      { id: 'mineph', title: 'Мои фразы', sub: 'из чтения', mine: true, ph: true, cards: S.words.filter(w => w.ru && w.ph).map(w => wordCard('m:', [w.w, w.ru, '', '', ''])) }
    ];
    for (const d of Store.decks) if (Array.isArray(d.items)) list.push({ id: 'c:' + d.id, title: d.title || 'Колода от кота', sub: d.sub || 'добавлено из чата', claude: true, cards: d.items.map(w => wordCard('c:' + d.id + ':', w)) });
    return list;
  }
  const deckById = id => decks().find(d => d.id === id);
  function stats(cards) {
    const now = Date.now(); let fresh = 0, due = 0, known = 0;
    for (const c of cards) { const p = S.p[c.id]; if (!p) fresh++; else { if (p.d <= now) due++; if (p.b >= 3) known++; } }
    return { fresh, due, known, total: cards.length };
  }
  function lightCount() {
    let n = 0; for (const k in S.p) if (S.p[k].b >= 1) n++;
    return n + Object.keys(S.missions).length * 3;
  }
  function refreshLights() { const n = lightCount(); $('#lightN').textContent = n; window.Scene && Scene.setLights(n); }
  function grade(id, ok, failedBefore) {
    const p = S.p[id] || { b: 0, d: 0 };
    if (ok) { p.b = failedBefore ? 1 : Math.min(5, p.b + 1); p.d = Date.now() + INT[p.b] * DAY - 2 * 3600e3; }
    else { p.b = 0; p.d = Date.now(); }
    S.p[id] = p; Store.save('progress'); refreshLights();
  }

  /* ================= экраны ================= */
  const stack = [];
  let keyHandler = null;
  function setKeys(fn) { if (keyHandler) removeEventListener('keydown', keyHandler); keyHandler = fn; if (fn) addEventListener('keydown', fn); }
  function render(top) {
    setKeys(null); if (window.speechSynthesis) speechSynthesis.cancel();
    $('#screenTitle').textContent = top.title;
    const extra = $('#barExtra'); extra.innerHTML = '';
    const body = $('#screenBody'); body.innerHTML = ''; body.scrollTop = 0;
    const wrap = h('div', { class: 'wrap' }); body.append(wrap);
    top.render(wrap, extra);
  }
  function open(title, fn) {
    closeMenu(true);
    stack.push({ title, render: fn });
    const sc = $('#screen'); sc.classList.add('on'); sc.setAttribute('aria-hidden', 'false');
    render(stack[stack.length - 1]);
  }
  function back() {
    App.closePop && App.closePop();
    stack.pop();
    if (stack.length) render(stack[stack.length - 1]);
    else { const sc = $('#screen'); sc.classList.remove('on'); sc.setAttribute('aria-hidden', 'true'); setKeys(null); openMenu(); }
  }
  function home(pt, ru) {
    App.closePop && App.closePop();
    stack.length = 0; setKeys(null);
    const sc = $('#screen'); sc.classList.remove('on'); sc.setAttribute('aria-hidden', 'true');
    closeMenu();
    if (pt && window.Scene) setTimeout(() => Scene.say(pt, ru), 400);
  }
  $('#backBtn').addEventListener('click', back);

  /* ================= меню кота ================= */
  function tile(icon, title, sub, onclick, cls) {
    return h('button', { class: 'tile ' + (cls || ''), onclick }, h('span', { html: ico(icon), style: 'display:contents' }), h('div', { style: 'min-width:0' }, h('b', null, title), h('span', null, sub)));
  }
  function groupSub(list, what) {
    const due = list.reduce((a, d) => a + stats(d.cards).due, 0);
    return due ? `${due} к повторению · ${list.length} паков` : `${list.length} ${what}`;
  }
  function deckSub(d) { const s = stats(d.cards); return s.due ? `${s.due} к повторению · ${s.fresh} новых` : s.fresh ? `${s.fresh} новых · выучено ${s.known}` : `выучено ${s.known} из ${s.total}`; }
  function openMenu() {
    window.Scene && Scene.hold(true);
    const all = decks(), D = id => all.find(d => d.id === id);
    const topicsDue = all.filter(d => d.topic).reduce((a, d) => { const s = stats(d.cards); return { due: a.due + s.due, fresh: a.fresh + s.fresh }; }, { due: 0, fresh: 0 });
    const booksDue = all.filter(d => d.book).reduce((a, d) => a + stats(d.cards).due, 0);
    const mi = missionIndex(), doneToday = S.missions[todayKey()] != null;
    const t = $('#tiles'); t.innerHTML = '';
    t.append(
      tile('folder', 'Уроки с репетитором', groupSub(all.filter(d => d.lesson), 'паков по конспекту: глаголы, правила, слова'), openLessons, 'gold wide'),
      tile('bolt', 'Неправильные глаголы', deckSub(D('irr')), () => openDeck('irr'), 'gold'),
      tile('cards', 'Правильные глаголы', deckSub(D('reg')), () => openDeck('reg')),
      tile('leaf', 'Слова по темам', topicsDue.due ? `${topicsDue.due} к повторению` : `магазин, собака, курьер…`, openTopics),
      tile('chat', 'Выражения', deckSub(D('phr')), () => openDeck('phr')),
      tile('layers', 'Паки: настоящее время', groupSub(all.filter(d => d.pres), 'коротких паков глаголов'), () => openPackList('pres')),
      tile('compass', 'Основы', groupSub(all.filter(d => d.basic), 'паков: где, когда, числа…'), () => openPackList('basic')),
      tile('talk', 'Фразы на каждый день', groupSub(all.filter(d => d.phrase), 'паков: магазин, врач, дорога…'), () => openPackList('phrase')),
      tile('merge', 'Слияния предлогов', groupSub(all.filter(d => d.fuse), 'паков: do, na, ao, pelo…'), () => openPackList('fuse')),
      tile('key', 'Тренажёр форм', 'впиши нужную форму глагола', openDrill),
      tile('book', 'Налево — сказка', 'истории с разбором каждого слова', () => App.openStories()),
      tile('note', 'Направо — песня', 'народные песни и что послушать', () => App.openSongs()),
      tile('pen', 'Мой текст', 'вставь абзац из своей книги', () => App.openMyText()),
      tile('shelf', 'Книжная полка', booksDue ? `${booksDue} к повторению` : 'Маленький принц, Моника, Амаду…', () => App.openBooks()),
      tile('target', 'Задание дня', doneToday ? 'выполнено сегодня ✓' : MISSIONS[mi].title, () => App.openMission(), 'gold'),
      tile('star', 'Мои слова и фразы', S.words.length ? `${S.words.length} сохранено` : 'слова и фразы из чтения', () => App.openWords()),
      ...Store.decks.map(d => tile('cards', d.title || 'Колода от кота', deckSub(D('c:' + d.id)), () => openDeck('c:' + d.id))),
      tile('map', 'План обучения', 'от первых фраз до Гарри Поттера', () => App.openPlan(), 'wide')
    );
    const due = all.reduce((a, d) => a + stats(d.cards).due, 0);
    $('#menuSub').textContent = due ? `Сегодня к повторению: ${due}. Начни с них — потом новое.` : 'Кот раздаёт знания. Выбирай.';
    $('#menu').classList.add('on'); $('#veil').classList.add('on');
  }
  function closeMenu(keepHeld) {
    $('#menu').classList.remove('on'); $('#veil').classList.remove('on');
    if (!keepHeld && window.Scene) Scene.hold(false);
  }
  $('#veil').addEventListener('click', () => closeMenu());
  $('#callBtn').addEventListener('click', openMenu);
  addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#pop').classList.contains('on')) App.closePop(); else if (stack.length) back(); else closeMenu(); } });
  function missionIndex() { return Math.floor(Date.now() / DAY) % MISSIONS.length; }

  /* ================= темы и колоды ================= */
  function deckRows(w, list) {
    for (const d of list) {
      w.append(h('div', { class: 'row' }, h('div', { class: 't' }, h('b', null, d.title), h('span', null, d.sub + ' · ' + deckSub(d))),
        h('button', { class: 'btn ghost', onclick: () => openDeck(d.id) }, 'Список'),
        h('button', { class: 'btn gold', onclick: () => startDeck(d.id) }, 'Учить')));
    }
  }
  function openTopics() {
    open('Слова по темам', w => {
      w.append(h('p', { class: 'lead' }, 'Слова и фразы для жизни в Лиссабоне. Отмечены отличия от бразильского варианта.'));
      deckRows(w, decks().filter(d => d.topic));
    });
  }
  const PACK_LISTS = {
    pres: ['Паки: настоящее время', 'Короткие паки по 10–15 глаголов, только настоящее время. Золотым выделены неправильные формы — остальное строится по правилу.', d => d.pres],
    basic: ['Основы', 'Базовые слова, без которых не обойтись: где и когда, предлоги с артиклями, вопросы, числа и время.', d => d.basic],
    phrase: ['Фразы на каждый день', 'Короткие фразы для жизни в Лиссабоне: магазин, мастера, врач, дорога, погода, игры, дети и собаки. Слияния предлогов с артиклями горят золотом, а на обороте написано, из чего они склеились.', d => d.phrase],
    fuse: ['Слияния предлогов', 'Предлог срастается с артиклем или местоимением: de + o = do, em + a = na, a + a = à. Сначала таблица всех слияний, ниже паки: формулы и по десятку фраз на каждое слияние.', d => d.fuse]
  };
  function openPackList(kind) {
    const [title, lead, pick] = PACK_LISTS[kind];
    open(title, w => {
      w.append(h('p', { class: 'lead' }, lead));
      if (kind === 'fuse') w.append(fusionRef());
      deckRows(w, decks().filter(pick));
    });
  }
  /* уроки с репетитором: папки по темам конспекта, в каждой — паки */
  function openLessons() {
    open('Уроки с репетитором', w => {
      w.append(h('p', { class: 'lead' }, 'Всё, что прошли на занятиях: глаголы с формами, правила и слова. Карточки идут по папкам, внутри — в порядке уроков.'));
      if (window.LESSON_FIXES) w.append(h('div', { class: 'note' }, h('b', null, 'Что я поправила. '), LESSON_FIXES));
      const all = decks();
      for (const f of window.LESSON_FOLDERS || []) {
        w.append(h('div', { class: 'fold' }, f.title));
        deckRows(w, all.filter(d => d.lesson === f.title));
      }
    });
  }
  function fusionRef() {
    const box = h('div', { style: 'display:flex;flex-direction:column;gap:12px' },
      h('table', { class: 'ftab' }, h('thead', null, h('tr', null, h('th', null, 'Что с чем'), h('th', null, 'Что получается'), h('th', null, 'Обязательно?'))),
        h('tbody', null, ...FUSION_TABLE.map(r => h('tr', null, ...r.map(x => h('td', null, x)))))));
    for (const [t, x] of FUSION_TRAPS) box.append(h('div', { class: 'note' }, h('b', null, t + '. '), x));
    return box;
  }
  /* сброс прогресса пака: спрашиваем прямо на странице */
  function resetDeck(d) {
    for (const c of d.cards) delete S.p[c.id];
    Store.save('progress'); refreshLights(); toast(`Пак «${d.title}» начат заново`);
  }
  function askRestart(anchor, d, after) {
    const old = anchor.parentNode && anchor.parentNode.querySelector('.ask-restart'); if (old) { old.remove(); return; }
    const n = d.cards.filter(c => S.p[c.id]).length, one = n % 10 === 1 && n % 100 !== 11;
    const box = h('div', { class: 'note ask-restart' },
      h('div', null, n ? `Начать пак «${d.title}» сначала? Прогресс по ${n} ${one ? 'карточке сбросится, её жёлудь погаснет' : 'карточкам сбросится, их жёлуди погаснут'}.` : 'В этом паке пока нет прогресса — можно просто учить.'),
      h('div', { class: 'chips', style: 'margin-top:10px' },
        n ? h('button', { class: 'btn gold', onclick: () => { resetDeck(d); after(); } }, 'Начать сначала') : null,
        h('button', { class: 'btn ghost', onclick: () => box.remove() }, n ? 'Отмена' : 'Понятно')));
    anchor.after(box);
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function lvl(id) { const p = S.p[id]; if (!p) return h('span', { class: 'lvl' }, 'новое'); return h('span', { class: 'lvl' + (p.b >= 3 ? ' k' : '') }, '●'.repeat(p.b) + '○'.repeat(5 - p.b)); }
  function openDeck(id) {
    const d = deckById(id); if (!d) return;
    open(d.title, w => {
      const s = stats(d.cards);
      w.append(h('div', { class: 'deckhead' }, h('span', null, `Новых ${s.fresh} · к повторению ${s.due} · выучено ${s.known} из ${s.total}`)));
      const btns = h('div', { class: 'chips' },
        h('button', { class: 'btn gold', onclick: () => startDeck(id) }, s.due || s.fresh ? 'Учить карточки' : 'Повторить ещё раз'),
        d.verbs ? h('button', { class: 'btn', onclick: openDrill }, 'Тренажёр форм') : null,
        s.fresh < s.total ? h('button', { class: 'btn ghost sm', html: ico('restart') + '<span>Начать сначала</span>', onclick: () => askRestart(btns, d, () => { stack.pop(); openDeck(id); }) }) : null);
      w.append(btns);
      if (d.pres) w.append(h('p', { class: 'lead', style: 'font-size:14px' }, 'Только настоящее время. Золотым выделены неправильные формы.'));
      if (d.verbs) {
        w.append(h('div', { class: 'note' }, ...TENSES.map(t => h('div', { style: 'margin-bottom:6px' }, h('b', null, t.name), ' — ', t.when))),
          h('p', { class: 'lead', style: 'font-size:14px' }, 'Золотым выделены неправильные формы — их и надо запомнить. Остальное строится по правилу.'));
      }
      if (d.mine && !d.cards.length) w.append(h('p', { class: 'lead' }, d.ph ? 'Здесь появятся фразы, которые ты сохранишь при чтении. Нажми на любое слово фразы и выбери «Фразу в мои фразы».' : 'Здесь появятся слова, которые ты сохранишь при чтении. Нажми на слово в любой истории и выбери «В мои слова».'));
      const list = h('div', { class: 'list' });
      for (const c of d.cards) list.append(h('div', { class: 'li', style: 'cursor:pointer', onclick: () => App.showCardPop(c) },
        h('div', { class: 't' }, h('b', null, c.pt), h('span', null, c.ru)), lvl(c.id), sayBtn(c.pt, true)));
      w.append(list);
    });
  }

  /* ================= карточки со свайпом ================= */
  function conjTable(v) {
    const { f, x } = conj(v);
    const tb = h('table', { class: 'conj' }, h('thead', null, h('tr', null, h('th'), h('th', null, 'Presente'), h('th', null, 'Perfeito'), h('th', null, 'Imperfeito'))));
    const body = h('tbody');
    PERS_SHORT.forEach((p, i) => body.append(h('tr', null, h('td', null, p),
      ...['pres', 'pps', 'imp'].map(k => h('td', { class: x[k][i] ? 'x' : '' }, f[k][i] || '—')))));
    tb.append(body);
    return h('div', null, tb, h('div', { class: 'hint', style: 'margin-top:6px' }, 'ele = ele / ela / você · eles = eles / elas / vocês · Particípio: ', h('span', { class: x.part ? 'conj x' : '' }, f.part)));
  }
  function backContent(c) {
    const box = h('div', { class: 'back-c' });
    box.append(h('div', { class: 'bh' + (c.pt.length > 24 ? ' col' : '') }, h('div', null, h('div', { class: 'pt' }, c.mk ? marked(c.mk) : c.pt)), h('div', { style: 'display:flex;gap:8px;align-items:center' }, h('div', { class: 'ru' }, c.ru), sayBtn(c.pt))));
    if (c.kind === 'pres') {
      const { forms, x } = presForms(c);
      box.append(h('div', null, h('div', { class: 'hint', style: 'margin-bottom:4px' }, 'Presente — настоящее время'),
        h('table', { class: 'conj pres' }, h('tbody', null, ...PERS.map((p, i) => h('tr', null, h('td', null, p), h('td', { class: x[i] ? 'x' : '' }, forms[i])))))));
      if (c.ex) box.append(h('div', { class: 'ex', style: 'display:flex;gap:10px;align-items:flex-start' }, h('div', { style: 'flex:1' }, c.ex, c.exRu ? h('i', null, c.exRu) : null), sayBtn(c.ex, true)));
      const n = c.note || (c.refl ? 'Местоимение стоит после глагола через дефис. С отрицанием и после вопросительного слова — перед глаголом: não me lembro, como te chamas?' : '');
      if (n) box.append(h('div', { class: 'note' }, n));
    } else if (c.kind === 'verb') {
      box.append(conjTable(c.v));
      if (c.v.ex) box.append(h('div', { class: 'ex', style: 'display:flex;gap:10px;align-items:flex-start' }, h('div', { style: 'flex:1' }, c.v.ex, h('i', null, c.v.exRu)), sayBtn(c.v.ex, true)));
      if (c.v.note) box.append(h('div', { class: 'note' }, c.v.note));
    } else {
      if (c.mk && !c.formula) box.append(h('div', { class: 'fzl' }, fusesOf(c.mk).join(' · ')));
      if (c.ex) box.append(h('div', { class: 'ex', style: 'display:flex;gap:10px;align-items:flex-start' }, h('div', { style: 'flex:1' }, c.ex, c.exRu ? h('i', null, c.exRu) : null), sayBtn(c.ex, true)));
      if (c.note) box.append(h('div', { class: 'note', style: c.note.includes('\n') ? 'white-space:pre-line' : null }, c.note));
    }
    return box;
  }
  function cardEl(c, behind, deckTitle) {
    const ruFirst = S.dir === 'ru', faceText = ruFirst ? c.ru : c.pt;
    const tag = c.kind === 'verb' ? h('span', { class: 'tag' + (c.v.t === 'irr' ? ' irr' : '') }, c.v.t === 'irr' ? 'неправильный' : 'правильный · -' + c.v.inf.slice(-2))
      : c.kind === 'pres' ? h('span', { class: 'tag' + (presIrr(c) ? ' irr' : '') }, 'presente · ' + (c.refl ? 'возвратный' : presIrr(c) ? 'неправильный' : '-' + c.v.inf.slice(-2)))
      : h('span', { class: 'tag' }, deckTitle || 'слово');
    const front = h('div', { class: 'face' }, h('div', { class: 'front-c' }, tag,
      h('div', { class: 'big' + (ruFirst ? ' ru' : '') + (faceText.length > 24 ? ' long' : '') }, ruFirst || !c.mk ? faceText : marked(c.mk)),
      ruFirst ? null : sayBtn(c.pt),
      h('div', { class: 'hint' }, 'нажми, чтобы перевернуть · свайп вправо — знаю, влево — ещё учу')));
    const backF = h('div', { class: 'face back' }, backContent(c));
    return h('div', { class: 'card' + (behind ? ' behind' : '') },
      h('div', { class: 'stamp yes' }, 'Знаю'), h('div', { class: 'stamp no' }, 'Ещё учу'),
      h('div', { class: 'flip' }, front, backF));
  }
  function startDeck(id, all) {
    const d = deckById(id); if (!d) return;
    const now = Date.now();
    let due = d.cards.filter(c => S.p[c.id] && S.p[c.id].d <= now).sort((a, b) => S.p[a.id].d - S.p[b.id].d);
    let fresh = d.cards.filter(c => !S.p[c.id]).slice(0, NEW_PER_ROUND);
    let queue = all ? shuffle(d.cards.slice()).slice(0, 20) : [...due, ...(d.verbs ? fresh : shuffle(fresh))];
    open(d.title, (w, extra) => {
      let reshow = null;
      extra.append(h('button', { class: 'ibtn', title: 'Сменить сторону', onclick: () => { S.dir = S.dir === 'ru' ? 'pt' : 'ru'; Store.save('progress'); toast(S.dir === 'ru' ? 'Сначала русский, вспоминай португальский' : 'Сначала португальский'); reshow && reshow(); }, html: ico('swap') + '<span>PT⇄RU</span>' }));
      if (!queue.length) {
        const next = d.cards.map(c => S.p[c.id] && S.p[c.id].d).filter(Boolean).sort()[0];
        w.append(h('div', { class: 'done' }, h('div', { class: 'big' }, 'Tudo feito!'),
          h('p', { class: 'lead' }, 'Всё повторено. ' + (next ? 'Следующее повторение: ' + new Date(next).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) + '.' : '')),
          h('button', { class: 'btn gold', onclick: () => { stack.pop(); startDeck(id, true); } }, 'Повторить всё равно')));
        return;
      }
      const total = queue.length; let yes = 0, no = 0; const failed = new Set(), hist = [];
      const head = h('div', { class: 'deckhead' }); const stage = h('div', { class: 'stage' });
      const bNo = h('button', { class: 'btn', style: 'border-color:rgba(154,140,255,.6);background:rgba(154,140,255,.14)', onclick: () => decide(false) }, '← Ещё учу');
      const bFlip = h('button', { class: 'btn ghost', onclick: () => cur && cur.classList.toggle('flipped') }, 'Перевернуть');
      const bYes = h('button', { class: 'btn gold', onclick: () => decide(true) }, 'Знаю →');
      const bUndo = h('button', { class: 'btn ghost sm', disabled: true, html: ico('undo') + '<span>Вернуть карточку</span>', onclick: () => undo() });
      const sub = h('div', { class: 'subactions' }, bUndo,
        h('button', { class: 'btn ghost sm', html: ico('restart') + '<span>Начать пак сначала</span>', onclick: () => askRestart(sub, d, () => { stack.pop(); startDeck(id); }) }));
      w.append(head, stage, h('div', { class: 'actions' }, bNo, bFlip, bYes), sub);
      let cur = null, lock = false;
      function show() {
        stage.innerHTML = '';
        if (!queue.length) return finish();
        head.innerHTML = ''; head.append(h('span', null, `Осталось ${queue.length} · знаю ${yes} · ещё учу ${no}`), h('span', null, S.p[queue[0].id] ? 'повторение' : 'новое'));
        if (queue[1]) stage.append(cardEl(queue[1], true, d.title));
        cur = cardEl(queue[0], false, d.title); stage.append(cur); bind(cur); lock = false;
        bUndo.disabled = !hist.length;
      }
      function undo() {
        if (lock || !hist.length) return;
        const r = hist.pop();
        if (r.prev) S.p[r.c.id] = r.prev; else delete S.p[r.c.id];
        Store.save('progress'); refreshLights();
        if (r.ok) yes--; else { no--; if (r.addedFail) { const i = queue.indexOf(r.c); if (i >= 0) queue.splice(i, 1); failed.delete(r.c.id); } }
        queue.unshift(r.c); show();
      }
      function decide(ok) {
        if (lock || !cur) return; lock = true;
        const c = queue.shift(), rec = { c, ok, prev: S.p[c.id] ? Object.assign({}, S.p[c.id]) : null, addedFail: false };
        grade(c.id, ok, failed.has(c.id));
        if (ok) yes++; else { no++; if (!failed.has(c.id)) { failed.add(c.id); queue.splice(Math.min(queue.length, 4), 0, c); rec.addedFail = true; } }
        hist.push(rec);
        const el = cur; el.style.transition = 'transform .32s ease-in, opacity .32s';
        el.style.transform = `translateX(${ok ? 140 : -140}%) rotate(${ok ? 18 : -18}deg)`; el.style.opacity = 0;
        setTimeout(show, 240);
      }
      function bind(card) {
        let x0 = 0, y0 = 0, dx = 0, drag = false, down = false;
        const yesS = card.querySelector('.stamp.yes'), noS = card.querySelector('.stamp.no');
        card.addEventListener('pointerdown', e => { if (e.button) return; down = true; drag = false; x0 = e.clientX; y0 = e.clientY; dx = 0; card.style.transition = 'none'; });
        card.addEventListener('pointermove', e => {
          if (!down) return; dx = e.clientX - x0; const dy = e.clientY - y0;
          if (!drag && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { drag = true; try { card.setPointerCapture(e.pointerId); } catch (_) { } }
          if (drag) { card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; yesS.style.opacity = Math.max(0, dx / 90); noS.style.opacity = Math.max(0, -dx / 90); }
        });
        const end = () => {
          if (!down) return; down = false;
          if (drag && Math.abs(dx) > 90) return decide(dx > 0);
          card.style.transition = 'transform .25s'; card.style.transform = ''; yesS.style.opacity = 0; noS.style.opacity = 0;
          if (!drag) card.classList.toggle('flipped');
        };
        card.addEventListener('pointerup', end);
        card.addEventListener('pointercancel', () => { down = false; drag = false; card.style.transform = ''; yesS.style.opacity = 0; noS.style.opacity = 0; });
      }
      reshow = () => { if (queue.length && stage.isConnected) show(); };
      function finish() {
        setKeys(null); reshow = null;
        head.innerHTML = ''; w.querySelector('.actions').remove(); sub.remove(); stage.remove();
        w.append(h('div', { class: 'done' }, h('div', { class: 'big' }, yes >= no ? 'Muito bem!' : 'Força!'),
          h('p', { class: 'lead' }, `${yes >= no ? 'Молодец!' : 'Держись!'} Знаю: ${yes} · ещё учу: ${no} из ${total} карточек. Сложные карточки вернутся раньше.`),
          h('div', { class: 'chips', style: 'justify-content:center' },
            h('button', { class: 'btn gold', onclick: () => { stack.pop(); startDeck(id); } }, 'Ещё раунд'),
            h('button', { class: 'btn', onclick: () => home(yes >= no ? 'Muito bem!' : 'Força!', yes >= no ? 'Молодец!' : 'Держись!') }, 'К коту'),
            h('button', { class: 'btn ghost sm', html: ico('restart') + '<span>Начать пак сначала</span>', onclick: e => askRestart(e.currentTarget.parentNode, d, () => { stack.pop(); startDeck(id); }) }))));
      }
      setKeys(e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return; if (e.key === 'ArrowRight') decide(true); else if (e.key === 'ArrowLeft') decide(false); else if (e.key === ' ') { e.preventDefault(); cur && cur.classList.toggle('flipped'); } else if (e.key === 'Backspace' || (e.key === 'z' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); undo(); } });
      show();
    });
  }

  /* ================= тренажёр форм ================= */
  function openDrill() {
    open('Тренажёр форм', w => {
      const tenses = new Set(['pres']); let set = 'irr', streak = 0, best = 0, q = null;
      const chipsT = h('div', { class: 'chips' }), chipsS = h('div', { class: 'chips' });
      const mk = (box, items, isOn, toggle) => { box.innerHTML = ''; items.forEach(([k, label]) => box.append(h('button', { class: 'chip' + (isOn(k) ? ' on' : ''), onclick: () => { toggle(k); mk(box, items, isOn, toggle); ask(); } }, label))); };
      mk(chipsT, [['pres', 'Presente'], ['pps', 'Perfeito'], ['imp', 'Imperfeito']], k => tenses.has(k), k => { if (tenses.has(k) && tenses.size > 1) tenses.delete(k); else tenses.add(k); });
      mk(chipsS, [['irr', 'Неправильные'], ['reg', 'Правильные'], ['all', 'Все']], k => set === k, k => { set = k; });
      const qEl = h('div', { class: 'q' }), input = h('input', { type: 'text', id: 'drillIn', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'форма глагола', 'aria-label': 'Ответ' });
      const res = h('div', { class: 'res' }), score = h('div', { class: 'hint' });
      const go = h('button', { class: 'btn gold', onclick: () => (q && q.done ? ask() : check()) }, 'Проверить');
      w.append(h('p', { class: 'lead' }, 'Кот называет лицо, глагол и время — впиши форму. Ударения можно пропускать, кот подскажет.'), chipsT, chipsS,
        h('div', { class: 'drill' }, qEl, input, res, go, score));
      input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
      function ask() {
        const pool = VERBS.filter(v => v.inf !== 'haver' && (set === 'all' || v.t === set));
        const v = pool[Math.floor(Math.random() * pool.length)], ts = [...tenses], t = ts[Math.floor(Math.random() * ts.length)], i = Math.floor(Math.random() * 5);
        const who = i === 2 ? ['ele', 'ela', 'você'][Math.floor(Math.random() * 3)] : i === 4 ? ['eles', 'elas', 'vocês'][Math.floor(Math.random() * 3)] : PERS_SHORT[i];
        q = { v, t, i, ans: conj(v).f[t][i], done: false };
        qEl.innerHTML = ''; qEl.append(h('b', null, who), ' · ', h('b', null, v.inf), ` (${v.ru.split(/[;(]/)[0].trim()}) · ${TNAME[t]}`);
        input.value = ''; res.textContent = ''; res.className = 'res'; go.textContent = 'Проверить'; input.focus({ preventScroll: true });
        score.textContent = `Подряд верно: ${streak} · лучший результат: ${best}`;
      }
      function check() {
        const a = lower(input.value.trim()); if (!a) return;
        q.done = true; go.textContent = 'Дальше';
        if (a === lower(q.ans)) { streak++; res.className = 'res ok'; res.textContent = 'Certo! ' + q.ans; say(q.ans); }
        else if (plain(a) === plain(q.ans)) { streak++; res.className = 'res ok'; res.textContent = 'Почти: не забудь значок — ' + q.ans; say(q.ans); }
        else { streak = 0; res.className = 'res bad'; res.textContent = 'Правильно: ' + q.ans + ' (' + conj(q.v).f[q.t].join(', ') + ')'; }
        best = Math.max(best, streak); score.textContent = `Подряд верно: ${streak} · лучший результат: ${best}`;
      }
      ask();
    });
  }

  window.App = { h, ico, say, sayBtn, toast, lower, plain, S, Store, VIDX, TNAME, PERS, conj, open, back, home, openMenu, closeMenu, openDeck, startDeck, openDrill, openTopics, openPackList, openLessons, deckSub, refreshLights, backContent, decks, todayKey, missionIndex };
  document.addEventListener('kot:data', () => { refreshLights(); if ($('#menu').classList.contains('on')) openMenu(); });
  refreshLights();
  Store.init();
})();
