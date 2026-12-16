/* Чтение с разбором слов, песни, «Мой текст», «Мои слова», задание дня, план. */
(() => {
  const A = window.App, { h, ico, say, sayBtn, toast, lower, S, Store, VIDX, conj, open } = A;
  const $ = s => document.querySelector(s);
  /* ---------- одна система подписей для форм слова: русское название, португальское в скобках, что значит, пример, кто делает ----------
     Ею пользуются словарь кота, перевод из сети и Claude, поэтому подпись везде выглядит одинаково. */
  const TENSE = {
    inf: ['Инфинитив', 'Infinitivo', 'начальная форма глагола, как в словаре.'],
    pres: ['Настоящее время', 'Presente', 'что происходит сейчас или бывает обычно. Falo português — я говорю по-португальски.'],
    pps: ['Прошедшее время, законченное', 'Pretérito Perfeito', 'что случилось и закончилось. Ontem falei com ela — вчера я с ней поговорила.'],
    imp: ['Прошедшее время, длительное', 'Pretérito Imperfeito', 'как было, что длилось или повторялось. Em criança falava muito — в детстве я много говорила. Ещё им вежливо просят и говорят «бы»: queria um café — я бы хотела кофе, devias descansar — тебе бы отдохнуть.'],
    mqp: ['Давнопрошедшее время', 'Pretérito Mais-que-perfeito', 'что случилось раньше другого события в прошлом. Quando cheguei, ele já jantara — когда я пришла, он уже поужинал. Так пишут в книгах, а в разговоре говорят tinha + причастие: já tinha jantado.'],
    fut: ['Будущее время', 'Futuro', 'что будет. Falarei com ela amanhã — поговорю с ней завтра. В разговоре чаще говорят ir + инфинитив: vou falar.'],
    cond: ['Условное наклонение, «бы»', 'Condicional', 'что было бы. Gostaria de ajudar — я бы хотела помочь. В разговоре вместо него часто говорят прошедшим длительным: gostava de ajudar.'],
    pconj: ['Сослагательное наклонение, настоящее', 'Presente do Conjuntivo', 'ставится после «хочу, чтобы», «надеюсь, что», «может быть» и «пусть». Espero que gostes — надеюсь, тебе понравится. Talvez chova — может, пойдёт дождь.'],
    iconj: ['Сослагательное наклонение, прошедшее', 'Pretérito Imperfeito do Conjuntivo', 'ставится после «если бы» и после «чтобы», когда рассказ о прошлом. Se eu tivesse tempo, ia contigo — если бы у меня было время, я бы пошла с тобой.'],
    fconj: ['Сослагательное наклонение, будущее', 'Futuro do Conjuntivo', 'ставится после «когда» и «если», когда речь о будущем. Quando puderes, liga-me — когда сможешь, позвони мне. По-русски переводится будущим временем.'],
    imper: ['Повелительное наклонение', 'Imperativo', 'просьба или указание. Fala mais devagar! — говори медленнее!'],
    nimper: ['Запрет', 'Imperativo negativo', 'просьба чего-то не делать, всегда с não. Não fales tão alto! — не говори так громко!'],
    infp: ['Инфинитив с лицом', 'Infinitivo pessoal', 'инфинитив с окончанием лица, чаще всего после предлогов. É melhor irmos a pé — нам лучше пойти пешком. Такая форма есть только в португальском.'],
    ger: ['Деепричастие', 'Gerúndio', '«делая». Falando — говоря. В Португалии вместо estou falando говорят estou a falar.'],
    part: ['Причастие', 'Particípio', 'форма вроде «сделанный, закрытый». A loja está fechada — магазин закрыт. С ter получается недавнее прошлое: tenho trabalhado muito — в последнее время я много работаю.']
  };
  const WHO = ['я (eu)', 'ты (tu)', 'он, она, вы (ele, ela, você)', 'мы (nós)', 'они, вы многим (eles, elas, vocês)', 'вы, по-старинному (vós)'];
  const WHO_IMP = ['', 'ты (tu)', 'вы, вежливо (você)', 'мы, «давайте» (nós)', 'вы многим (vocês)', 'вы, по-старинному (vós)'];
  const GN_PART = ['мужской род, единственное число', 'женский род, единственное число', 'мужской род, множественное число', 'женский род, множественное число'];
  /* причастие глагола из словаря кота, чтобы в подсказке про давнопрошедшее показать живую замену: jogara → tinha jogado */
  const partOf = inf => { const r = (VIDX.get(lower(inf || '')) || []).find(x => x.t === 'inf'); return r ? conj(r.v).f.part : ''; };
  /* f = { t: время, p: [лица], gn: род и число }; word — слово из текста; lemma — начальная форма; lru — её перевод */
  function formText(f, word, lemma, lru) {
    const T = TENSE[f.t], lines = [];
    if (!T && lemma && lower(lemma) !== lower(word)) lines.push(`Начальная форма: ${lemma}${lru ? ' — ' + lru : ''}.`);
    if (T) {
      let tip = T[2];
      const pt = f.t === 'mqp' && partOf(lemma);
      if (pt) tip = tip.replace('говорят tinha + причастие: já tinha jantado', `вместо ${lower(word)} говорят tinha ${pt}`);
      lines.push(`${T[0]} (${T[1]}) — ${tip}`);
    }
    const who = (f.p || []).map(i => (f.t === 'imper' || f.t === 'nimper' ? WHO_IMP : WHO)[i]).filter(Boolean);
    if (who.length) lines.push('Кто: ' + who.join(' или ') + '.');
    if (f.gn) lines.push('Род и число: ' + f.gn + '.');
    return lines.join('\n');
  }
  /* подпись, которая уходит в «Мои слова» и на карточку: там нет заголовка, поэтому глагол называем в тексте */
  const savedGloss = (verb, lemma, lru, g) => (verb && lemma ? `Глагол ${lemma}${lru ? ' — ' + lru : ''}.\n` : '') + g;
  /* Claude отвечает кодами формы, а подпись собирает кот — тогда она такая же, как у словаря и у перевода из сети */
  const CLAUDE_FORM = '"tense": "если это глагол — код формы в этом предложении: inf (Infinitivo), pres (Presente), pps (Pretérito Perfeito), imp (Pretérito Imperfeito), mqp (Mais-que-perfeito), fut (Futuro), cond (Condicional), pconj (Presente do Conjuntivo), iconj (Imperfeito do Conjuntivo), fconj (Futuro do Conjuntivo), imper (Imperativo), nimper (Imperativo negativo), infp (Infinitivo pessoal), ger (Gerúndio), part (Particípio); иначе пустая строка", "persons": [номера лиц, к которым относится форма в этом предложении: 0 eu, 1 tu, 2 ele/ela/você, 3 nós, 4 eles/elas/vocês; если лицо по предложению не понять — все подходящие; для инфинитива, деепричастия, причастия и не глаголов — пустой массив], "gn": "для существительного, прилагательного или причастия — род и число полными словами, например «женский род, множественное число»; иначе пустая строка"';
  function claudeEntry(r, raw) {
    const t = TENSE[r.tense] ? r.tense : '', lemma = String(r.lemma || '').trim();
    const f = { t, p: Array.isArray(r.persons) ? r.persons.map(Number).filter(i => i >= 0 && i <= 4) : [], gn: typeof r.gn === 'string' ? r.gn.trim().replace(/\.$/, '') : '' };
    const g = formText(f, raw, lemma, ''), usual = String(r.usual || '').trim().replace(/\.$/, '');
    /* ru — значение в этом предложении; если обычно слово значит другое, Claude называет и его: «вообще так, а здесь вот так» */
    const ul = usual && lower(usual) !== lower(String(r.ru || '')) ? `Обычное значение: ${usual}.` : '';
    return { k: 'Claude · ' + (t ? 'глагол ' + (lemma || raw) : (r.pos || 'разбор')), m: String(r.ru || ''), g: [ul, g, r.note].filter(Boolean).join('\n'), sg: savedGloss(!!t, lemma, '', g), v: !!t };
  }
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
  /* ---------- устойчивые сочетания: alguma vez — «когда-нибудь», хотя alguma — «какая-то», а vez — «раз» ----------
     Берём ключи с пробелом из словаря кота, колоду «Устойчивые выражения» и выражения из тематических колод и книг */
  const COMBO = [];
  {
    const seen = new Set();
    const add = (pt, ru, g) => {
      for (const part of String(pt).split(' / ')) {
        const key = lower(part).replace(/\([^)]*\)/g, ' ').replace(/[!?.,…«»"¿¡]/g, ' ').replace(/^(o|a|os|as|um|uma)\s+/, '').replace(/\s+/g, ' ').trim(), toks = key.split(' ');
        if (toks.length < 2 || toks.length > 5 || seen.has(key)) continue;
        seen.add(key); COMBO.push({ toks, pt: part.replace(/[!?.]+$/, '').trim(), ru, g: g || '' });
      }
    };
    const exOf = w => [w[2] && w[3] ? w[2] + ' — ' + w[3] : w[2], w[4]].filter(Boolean).join('\n');
    for (const k in window.GLOSS) if (k.includes(' ')) add(k, GLOSS[k][0], GLOSS[k][1]);
    for (const w of window.PHRASES || []) add(w[0], w[1], exOf(w));
    for (const t of [...TOPICS, ...(window.BOOKS || []), ...(window.BASIC_PACKS || [])]) for (const w of t.words) add(w[0], w[1], exOf(w));
    COMBO.sort((a, b) => b.toks.length - a.toks.length);   /* длинные первыми: de vez em quando раньше, чем em quando */
  }
  /* слово из текста подходит к слову сочетания, если совпадает само, его начальная форма (tenho → ter: так ter de узнаётся в любом времени)
     или предлог внутри слияния (perto do rio → perto de) */
  const CONTR = { do: 'de', da: 'de', dos: 'de', das: 'de', dum: 'de', duma: 'de', no: 'em', na: 'em', nos: 'em', nas: 'em', num: 'em', numa: 'em', ao: 'a', aos: 'a', 'à': 'a', 'às': 'a', pelo: 'por', pela: 'por', pelos: 'por', pelas: 'por' };
  const lemmas = w => (VIDX.get(w) || []).map(r => lower(r.v.inf));
  const textForms = t => { const w = lower(t), b = w.split('-')[0]; return new Set([w, b, CONTR[w], ...lemmas(w), ...lemmas(b)].filter(Boolean)); };
  function comboOf(raw, ctx) {
    const ws = [...ctx.matchAll(WORD)].map(m => m[0]);
    let i = ws.indexOf(raw); if (i < 0) i = ws.findIndex(x => lower(x) === lower(raw));
    if (i < 0 || ws.length < 2) return null;
    const tf = ws.map(textForms);
    for (const c of COMBO) {
      const n = c.toks.length;
      for (let s = Math.max(0, i - n + 1); s <= i && s + n <= ws.length; s++)
        if (c.toks.every((k, j) => tf[s + j].has(k))) return { k: 'Сочетание ' + c.pt, m: c.ru, g: c.g, sg: c.g, combo: c.pt };
    }
    return null;
  }
  const known = w => window.GLOSS[w] ? { ru: GLOSS[w][0] } : LEX.get(w) || (VIDX.get(w) ? { ru: VIDX.get(w)[0].v.ru } : null);

  function verbEntry(r, word) {
    const v = r.v, x = conj(v).x;
    const irr = r.t === 'part' ? x.part : r.t !== 'inf' && r.p.some(i => x[r.t][i]);
    const g = formText(r.t === 'part' ? { t: 'part', gn: GN_PART[r.g] } : { t: r.t, p: r.p }, word || v.inf, v.inf);
    return { k: 'Глагол ' + v.inf + (irr ? ' · неправильная форма' : ''), m: v.ru, g, sg: savedGloss(true, v.inf, '', g), v: true };
  }
  function lookup(raw) {
    const w = lower(raw).replace(/^[-'’]+|[-'’]+$/g, '').replace(/’/g, "'");
    const out = [];
    const g = GLOSS[w];
    if (g) out.push({ k: 'Словарь кота', m: g[0], g: g[1] });
    const br = BRW.get(w);
    if (br) out.push({ k: 'Бразильский вариант', m: br[1], g: br[4] });
    for (const r of VIDX.get(w) || []) out.push(verbEntry(r, w));
    if (w.includes('-') && !g) {
      const [first, ...rest] = w.split('-');
      const vr = VIDX.get(first) || [];
      vr.forEach(r => out.push(verbEntry(r, first)));
      if (!vr.length && known(first)) out.push({ k: 'Слово', m: known(first).ru, g: first });
      for (const p of rest) {
        if (PRON[p]) out.push({ k: 'Местоимение -' + p, m: PRON[p], g: 'В Португалии безударное местоимение ставится после глагола через дефис: chama-se, dá-me, comeu-o.' });
        else if (first.endsWith(p)) { out.push({ k: 'Эхо в песне', m: 'повтор последнего слога', g: 'Так поют для ритма: gato-to, morreu-reu.' }); break; }
      }
    }
    const lx = LEX.get(w);
    if (lx && !br && !out.some(e => e.m === lx.ru)) out.push({ k: 'Из темы «' + lx.topic + '»', m: lx.ru, g: lx.pt });
    /* мн. число и женский род от слов из словаря: casas → casa, novas → novo. Рядом с глаголом тоже ищем: casas — и «дома», и «ты женишься».
       Начальную форму берём только среди существительных и прилагательных, иначе falares превратилось бы в «мн. число от falar» */
    if (!out.some(e => !e.v)) {
      const tries = [], noun = b => GLOSS[b] ? { ru: GLOSS[b][0] } : LEX.get(b);
      const PL = 'множественное число';
      if (w.endsWith('ões') || w.endsWith('ães')) tries.push([w.slice(0, -3) + 'ão', PL]);
      if (w.endsWith('es')) tries.push([w.slice(0, -2), PL]);
      if (w.endsWith('s')) tries.push([w.slice(0, -1), PL]);
      if (w.endsWith('as')) tries.push([w.slice(0, -2) + 'o', 'женский род, ' + PL]);
      if (w.endsWith('a')) tries.push([w.slice(0, -1) + 'o', 'женский род']);
      for (const [base, gn] of tries) { const k = noun(base); if (k) { const g = formText({ gn }, w, base, k.ru); out.unshift({ k: 'Форма слова ' + base, m: k.ru, g, sg: g }); break; } }
      if (!out.length && /(z?inh[oa]s?)$/.test(w)) out.push({ k: 'Уменьшительная форма', m: 'суффикс -inho / -inha', g: 'Ласкательное: gatinho — котик, pouquinho — чуточку.' });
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
  const savedSet = () => new Set(S.words.filter(w => !w.ph).map(w => lower(w.w)));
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
     Google Переводчик (а если он не ответил — MyMemory) даёт русский перевод, английский Викисловарь — начальную форму и грамматику. Ответы копятся в браузере. */
  const WEB_KEY = 'kot-web2';   /* kot-web — прежний вид записей, без разбора форм; он больше не нужен */
  let webMemo = {}; try { localStorage.removeItem('kot-web'); webMemo = JSON.parse(localStorage.getItem(WEB_KEY) || '{}'); } catch (e) { }
  function memoSave() {
    const keys = Object.keys(webMemo); if (keys.length > 3000) keys.slice(0, 500).forEach(k => delete webMemo[k]);
    try { localStorage.setItem(WEB_KEY, JSON.stringify(webMemo)); } catch (e) { }
  }
  const POS_RU = { Verb: 'глагол', Noun: 'существительное', Adjective: 'прилагательное', Adverb: 'наречие', Preposition: 'предлог', Pronoun: 'местоимение', Conjunction: 'союз', Article: 'артикль', Determiner: 'определитель', Contraction: 'слияние', Interjection: 'междометие', Numeral: 'числительное', Participle: 'причастие', 'Proper noun': 'имя собственное' };
  /* разбор английских пометок Викисловаря: «first/third-person singular pluperfect indicative of jogar» → { t: 'mqp', p: [0, 2] } */
  const FORM_HINT = /person|singular|plural|participle|infinitive|gerund|imperative|feminine|masculine|diminutive|augmentative|superlative/i;
  const TENSE_EN = [['pluperfect', ['mqp']], ['preterite', ['pps']], ['imperfect subjunctive', ['iconj']], ['imperfect', ['imp']],
    ['present indicative/subjunctive', ['pres', 'pconj']], ['present subjunctive', ['pconj']], ['present', ['pres']], ['future subjunctive', ['fconj']], ['future', ['fut']],
    ['conditional', ['cond']], ['negative imperative', ['nimper']], ['imperative', ['imper']], ['personal infinitive', ['infp']], ['gerund', ['ger']], ['participle', ['part']], ['infinitive', ['inf']]];
  function personsEn(d) {
    const m = d.match(/((?:first|second|third)(?:\/(?:first|second|third))*)-person (singular|plural)/);
    if (!m) return [];
    const map = m[2] === 'plural' ? { first: 3, second: 5, third: 4 } : { first: 0, second: 1, third: 2 };
    return m[1].split('/').map(x => map[x]);
  }
  function gnEn(d) {
    const g = /masculine\/feminine|feminine\/masculine/.test(d) ? 'мужской и женский род' : /feminine/.test(d) ? 'женский род' : /masculine/.test(d) ? 'мужской род' : '';
    const n = /plural/.test(d) ? 'множественное число' : /singular/.test(d) ? 'единственное число' : '';
    const x = /diminutive/.test(d) ? 'уменьшительная форма' : /augmentative/.test(d) ? 'увеличительная форма' : /superlative/.test(d) ? 'превосходная степень' : '';
    return [x, g, n].filter(Boolean).join(', ');
  }
  function descEn(d) {
    d = d.toLowerCase();
    const hit = TENSE_EN.find(([en]) => d.includes(en));
    if (hit) return hit[1].map(t => t === 'part' ? { t, gn: gnEn(d) || GN_PART[0] } : { t, p: t === 'inf' || t === 'ger' ? [] : personsEn(d) });
    const gn = gnEn(d);
    return gn ? [{ gn }] : [];
  }
  /* все прочтения слова: у fala — «говорит» и «говори!», у casas — «дома» и «ты женишься» */
  function readWikt(list, r) {
    const en = [], seen = new Set();
    const add = (lemma, pos, desc) => {
      for (const f of descEn(desc)) {
        const key = [lemma, f.t, (f.p || []).join(), f.gn].join('|');
        if (!seen.has(key)) { seen.add(key); r.rd.push(Object.assign({ lemma, pos: POS_RU[pos] || '' }, f)); }
      }
    };
    for (const e of list || []) for (const d of e.definitions || []) {
      const t = String(d.definition || '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '').replace(/[ \t]+/g, ' ').trim(); if (!t) continue;
      const lines = t.split('\n').map(s => s.trim()).filter(Boolean), head = lines[0];
      let m;
      if ((m = head.match(/^inflection of ([\p{L}-]+):?$/u))) { lines.slice(1).forEach(l => add(m[1], e.partOfSpeech, l)); continue; }
      if ((m = head.match(/^(.+?) of ([\p{L}-]+)/u)) && FORM_HINT.test(m[1])) { add(m[2], e.partOfSpeech, m[1]); continue; }
      if (/\b(?:form|spelling) of\b/i.test(head)) continue;                       /* «другое написание», «форма перед местоимением» */
      if (personsEn(head.toLowerCase()).length || /^(?:gerund|past participle|personal infinitive)\b/i.test(head)) continue;   /* строки-повторы из «inflection of» */
      if (en.length < 2) { en.push(head.replace(/\s*\([^)]*\)/g, '')); r.pos = r.pos || POS_RU[e.partOfSpeech] || ''; }
    }
    if (en.length) r.en = [...new Set(en.join('; ').split(/[;,]\s*/).map(s => s.trim()).filter(Boolean))].slice(0, 4).join(', ');
  }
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
  /* Google Переводчик через тот же адрес, что у перевода страниц в браузере: без ключа и без дневного лимита.
     Адрес неофициальный, поэтому если Google не ответил, переводит MyMemory (5000 символов в день) */
  async function gTranslate(q) {
    const j = await getJSON('https://translate.googleapis.com/translate_a/single?client=gtx&sl=pt&tl=ru&dt=t&q=' + encodeURIComponent(q));
    const text = j && Array.isArray(j[0]) ? j[0].map(s => (s && s[0]) || '').join('').trim() : '';
    return text ? { text, matches: [] } : null;
  }
  async function trWeb(q) {
    try { const g = await gTranslate(q); if (g) return g; } catch (e) { }
    return mmTranslate(q);
  }
  /* в памяти MyMemory много случайных переводов от анонимов: выше ставим машинный перевод и Википедию,
     остальное — только если лучше ничего нет; и только короткие чисто русские варианты */
  function bestRu({ text, matches }) {
    const rank = m => m['created-by'] === 'MT!' ? 3 : m['created-by'] === 'Wikipedia' || +m.quality >= 70 ? 2 : 1;
    const list = [...matches.filter(m => m.match >= .85).map(m => ({ t: m.translation, s: rank(m) })), { t: text, s: 1 }]
      .map(x => ({ t: String(x.t || '').trim().toLocaleLowerCase('ru'), s: x.s })).filter(x => /^[а-яё][а-яё\s,()-]*$/i.test(x.t) && x.t.length < 30)
      .sort((a, b) => b.s - a.s);
    return [...new Set(list.filter((x, i) => i === 0 || x.s >= 2).map(x => x.t))].slice(0, 3).join(', ');
  }
  async function webWord(raw) {
    const w = lower(raw);
    if (webMemo[w]) return webMemo[w];
    const [mm, wk] = await Promise.allSettled([trWeb(raw), getJSON('https://en.wiktionary.org/api/rest_v1/page/definition/' + encodeURIComponent(w))]);
    const r = { v: 2, rd: [], lru: {} };
    if (mm.status === 'rejected' && mm.reason && mm.reason.quota) r.quota = true;
    if (mm.status === 'fulfilled' && mm.value) r.ru = bestRu(mm.value);
    readWikt(wk.status === 'fulfilled' && wk.value && wk.value.pt, r);
    /* у глагольной формы переводчик часто путает время (jogara → «сыграет»), поэтому для глагола переводим начальную форму */
    const need = [...new Set(r.rd.map(x => x.lemma))].filter(l => lower(l) !== w && !known(lower(l))).slice(0, 2);
    for (const l of need) {
      if (r.quota) break;
      try { const t = await trWeb(l), ru = t && bestRu(t); if (ru) r.lru[l] = ru; } catch (e) { if (e.quota) r.quota = true; }
    }
    if (!r.quota && (r.ru || r.rd.length || r.en)) { webMemo[w] = r; memoSave(); }
    return r;
  }
  /* разбор из сети в виде записей словаря, в том же виде, что у словаря кота */
  function webEntries(raw, r) {
    const out = [], lruOf = l => { const k = known(lower(l)); return (k && k.ru) || (r.lru || {})[l] || ''; };
    const rds = (r.rd || []).map(x => {
      if (x.t) return x;
      const pr = (VIDX.get(lower(x.lemma)) || []).find(y => y.t === 'part');   /* feitas → «feminine plural of feito» → причастие от fazer */
      return pr ? Object.assign({}, x, { lemma: pr.v.inf, t: 'part' }) : x;
    });
    /* первыми — прочтения со знакомой коту начальной формой, потом формы существительных и прилагательных (melhores — «лучшие»), потом глагольные */
    const rank = x => (known(lower(x.lemma)) ? 0 : 2) + (x.t ? 1 : 0);
    rds.sort((a, b) => rank(a) - rank(b));
    for (const x of rds.slice(0, 3)) {
      const verb = !!x.t, lru = lruOf(x.lemma);
      const m = verb ? lru || r.ru || r.en || '' : r.ru || lru || r.en || '';
      const g = formText(x, raw, x.lemma, verb ? '' : lru);
      out.push({ k: (verb ? 'Глагол ' : 'Форма слова ') + x.lemma + ' · из сети', m, g, sg: savedGloss(verb, x.lemma, '', g), v: verb });
    }
    if (r.en && rds.length) out.push({ k: (r.pos || 'слово') + ' · ещё значение', m: r.en, g: 'По-английски, из Викисловаря.' });
    else if (!rds.length && (r.ru || r.en)) out.push({ k: (r.pos ? r.pos + ' · ' : '') + 'из сети', m: r.ru || r.en, g: r.ru && r.en ? 'По-английски: ' + r.en + '.' : '' });
    const last = out[out.length - 1];
    if (r.quota && last) last.g = [last.g, 'Лимит русских переводов на сегодня кончился, завтра снова заработает.'].filter(Boolean).join('\n');
    return out;
  }
  async function showWeb(raw, box, entries) {
    box.append(anBlock({ k: 'Ищу в сети', m: '…' }));
    let r = {}; try { r = await webWord(raw); } catch (e) { }
    box.innerHTML = '';
    const es = webEntries(raw, r);
    if (!es.length) {
      box.append(anBlock({ k: 'Перевод не нашёлся', m: r.quota ? 'Лимит бесплатных переводов на сегодня кончился.' : 'Ни у кота, ни в сети.', g: r.quota ? 'Завтра снова заработает. Пока можно открыть Priberam.' : 'Проверь интернет или открой толковый словарь Priberam.' }));
      return;
    }
    es.forEach(e => box.append(anBlock(e)));
    entries.unshift(...es);
    const sw = S.words.find(x => lower(x.w) === lower(raw));
    if (sw && !sw.ru) { sw.ru = es[0].m; sw.g = es[0].sg || es[0].g; sw.gv = 2; Store.save('words'); }
  }
  /* Викисловарь не любит частых запросов подряд, поэтому между словами из сети — короткая пауза */
  const nap = ms => new Promise(r => setTimeout(r, ms));
  async function webFresh(w) { const cached = !!webMemo[lower(w)], r = await webWord(w); if (!cached) await nap(700); return webEntries(w, r); }
  /* подписи в «Моих словах», сохранённые до единой системы («1-е и 3-е лицо ед. ч.», «; лицо: eu…»), переписываем по-новому */
  const OLD_WEB = /^от [\p{L}-]+|\d-е лицо|ед\. ч\.|мн\. ч\./u;
  const OLD_G = new RegExp(OLD_WEB.source + '|; лицо: |^Начальная форма глагола|^Particípio \\(причастие\\)|^(?:мн\\. число|ж\\.р\\.(?: мн\\.ч\\.)?) от «|^[\\p{L}-]+ · ', 'u');
  const isOld = sw => sw.g && sw.gv !== 2 && OLD_G.test(sw.g);
  function upgradeLocal() {
    let n = 0;
    for (const sw of S.words) if (isOld(sw)) { const e = lookup(sw.w).find(x => x.sg); if (e) { sw.g = e.sg; sw.gv = 2; n++; } }
    if (n) Store.save('words');
  }
  let upgrading = false;
  async function upgradeWeb(redraw) {
    const old = Store.sample || upgrading ? [] : S.words.filter(sw => isOld(sw) && OLD_WEB.test(sw.g)).slice(0, 15);
    if (!old.length) return;
    upgrading = true; let n = 0;
    for (const sw of old) {
      try {
        const [e] = await webFresh(sw.w);
        if (e) { if (/^от /.test(sw.g)) sw.ru = e.m; sw.g = e.sg || e.g; sw.gv = 2; n++; }   /* у старых записей из сети перевод формы бывал с чужим временем */
      } catch (e) { }
    }
    upgrading = false;
    if (n) { Store.save('words'); redraw(); }
  }
  setTimeout(upgradeLocal, 1500);
  async function phraseWeb(ctx, box) {
    const key = 's:' + ctx, out = anBlock({ k: 'Перевод фразы · из сети', m: webMemo[key] || 'Перевожу…' });
    box.innerHTML = ''; box.append(out);
    if (webMemo[key]) return;
    try {
      const r = await trWeb(ctx.slice(0, 480));
      if (!r || !r.text) throw new Error('empty');
      out.querySelector('.m').textContent = webMemo[key] = r.text; memoSave();
    } catch (e) { out.querySelector('.m').textContent = e.quota ? 'Лимит бесплатных переводов на сегодня кончился, завтра снова заработает.' : 'Не получилось перевести. Проверь интернет.'; }
  }
  /* ---------- слово в этой фразе: переводим кусок предложения вокруг слова и ищем в переводе, чем стало само слово ----------
     Обычное значение даёт словарь, а этот блок — значение здесь: в dei com o gato dar — «нашла», а не «дала». */
  const ruNorm = s => s.toLocaleLowerCase('ru').replace(/ё/g, 'е');
  const PT_FUNC = new Set('o a os as um uma uns umas de do da dos das em no na nos nas num numa ao à aos às pelo pela pelos pelas por para com sem que e ou mas se'.split(' '));
  const RU_STOP = new Set('в во на с со к ко по о об обо у и а но же ли не ни что это как из за от до для бы то так уже ещё я ты он она оно мы вы они мне меня тебе тебя его её ему ей нам нас вам вас им их себя очень там тут здесь'.split(' ').map(ruNorm));
  const ruWords = list => [...new Set(list.join(', ').replace(/\([^)]*\)/g, ' ').split(/[^А-Яа-яЁё]+/).map(ruNorm).filter(w => w.length > 1))];
  const webRu = w => { const r = webMemo[lower(w)]; return r ? [r.ru, ...Object.values(r.lru || {})].filter(Boolean) : []; };
  /* похожи ли слово из словаря a и слово из перевода b: общий корень от начала, приставку вроде по- пропускаем (ужинать — поужинал) */
  function ruHit(a, b) {
    if (a === b) return a.length;
    if (a.length < 3 || b.length < 3) return 0;
    if (Math.min(a.length, b.length) <= 4) {
      const [s, l] = a.length <= b.length ? [a, b] : [b, a], st = s.length > 3 && /[аеиоуыэюяь]$/.test(s) ? s.slice(0, -1) : s;
      return l.startsWith(st) && l.length - st.length <= 3 ? st.length : 0;
    }
    let best = 0;
    for (let i = 0; i <= 2; i++) for (let j = 0; j <= 4; j++) { let k = 0; while (i + k < a.length && j + k < b.length && a[i + k] === b[j + k]) k++; if (k > best) best = k; }
    return best >= 4 && best >= .6 * Math.min(a.length, b.length) ? best : 0;
  }
  /* кусок предложения вокруг слова: его часть до запятой, по три слова с каждой стороны; если в части меньше трёх слов — всё предложение */
  function ctxPhrase(raw, ctx) {
    const ws = [...ctx.matchAll(WORD)];
    let i = ws.findIndex(m => m[0] === raw); if (i < 0) i = ws.findIndex(m => lower(m[0]) === lower(raw));
    if (i < 0 || ws.length < 2) return null;
    const cl = []; let c = 0;
    ws.forEach((m, j) => { if (j && /[,;:()«»"“”—–]/.test(ctx.slice(ws[j - 1].index + ws[j - 1][0].length, m.index))) c++; cl.push(c); });
    let a = i, b = i;
    while (a > 0 && cl[a - 1] === cl[i]) a--;
    while (b < ws.length - 1 && cl[b + 1] === cl[i]) b++;
    if (b - a < 2) { a = 0; b = ws.length - 1; }
    a = Math.max(a, i - 3); b = Math.min(b, i + 3);
    return { pt: ctx.slice(ws[a].index, ws[b].index + ws[b][0].length), others: ws.slice(a, b + 1).map(m => m[0]).filter((w, j) => j + a !== i), whole: a === 0 && b === ws.length - 1 };
  }
  function ctxMatch(raw, entries, others, tr) {
    const tk = [...tr.matchAll(/[А-Яа-яЁё]+/g)].map(m => ({ s: m[0].toLocaleLowerCase('ru'), n: ruNorm(m[0]), at: m.index, end: m.index + m[0].length }));
    const sc = (ws, t) => ws.reduce((x, w) => Math.max(x, ruHit(w, t.n)), 0);
    const mine = ruWords(entries.map(e => e.m));
    /* в переводе фразы нашлось одно из значений слова: jogara → «играл»; соседние слова того же значения берём вместе: liga-me → «позвони мне» */
    let best = null;
    for (const e of entries) { const ws = ruWords([e.m]); tk.forEach((t, j) => { const s = sc(ws, t); if (s && (!best || s > best.s)) best = { s, j, e }; }); }
    if (best) {
      let a = best.j, b = best.j;
      while (a > 0 && sc(mine, tk[a - 1])) a--;
      while (b < tk.length - 1 && sc(mine, tk[b + 1])) b++;
      return { here: tr.slice(tk[a].at, tk[b].end).toLocaleLowerCase('ru'), e: best.e };   /* кусок перевода целиком, с дефисом: «когда-либо» */
    }
    /* значений слова в переводе нет: вычёркиваем переводы соседних слов, и если осталось одно-два слова подряд, это и есть нажатое */
    if (PT_FUNC.has(lower(raw))) return null;
    const means = others.filter(w => !PT_FUNC.has(lower(w))).map(w => lookup(w).map(e => e.m).concat(webRu(w)));
    if (means.some(m => !m.length)) return null;
    const ow = ruWords(means.flat());
    const rest = tk.map((t, j) => ({ t, j })).filter(x => !RU_STOP.has(x.t.n) && !sc(ow, x.t));
    if (rest.length && rest.length <= 2 && rest[rest.length - 1].j - rest[0].j === rest.length - 1) return { here: rest.map(x => x.t.s).join(' ') };
    return null;
  }
  async function ctxWeb(raw, ph, box, entries, webP) {
    const key = 's:' + ph.pt, k = 'В этой фразе · из сети';
    if (!webMemo[key]) {
      box.append(anBlock({ k, m: 'Перевожу…' }));
      try { const r = await trWeb(ph.pt); if (r && r.text) { webMemo[key] = r.text; memoSave(); } }
      catch (e) { box.innerHTML = ''; if (e.quota) box.append(anBlock({ k, m: 'Перевод фразы будет завтра.', g: 'Лимит бесплатных переводов на сегодня кончился.' })); return; }
    }
    if (webP) await webP.catch(() => { });
    const tr = webMemo[key]; box.innerHTML = '';
    if (!tr) return;
    const x = ctxMatch(raw, entries, ph.others, tr);
    /* у слова несколько прочтений (casas — «дома» и «ты женишься»): говорим, какое подошло */
    const which = x && x.e && /^(Глагол|Форма слова|Сочетание) /.test(x.e.k) && new Set(entries.map(e => e.m)).size > 1 ? `\nЗдесь это ${lower(x.e.k.split(' · ')[0])}.` : '';
    box.append(anBlock(x ? { k, m: x.here, g: `«${ph.pt}» — ${tr}${which}` } : { k, m: tr, g: `«${ph.pt}»` }));
  }
  function showWord(raw, ctx, span, root) {
    document.querySelectorAll('.w.sel').forEach(x => x.classList.remove('sel'));
    if (span) span.classList.add('sel');
    const entries = lookup(raw), combo = ctx ? comboOf(raw, ctx) : null;
    pop.innerHTML = '';
    pop.append(popHead(raw, sayBtn(raw)));
    const webBox = h('div'), ctxBox = h('div'), aiBox = h('div');
    let webP = null;
    if (combo) pop.append(anBlock(combo));   /* сочетание первым: в alguma vez важнее «когда-нибудь», чем «какая-то» */
    if (entries.length) entries.forEach(e => pop.append(anBlock(e)));
    else if (Store.sample) pop.append(anBlock({ k: 'Нет в словаре кота', m: 'Это слово кот пока не знает.', g: 'Спроси Claude или открой толковый словарь Priberam.' }));
    else webP = showWeb(raw, webBox, entries);
    if (combo) entries.unshift(combo);   /* после поиска в сети: само слово всё равно разбираем */
    pop.append(webBox, ctxBox, aiBox);
    const ph = !Store.sample && ctx ? ctxPhrase(raw, ctx) : null;
    if (ph) ctxWeb(raw, ph, ctxBox, entries, webP);
    const isSaved = savedSet().has(lower(raw));
    const saveBtn = h('button', { class: 'btn gold', disabled: isSaved ? true : null, onclick: () => {
      const best = entries.find(e => !e.combo);
      S.words.unshift({ w: raw, ru: best ? best.m : '', g: best ? ('sg' in best ? best.sg : best.g) || '' : '', gv: 2, ctx, at: Date.now() });
      Store.save('words'); saveBtn.disabled = true; saveBtn.textContent = 'Сохранено ✓';
      if (root) markSaved(root); toast('Слово в «Моих словах»');
    } }, isSaved ? 'Уже в моих словах' : 'В мои слова');
    /* сочетание сохраняется отдельной записью в «Мои слова»: alguma vez — когда-нибудь */
    const cbSaved = !!combo && S.words.some(x => !x.ph && lower(x.w) === lower(combo.combo));
    const cbBtn = combo ? h('button', { class: 'btn', disabled: cbSaved ? true : null, onclick: () => {
      S.words.unshift({ w: combo.combo, ru: combo.m, g: combo.g, gv: 2, ctx, at: Date.now() });
      Store.save('words'); cbBtn.disabled = true; cbBtn.textContent = 'Сочетание сохранено ✓'; toast('Сочетание в «Моих словах»');
    } }, cbSaved ? 'Сочетание уже сохранено' : 'Сочетание в мои слова') : null;
    /* фраза целиком: всё предложение со словом; перевод тот же, что у «Перевести фразу», и лежит в той же памяти */
    const phSaved = !!ctx && S.words.some(x => x.ph && lower(x.w) === lower(ctx));
    const phBtn = ctx && ctx !== raw ? h('button', { class: 'btn', disabled: phSaved ? true : null, onclick: async () => {
      const item = { w: ctx, ru: webMemo['s:' + ctx] || '', g: '', ph: true, at: Date.now() };
      S.words.unshift(item); Store.save('words');
      phBtn.disabled = true; phBtn.textContent = 'Фраза сохранена ✓'; toast('Фраза в «Моих фразах»');
      if (item.ru) return;
      try { const r = await trWeb(ctx.slice(0, 480)); if (r && r.text) { item.ru = webMemo['s:' + ctx] = r.text; memoSave(); Store.save('words'); } } catch (e) { }
    } }, phSaved ? 'Фраза уже сохранена' : 'Фразу в мои фразы') : null;
    const acts = h('div', { class: 'acts' }, saveBtn, cbBtn, phBtn);
    if (Store.sample) {
      acts.append(h('button', { class: 'btn', onclick: async ev => {
        ev.currentTarget.disabled = true; aiBox.innerHTML = ''; aiBox.append(anBlock({ k: 'Claude', m: 'Думаю…' }));
        try {
          const r = await Store.sample.json(`Ты — репетитор европейского португальского (pt-PT) для русскоязычной ученицы уровня A1–A2, живущей в Лиссабоне. Разбери слово «${raw}» в предложении: «${ctx || raw}». Ответь только JSON-объектом: {"lemma": "начальная форма", "pos": "часть речи по-русски", ${CLAUDE_FORM}, "ru": "перевод в этом предложении", "usual": "обычное значение слова, если в этом предложении оно переводится иначе; иначе пустая строка", "note": "одно короткое пояснение: особенность pt-PT, устойчивое выражение или отличие от бразильского варианта; или пустая строка"}`, { modelTier: 'quick' });
          aiBox.innerHTML = '';
          const e = claudeEntry(r, raw);
          aiBox.append(anBlock(e));
          const sw = S.words.find(x => lower(x.w) === lower(raw));
          if (sw && (!sw.ru || !entries.length)) { sw.ru = e.m || sw.ru; sw.g = e.sg; sw.gv = 2; Store.save('words'); }
          entries.unshift(e);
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
    } else if (ctx && ctx !== raw && !(ph && ph.whole)) acts.append(h('button', { class: 'btn', onclick: ev => { ev.currentTarget.disabled = true; phraseWeb(ctx, aiBox); } }, 'Перевести фразу'));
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
      w.append(h('div', { class: 'chips' }, h('button', { class: 'btn', onclick: () => A.openWords() }, 'Мои слова и фразы'), next ? h('button', { class: 'btn gold', onclick: () => { A.back(); openStory(next.id); } }, 'Дальше: ' + next.title) : null));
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

  /* ---------- текст с фото: печатный текст распознаёт сам браузер (Tesseract.js с португальским словарём) ----------
     Фото никуда не уходит. Библиотека и словарь скачиваются при первом фото и дальше лежат в браузере. */
  const TESS = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js';
  let tessP = null;
  const loadTess = () => tessP || (tessP = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = TESS;
    s.onload = () => ok(window.Tesseract); s.onerror = () => { tessP = null; s.remove(); no(new Error('load')); };
    document.head.append(s);
  }));
  /* фото с телефона огромные: уменьшаем до 2400 точек по длинной стороне, так распознаётся быстрее, а буквы остаются крупными */
  async function shrink(file) {
    const bm = await createImageBitmap(file), k = Math.min(1, 2400 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
    c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
    c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); if (bm.close) bm.close();
    return c;
  }
  /* строки склеиваем в абзацы, перенос по слогам убираем: pala-/vra → palavra, а chama-/se остаётся chama-se.
     Распознавание считает абзацем любую короткую строку, поэтому новый абзац начинаем только после конца предложения */
  const CLITIC = /^(?:se|me|te|lhes?|[oa]s?|nos|vos|l[oa]s?|n[oa]s?)(?!\p{L})/u;
  function ocrClean(t) {
    const out = [];
    for (const raw of t.replace(/\r/g, '').split(/\n\s*\n/)) {
      const p = raw.trim(); if (!p) continue;
      if (out.length && !/[.!?…»"”:]$/.test(out[out.length - 1])) out[out.length - 1] += '\n' + p; else out.push(p);
    }
    return out.map(p => p.replace(/-\n(\S+)/g, (m, nx) => (CLITIC.test(nx) ? '-' : '') + nx).replace(/\s*\n\s*/g, ' ').replace(/[ \t]{2,}/g, ' ')).join('\n\n');
  }
  async function photoText(file, onProgress) {
    const T = await loadTess();
    const worker = await T.createWorker('por', 1, { logger: m => { if (m.status === 'recognizing text') onProgress(Math.round(m.progress * 100)); } });
    try { const { data } = await worker.recognize(await shrink(file)); return ocrClean(data.text || ''); }
    finally { worker.terminate(); }
  }

  /* ---------- мой текст ---------- */
  A.openMyText = book => open('Мой текст', (w, extra) => {
    const bk = book && book.title ? book : null;
    let draft = ''; try { draft = localStorage.getItem('kot-mytext') || ''; } catch (e) { }
    const ta = h('textarea', { id: 'mytext', placeholder: 'Вставь сюда абзац из «Алисы», «Гарри Поттера» или любого португальского текста…' });
    ta.value = draft || 'A Alice estava a começar a ficar muito cansada de estar sentada ao lado da irmã, sem nada para fazer.';
    const box = h('div', { class: 'reader' }); sizeBtns(extra, box);
    const info = h('p', { class: 'lead', style: 'font-size:14px' });
    const setInfo = () => { info.textContent = Store.sample ? 'Слова из словаря кота разберутся сразу. Незнакомые можно спросить у Claude прямо в карточке слова.' : 'Нажми на любое слово. Если кот его не знает, он найдёт его в интернете: перевод — в Google Переводчике (если он молчит — в MyMemory), начальную форму и грамматику — в Викисловаре (CC BY-SA). Ещё кот переводит кусок фразы вокруг слова и показывает, что слово значит именно в ней. Найденное запоминается в этом браузере.'; };
    setInfo(); document.addEventListener('kot:sample', setInfo, { once: true });
    const go = () => {
      const text = ta.value.trim(); try { localStorage.setItem('kot-mytext', ta.value); } catch (e) { }
      box.innerHTML = '';
      for (const para of text.split(/\n\s*\n|\n/).filter(p => p.trim())) box.append(h('div', { 'data-text': para }, h('p', { style: 'margin-bottom:14px' }, tokens(para))));
    };
    const pick = h('input', { type: 'file', accept: 'image/*', style: 'display:none', onchange: async () => {
      const f = pick.files[0]; pick.value = ''; if (!f) return;
      photoBtn.disabled = true; photoBtn.textContent = 'Готовлю распознавание…';
      try {
        const t = await photoText(f, p => { photoBtn.textContent = 'Читаю фото… ' + p + '%'; });
        if (t) { ta.value = t; go(); toast('Текст с фото готов, проверь опечатки'); } else toast('На фото не нашлось текста');
      } catch (e) { toast('Не получилось прочитать фото. Проверь интернет'); }
      photoBtn.disabled = false; photoBtn.textContent = 'Текст с фото';
    } });
    const photoBtn = h('button', { class: 'btn ghost', onclick: () => pick.click() }, 'Текст с фото');
    w.append(h('p', { class: 'lead' }, bk
      ? `Вставь абзац из «${bk.title}» или сфотографируй страницу — каждое слово станет кликабельным.` + (bk.v === 'br' ? ' Книга бразильская: частые бразильские слова кот узнаёт и подсказывает, как говорят в Португалии.' : ' Читай по чуть-чуть: одна страница в день уже много.')
      : 'Вставь абзац из своей книги или сфотографируй страницу — каждое слово станет кликабельным. Читай по чуть-чуть: одна страница в день уже много.'), ta,
      h('div', { class: 'chips' }, h('button', { class: 'btn gold', onclick: go }, 'Разметить текст'), photoBtn, h('button', { class: 'btn ghost', onclick: () => say(ta.value) }, 'Прочитать вслух'), pick), info, box);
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

  /* ---------- мои слова и фразы: один список S.words, у фраз пометка ph ---------- */
  A.openWords = () => open('Мои слова и фразы', w => {
    const draw = () => {
      w.innerHTML = '';
      w.append(h('p', { class: 'lead' }, Store.db
        ? 'Слова и фразы, которые ты сохранила при чтении. Из тех, у которых есть перевод, собираются колоды. Можешь написать мне в чате «сделай карточки из моих слов» — я увижу этот список и соберу колоду с примерами.'
        : 'Слова и фразы, которые ты сохранила при чтении. Из тех, у которых есть перевод, собираются колоды. Список хранится только в этом браузере. Чтобы получить из него карточки с примерами, скопируй его и вставь в чат с Claude.'));
      const missing = S.words.filter(x => !x.ru);
      const row = h('div', { class: 'chips' });
      if (!Store.db && S.words.length) row.append(h('button', { class: 'btn', onclick: async () => {
        const line = x => `${x.w} — ${x.ru || '?'}${x.ctx ? ' («' + x.ctx + '»)' : ''}`, ws = S.words.filter(x => !x.ph), ps = S.words.filter(x => x.ph);
        const text = [ws.length ? 'Мои слова из «Кота учёного»:\n' + ws.map(line).join('\n') : '', ps.length ? 'Мои фразы из «Кота учёного»:\n' + ps.map(line).join('\n') : ''].filter(Boolean).join('\n\n');
        try { await navigator.clipboard.writeText(text); toast('Список скопирован — вставь его в чат'); }
        catch (e) { const ta = h('textarea', { readonly: true }); ta.value = text; row.after(ta); ta.select(); toast('Выдели и скопируй текст ниже'); }
      } }, 'Скопировать список'));
      if (Store.sample && missing.length) row.append(h('button', { class: 'btn', onclick: async ev => {
        ev.currentTarget.disabled = true; ev.currentTarget.textContent = 'Claude думает…';
        try {
          const r = await Store.sample.json('Ты — репетитор европейского португальского (pt-PT). Для каждого слова или фразы дай перевод на русский в данном контексте и, для слова, разбор формы. Ответь только JSON-массивом [{"w": "слово или фраза как дано", "ru": "перевод", "lemma": "начальная форма", ' + CLAUDE_FORM + '}] в том же порядке. Слова и фразы: ' + JSON.stringify(missing.slice(0, 40).map(x => ({ w: x.w, ctx: x.ctx || '' }))), { modelTier: 'quick' });
          if (Array.isArray(r)) for (const it of r) { const sw = S.words.find(x => lower(x.w) === lower(String(it.w || ''))); if (sw && it.ru) { sw.ru = String(it.ru); sw.g = sw.ph ? '' : claudeEntry(it, sw.w).sg; sw.gv = 2; } }
          Store.save('words'); toast('Переводы добавлены');
        } catch (e) { toast(e && e.code === 'rate_limited' ? 'Слишком много запросов, попробуй позже' : 'Claude сейчас не ответил'); }
        draw();
      } }, `Перевести с Claude (${missing.length})`));
      else if (missing.length) row.append(h('button', { class: 'btn', onclick: async ev => {
        const b = ev.currentTarget; b.disabled = true;
        let done = 0;
        for (const sw of missing.slice(0, 40)) {
          b.textContent = `Ищу в сети… ${done + 1} из ${Math.min(missing.length, 40)}`;
          try {
            if (sw.ph) { const r = await trWeb(sw.w.slice(0, 480)); if (r && r.text) { sw.ru = webMemo['s:' + sw.w] = r.text; memoSave(); done++; } }
            else { const [e] = await webFresh(sw.w); if (e) { sw.ru = e.m; sw.g = e.sg || e.g; sw.gv = 2; done++; } }
          } catch (e) { }
        }
        Store.save('words'); toast(done ? `Нашлись переводы: ${done}` :'Перевести не получилось. Проверь интернет.');
        draw();
      } }, `Перевести из сети (${missing.length})`));
      w.append(row);
      if (!S.words.length) { w.append(h('div', { class: 'note' }, 'Пока пусто. Открой любую историю, нажми на слово и выбери «В мои слова» или «Фразу в мои фразы».')); return; }
      /* два блока, у каждого своя колода: «Мои слова» (mine) и «Мои фразы» (mineph) */
      const block = (title, ph, deck, empty) => {
        const items = S.words.map((x, i) => ({ x, i })).filter(({ x }) => !!x.ph === ph), withRu = items.filter(({ x }) => x.ru).length;
        w.append(h('h4', null, title));
        if (withRu) w.append(h('div', { class: 'chips' }, h('button', { class: 'btn gold', onclick: () => A.startDeck(deck) }, `Учить карточками (${withRu})`)));
        if (!items.length) { w.append(h('div', { class: 'note' }, empty)); return; }
        const list = h('div', { class: 'list' });
        items.forEach(({ x, i }) => list.append(h('div', { class: 'li' },
          h('div', { class: 't' }, h('b', null, x.w), h('span', null, x.ru || 'без перевода'), x.ctx ? h('span', { style: 'font-style:italic;color:var(--mist)' }, x.ctx) : null),
          sayBtn(x.w, true),
          h('button', { class: 'say sm', 'aria-label': 'Удалить', html: ico('x'), onclick: () => { S.words.splice(i, 1); Store.save('words'); draw(); } }))));
        w.append(list);
      };
      block('Мои слова', false, 'mine', 'Слов пока нет. Нажми на слово в тексте и выбери «В мои слова».');
      block('Мои фразы', true, 'mineph', 'Фраз пока нет. Нажми на любое слово фразы и выбери «Фразу в мои фразы».');
    };
    upgradeLocal();
    draw();
    upgradeWeb(draw);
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
      drill: ['Тренажёр форм', A.openDrill], songs: ['Песни', A.openSongs], mytext: ['Мой текст', A.openMyText], words: ['Мои слова и фразы', A.openWords], books: ['Книжная полка', A.openBooks],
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
