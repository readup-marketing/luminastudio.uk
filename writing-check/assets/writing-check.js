/* Lumina: the 10-minute writing check (online version). Plain JavaScript, no libraries, no cookies, no storage.
   The check and result need no email. The answers the parent taps stay in this page's memory. Only if the parent
   uses the optional "Leave your details" form are first name, email, consent and the result fields sent, and only
   to the Brevo form named in WC_CONFIG.formAction. */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* CONFIG                                                              */
  /* ------------------------------------------------------------------ */
  var WC_CONFIG = {
    /* TODO (Alan): paste the Brevo form action URL for the NEW "Writing check: tuition enquiries" form here, e.g.
       'https://04a36ecb.sibforms.com/serve/XXXX'. It must be a NEW form with its own list ("Writing check: tuition enquiries"), not the book-questions guide form,
       or enquiries would join the guide list and get the guide emails.
       See brevo-wiring.md (in /workspace/lumina/lead-magnet-writing/, kept out of the site folder so it is not published) for the full steps. */
    formAction: 'https://04a36ecb.sibforms.com/serve/MUIFAAT_L0s7y84FklEaT9Qhyh89chxchZLVPD1Abg_07ezuHLtIkOZE3PhkJLaD3S6rP11tkgADQvc3HN48ro8F0BW6Igd78cNLBXClufwy1rKa_OqteIUNWty6VQNrLE3bUvIVKx6ZsKZYIGgqa4BTWxJQZtKbGF-ua0hF9ajGLGHRFiKp-Y5gUAixNQoHpUF15uFC5r_liz9d7Q==',
    /* Safety net: on the real site, never pretend to have sent an email if formAction is still empty. */
    liveHosts: ['luminastudio.uk', 'www.luminastudio.uk']
  };

  /* ------------------------------------------------------------------ */
  /* CONTENT                                                             */
  /* ------------------------------------------------------------------ */
  /* pick(): choose the value for a year group. Keys: an exact year, then '5-6', '4-6', '2-3'. */
  function pick(obj, year) {
    if (typeof obj === 'string') { return obj; }
    if (obj[year] !== undefined) { return obj[year]; }
    if (year >= 5 && obj['5-6'] !== undefined) { return obj['5-6']; }
    if (year >= 4 && obj['4-6'] !== undefined) { return obj['4-6']; }
    if (year <= 3 && obj['2-3'] !== undefined) { return obj['2-3']; }
    return '';
  }

  /* The eight questions. Questions 7 and 8 differ for Years 2-3 and Years 4-6, as in the printable checklist. */
  var Q_SHARED = [
    { key: 'senses', title: 'Senses beyond sight',
      text: 'Does the writing use more than what they could see, such as sounds, smells, touch or feelings?',
      look: { 2: 'One other sense, even a simple one (“I can hear birds”), counts as a yes.',
              3: 'One or two other senses, with a little detail.',
              '4-6': 'Two or more senses, woven into the description.' } },
    { key: 'words', title: 'Precise words',
      text: 'Are there words that paint a clearer picture than the plain ones, such as “crept” instead of “went”, or “enormous” instead of “big”?',
      look: { 2: 'One or two more exact words, including lively describing words.',
              3: 'A few well-chosen verbs or adjectives.',
              '4-6': 'Precise, well-chosen words in several places, including verbs that show how something moves.' } },
    { key: 'openers', title: 'Varied sentence openers',
      text: 'Do the sentences start in different ways, rather than nearly all starting with “I”, “The” or “There”?',
      look: { 2: 'Two or more different openings counts as a yes.',
              3: 'Several different openings, including some that start with a describing phrase.',
              '4-6': 'Openings vary on purpose, for example starting with where, when or how.' } },
    { key: 'joins', title: 'Joining words',
      text: { '2-3': 'Does the writing join ideas with words beyond “and” and “then”, such as “but”, “so”, “because” or “when”?',
              '4-6': 'Does the writing join ideas with words beyond “and” and “then”, such as “but”, “so”, “because”, “when”, “while” or “although”?' },
      look: { 2: '“But”, “so”, “because” or “when” at least once counts as a yes.',
              3: 'A range of joining words, used correctly.',
              '4-6': 'Joining words, including “while”, “although” or “until”, used to link ideas smoothly.' } },
    { key: 'compare', title: 'Comparisons',
      text: 'Is there a simile or comparison, such as “like a…” or “as … as …”?',
      look: { 2: 'One comparison, even “like a big green blanket”, counts as a yes.',
              3: 'One or two comparisons that fit the scene.',
              '4-6': 'Comparisons that feel fresh and add to the mood.' } },
    { key: 'reader', title: 'Drawing the reader in',
      text: 'Does it pull you into the moment, rather than listing things one after another?',
      look: { 2: 'More than a list: a feeling, a small action or a question to the reader counts.',
              3: 'A sense of being there, with details that build a mood.',
              '4-6': 'A clear mood or atmosphere, held across the piece, perhaps with a question, a pause or a hint of mystery.' } }
  ];
  var Q7 = {
    '2-3': { key: 'caps', title: 'Capitals and full stops',
      text: 'Are capital letters and full stops used so the sentences are easy to follow?',
      look: { 2: 'Most sentences have a capital letter and a full stop.',
              3: 'Capitals and full stops are mostly correct, and question or exclamation marks are used where they fit.' } },
    '4-6': { key: 'shortlong', title: 'Short and long sentences',
      text: 'Is there a mix of short and long sentences, perhaps with a short one used for effect?',
      look: { '4-6': 'At least one short sentence that stands out, alongside longer ones.' } }
  };
  var Q8 = {
    '2-3': { key: 'makesense', title: 'Sentences that make sense',
      text: 'Does each sentence make sense on its own, with ideas that follow on from each other?',
      look: { 2: 'Most sentences make sense when read aloud.',
              3: 'Sentences make sense and follow on, perhaps grouped loosely around one part of the scene.' } },
    '4-6': { key: 'punct', title: 'Punctuation that helps the reader',
      text: 'Is the punctuation helping the reader, for example commas in lists, commas after an opening phrase, or speech marks if there is speech?',
      look: { 4: 'Mostly accurate, and used to make the writing easier to read.',
              '5-6': 'Mostly accurate, and used to make the writing easier to read. Years 5 and 6 may also use brackets, dashes or a colon.' } }
  };

  function questionsFor(year) {
    var band = year <= 3 ? '2-3' : '4-6';
    var list = Q_SHARED.map(function (q) {
      return { key: q.key, title: q.title, text: pick(q.text, year), look: pick(q.look, year) };
    });
    [Q7, Q8].forEach(function (q) {
      var v = q[band];
      list.push({ key: v.key, title: v.title, text: v.text, look: pick(v.look, year) });
    });
    return list;
  }

  /* Focus areas: label (sent to Brevo as WC_FOCUS1 / WC_FOCUS2), five-minute activity, before and after sentence.
     The example sentences are written for the secret garden picture. */
  var AREAS = {
    senses: { label: 'Senses beyond sight', title: 'Close your eyes and listen',
      activity: 'Look at the picture together and ask: “If you were standing there, what would you hear? What would you smell? What would the air feel like?” Jot down their answers as a quick list. Then ask them to add one of those senses to their description.',
      before: 'There is a door in the wall. It is open.',
      after: 'The old door creaked in the wall, and the air smelled of damp leaves and roses.' },
    words: { label: 'Precise words', title: 'Word swap',
      activity: 'Find one plain word in their writing, such as “went”, “nice” or “big”. Together, think of three better words. Ask which one paints the best picture, and let them swap it in.',
      before: 'I went to the door and saw a big snail.',
      after: 'I crept towards the door and spotted an enormous snail.' },
    openers: { label: 'Varied sentence openers', title: 'Don’t start with “I”',
      activity: 'Choose three sentences that start the same way. Ask them to rewrite each one so it begins with a different word, for example “Slowly,…”, “Behind the door,…” or “High above,…”.',
      before: 'I saw lanterns. I saw a snail. I saw butterflies.',
      after: 'Lanterns glowed on the wall. On a leaf, a snail left a silvery trail. Blue butterflies fluttered past.' },
    joins: { label: 'Joining words', title: 'Join the pair',
      activity: 'Take two short sentences from their writing. Write “because”, “but”, “so” and “when” on scraps of paper. Ask them to pick one and use it to join the two sentences, then read the new sentence aloud.',
      before: 'The door was open. It was dark inside.',
      after: 'The door was open, but it was dark inside, so I could only see a golden glow.' },
    compare: { label: 'Comparisons', title: 'Like a…?',
      activity: 'Point to one thing in the picture, such as the light from the door or the ivy, and ask: “What is it like?” Take their first idea, however silly, and help them turn it into a sentence with “like” or “as … as”.',
      before: 'The light from the door was yellow.',
      after: 'Golden light spilled from the door like warm honey.' },
    reader: { label: 'Drawing the reader in', title: 'Make me feel it',
      activity: 'Ask: “How would you feel standing there?” Then ask them to show that feeling without naming it, using a sound, a movement or a question. For example, instead of “I was scared”, they might write “My heart thumped.”',
      before: 'There is a garden. There is a door. There are flowers.',
      after: 'I held my breath. The old door stood ajar, and a golden glow spilled across the mossy steps.' },
    caps: { label: 'Capitals and full stops', title: 'Where does the sentence stop?',
      activity: 'Read one or two of their sentences aloud together. Ask: “Where does this sentence stop?” Let them add the full stop and the capital letter themselves.',
      before: 'the door was open it was glowing',
      after: 'The door was open. It was glowing.' },
    makesense: { label: 'Sentences that make sense', title: 'Say it, then write it',
      activity: 'Ask your child to say one sentence about the picture out loud first. Then ask them to write it down, and read it back together to check it says what they meant.',
      before: 'Door open light and garden.',
      after: 'The door was open, and a light was shining in the garden.' },
    shortlong: { label: 'Short and long sentences', title: 'Add a short one',
      activity: 'Ask them to find the most exciting or mysterious part of their description and write one very short sentence about it, of three words or fewer. Read the paragraph aloud together and notice how the short sentence makes you pause.',
      before: 'The door was open and there was a strange golden light coming from inside the garden and I wanted to know what was behind it.',
      after: 'The door was open, and a strange golden light spilled out from the garden beyond. What was behind it?' },
    punct: { label: 'Punctuation that helps the reader', title: 'Read it aloud',
      activity: 'Ask your child to read their writing aloud to you. Wherever they naturally pause or take a breath, check whether there is a comma or a full stop. Add any that are missing together.',
      before: 'There were roses ivy ferns and foxgloves growing around the door',
      after: 'Roses, ivy, ferns and foxgloves grew around the door.' }
  };

  /* Stretch ideas, used when fewer than two answers are below “yes” (for example a perfect score). */
  var STRETCH = {
    reader: { label: 'Drawing the reader in (stretch)', title: 'Change the mood', tagKey: 'reader',
      activity: 'Ask them to rewrite their opening two sentences so the scene feels mysterious, then again so it feels peaceful. Talk about which words changed the mood.',
      labels: ['Mysterious', 'Peaceful'],
      before: 'The door stood ajar, and a thin gold glow slipped out, as if the garden were keeping a secret.',
      after: 'The door stood ajar, and soft golden light warmed the mossy steps.' },
    shortlong: { label: 'Short and long sentences (stretch)', title: 'Three lengths', tagKey: 'shortlong',
      activity: 'Ask them to write about one part of the picture three times: in a sentence of three words or fewer, in a medium sentence, and in a long sentence. Choose the one that works best, and say why.',
      labels: ['Short', 'Long'],
      before: 'The door was open.',
      after: 'The old wooden door, half hidden by ivy, stood open, and warm golden light spilled across the mossy steps as though the garden were waiting.' },
    openers: { label: 'Varied sentence openers (stretch)', title: 'Where, when, how?', tagKey: 'openers',
      activity: 'Ask them to start one sentence with where something is (“Behind the door,…”), one with when (“At dusk,…”) and one with how (“Slowly,…”).',
      before: 'I saw a door. I saw lanterns. I saw roses.',
      after: 'Behind the ivy, a wooden door stood open. At dusk, the lanterns glowed. Slowly, the roses began to drift in the breeze.' }
  };

  var BANDS = {
    strong: { label: 'Strong foundations', cardTag: 'To stretch',
      html: '<p>Your child’s description shows a lot of good writing habits already. They are noticing details, choosing words with care and thinking about the reader.</p>' +
            '<p><strong>Keep them growing.</strong> Even confident writers have one or two areas where a small change makes a big difference. Your two areas to stretch are below. Praise what they did well first, then try one upgrade together, as a game rather than a correction.</p>' },
    gaps: { label: 'A few gaps to work on', cardTag: 'Focus',
      html: '<p>Your child’s description has some real strengths, and a few areas where a little practice would help their writing catch up with their ideas. That is very common, and it is easy to work on at home in short bursts.</p>' +
            '<p><strong>Your two focus areas</strong> are below, with a five-minute activity for each. Pick one to try this week. There is no need to do everything at once.</p>' },
    closer: { label: 'Worth a closer look', cardTag: 'Focus',
      html: '<p>Your child’s description suggests that writing may feel like hard work for them at the moment. Many children have plenty to say but find it difficult to get their ideas onto the page, and that can change with the right support and plenty of encouragement.</p>' +
            '<p><strong>Start small.</strong> Your two areas to begin with are below. Choose one, keep it to five minutes, and praise every effort. If writing feels like a battle, try doing it together, or let them tell you the description while you write it down.</p>' +
            '<p>If your child wrote only a sentence or two, it may be that getting ideas down on paper is the hard part today, rather than the ideas themselves. Trying again on another day can give a fairer picture. This check is only a snapshot of one piece of writing on one day. It cannot tell you everything, but it can help you decide what to try first.</p>' }
  };

  /* ------------------------------------------------------------------ */
  /* SCORING                                                             */
  /* ------------------------------------------------------------------ */
  /* Yes = 2, a bit = 1, not yet = 0. Eight questions, so 0 to 16.
     12-16 strong foundations, 6-11 a few gaps to work on, 0-5 worth a closer look.
     The two lowest-scoring questions are the focus areas; ties go to the earlier question.
     If fewer than two answers are below “yes”, the remaining slots are filled with stretch ideas. */
  function bandFor(total) { return total >= 12 ? 'strong' : (total >= 6 ? 'gaps' : 'closer'); }

  function compute(year, answers) {
    var qs = questionsFor(year);
    var total = 0;
    var rows = qs.map(function (q, i) { total += answers[i]; return { i: i, key: q.key, score: answers[i] }; });
    rows.sort(function (a, b) { return a.score - b.score || a.i - b.i; });
    var focus = [];
    var used = {};
    rows.forEach(function (r) {
      if (focus.length < 2 && r.score < 2) { focus.push({ area: AREAS[r.key], stretch: false }); used[r.key] = true; }
    });
    var pool = year <= 3 ? ['reader', 'openers', 'shortlong'] : ['reader', 'shortlong', 'openers'];
    pool.forEach(function (k) {
      if (focus.length < 2 && !used[k]) { focus.push({ area: STRETCH[k], stretch: true }); used[k] = true; }
    });
    return { total: total, band: bandFor(total), focus: focus };
  }

  /* ------------------------------------------------------------------ */
  /* STATE AND DOM HELPERS                                               */
  /* ------------------------------------------------------------------ */
  var $ = function (id) { return document.getElementById(id); };
  var state = { year: null, answers: [], screen: 'intro', q: 0, result: null, submitted: false, advancing: false };
  var screens = { intro: $('wc-intro'), year: $('wc-year'), question: $('wc-question'), result: $('wc-result') };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function showScreen(name, q, opts) {
    opts = opts || {};
    state.screen = name; state.q = q || 0;
    Object.keys(screens).forEach(function (k) { screens[k].hidden = (k !== name); });
    document.body.classList.toggle('wc-active', name !== 'intro');
    if (name === 'question') { renderQuestion(); }
    if (name === 'result') { renderResult(); }
    if (name === 'year') {
      Array.prototype.forEach.call(document.querySelectorAll('.wc-year'), function (b) {
        b.classList.toggle('is-on', Number(b.dataset.year) === state.year);
      });
    }
    if (!opts.noHistory) {
      try { history.pushState({ wc: 1, screen: name, q: state.q }, ''); } catch (e) { /* ignore */ }
    }
    if (!opts.noScroll) { scrollToCard(); }
    var heading = screens[name].querySelector('h2');
    if (heading && !opts.noFocus) { try { heading.focus({ preventScroll: true }); } catch (e) { heading.focus(); } }
  }

  function scrollToCard() {
    var card = $('wc-card');
    var top = card.getBoundingClientRect().top + window.pageYOffset - 8;
    window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
  }

  /* ------------------------------------------------------------------ */
  /* TIMER (optional)                                                    */
  /* ------------------------------------------------------------------ */
  var TOTAL_MS = 10 * 60 * 1000;
  var timer = { remaining: TOTAL_MS, end: 0, id: null, running: false, lock: null };
  var elTime = $('wc-time'), elStart = $('wc-timer-start'), elReset = $('wc-timer-reset'),
      elNote = $('wc-timer-note'), elBox = $('wc-timer');

  function fmt(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }
  function releaseLock() { if (timer.lock && timer.lock.release) { timer.lock.release().catch(function () {}); } timer.lock = null; }
  function tick() {
    var left = timer.end - Date.now();
    if (left <= 0) { finishTimer(); return; }
    elTime.textContent = fmt(left);
  }
  function startTimer() {
    timer.end = Date.now() + timer.remaining;
    timer.running = true;
    timer.id = setInterval(tick, 250);
    elStart.textContent = 'Pause the timer';
    elReset.hidden = false;
    elNote.textContent = 'Let them write. You can stay nearby, but please don’t correct anything yet.';
    elBox.classList.remove('done');
    tick();
    try { if (navigator.wakeLock) { navigator.wakeLock.request('screen').then(function (l) { timer.lock = l; }).catch(function () {}); } } catch (e) { /* ignore */ }
  }
  function pauseTimer() {
    timer.remaining = Math.max(0, timer.end - Date.now());
    clearInterval(timer.id); timer.running = false; releaseLock();
    elStart.textContent = 'Carry on';
    elNote.textContent = 'Paused.';
  }
  function resetTimer() {
    clearInterval(timer.id); timer.running = false; timer.remaining = TOTAL_MS; releaseLock();
    elTime.textContent = fmt(TOTAL_MS);
    elStart.textContent = 'Start a 10-minute timer';
    elReset.hidden = true;
    elBox.classList.remove('done');
    elNote.textContent = 'Optional. Your phone’s own timer works just as well.';
  }
  function finishTimer() {
    clearInterval(timer.id); timer.running = false; timer.remaining = 0; releaseLock();
    elTime.textContent = '0:00';
    elBox.classList.add('done');
    elStart.textContent = 'Start again';
    timer.remaining = TOTAL_MS;
    elNote.textContent = 'Time is up. Your child can finish their sentence, then you can read it together.';
    try { if (navigator.vibrate) { navigator.vibrate([200, 100, 200]); } } catch (e) { /* ignore */ }
  }
  elStart.addEventListener('click', function () {
    if (timer.running) { pauseTimer(); }
    else { if (elBox.classList.contains('done')) { elTime.textContent = fmt(TOTAL_MS); } startTimer(); }
  });
  elReset.addEventListener('click', resetTimer);

  /* ------------------------------------------------------------------ */
  /* FLOW                                                                */
  /* ------------------------------------------------------------------ */
  $('wc-finished').addEventListener('click', function () {
    if (timer.running) { pauseTimer(); }
    showScreen('year');
  });

  Array.prototype.forEach.call(document.querySelectorAll('.wc-year'), function (b) {
    b.addEventListener('click', function () {
      var y = Number(b.dataset.year);
      if (state.year !== y) { state.answers = []; }   /* different year, different wording: start the answers again */
      state.year = y;
      showScreen('question', 0);
    });
  });

  /* Every "Back" link is the browser's own back step, so the Back link, the phone's back button and the history agree. */
  function stepBack(fallback) {
    if (window.history.length > 1 && window.history.state && window.history.state.wc) { history.back(); }
    else { fallback(); }
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-back="intro"]'), function (b) {
    b.addEventListener('click', function () { stepBack(function () { showScreen('intro'); }); });
  });

  function renderQuestion() {
    var i = state.q, qs = questionsFor(state.year), q = qs[i];
    $('wc-progress-label').textContent = 'Question ' + (i + 1) + ' of 8';
    $('wc-progress').setAttribute('aria-valuenow', String(i + 1));
    $('wc-progress-bar').style.width = ((i + 1) / 8 * 100) + '%';
    $('wc-q-prompt').textContent = i === 0 ? 'Read your child’s writing once, all the way through. Then:' : 'Year ' + state.year + ' writing';
    $('wc-q-title').textContent = (i + 1) + '. ' + q.title;
    $('wc-q-text').textContent = q.text;
    $('wc-q-look').innerHTML = '<b>What to look for in Year ' + state.year + ':</b> ';
    $('wc-q-look').appendChild(document.createTextNode(q.look));
    $('wc-q-hint').hidden = (i !== 0);
    Array.prototype.forEach.call(document.querySelectorAll('.wc-answer'), function (b) {
      var on = state.answers[i] !== undefined && Number(b.dataset.score) === state.answers[i];
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    state.advancing = false;
  }

  Array.prototype.forEach.call(document.querySelectorAll('.wc-answer'), function (b) {
    b.addEventListener('click', function () {
      if (state.advancing) { return; }
      state.advancing = true;
      var i = state.q;
      state.answers[i] = Number(b.dataset.score);
      Array.prototype.forEach.call(document.querySelectorAll('.wc-answer'), function (x) {
        var on = (x === b); x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      setTimeout(function () {
        if (i < 7) { showScreen('question', i + 1); }
        else { state.result = compute(state.year, state.answers); showScreen('result'); }
      }, reduceMotion ? 60 : 260);
    });
  });

  $('wc-q-back').addEventListener('click', function () {
    stepBack(function () { if (state.q === 0) { showScreen('year'); } else { showScreen('question', state.q - 1); } });
  });
  $('wc-result-back').addEventListener('click', function () {
    stepBack(function () { showScreen('question', 7); });
  });

  /* ------------------------------------------------------------------ */
  /* TUITION QUESTION, OPTIONAL CONTACT FORM AND BREVO SUBMISSION         */
  /* ------------------------------------------------------------------ */
  var form = $('wc-form'), errBox = $('wc-error'), submitBtn = $('wc-submit');

  function showError(msg) { errBox.textContent = msg; errBox.hidden = false; }
  function clearError() { errBox.hidden = true; errBox.textContent = ''; }
  function focusEl(el) { if (!el) { return; } try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
  function scrollInto(el) {
    if (!el) { return; }
    var top = el.getBoundingClientRect().top + window.pageYOffset - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'instant' : 'smooth' });
  }

  function resetInterest() {
    $('wc-yes-panel').hidden = true;
    $('wc-no-panel').hidden = true;
    $('wc-interest-yes').setAttribute('aria-expanded', 'false');
    $('wc-interest-no').setAttribute('aria-expanded', 'false');
    $('wc-form-wrap').hidden = true;
    $('wc-optional-toggle').setAttribute('aria-expanded', 'false');
    $('wc-form-thanks').hidden = true;
    form.hidden = false;
    form.reset();
    clearError();
  }

  $('wc-interest-yes').addEventListener('click', function () {
    $('wc-no-panel').hidden = true;
    $('wc-interest-no').setAttribute('aria-expanded', 'false');
    $('wc-yes-panel').hidden = false;
    this.setAttribute('aria-expanded', 'true');
    scrollInto($('wc-yes-panel'));
    focusEl($('wc-yes-panel').querySelector('h2'));
  });

  $('wc-interest-no').addEventListener('click', function () {
    $('wc-yes-panel').hidden = true;
    $('wc-interest-yes').setAttribute('aria-expanded', 'false');
    $('wc-no-panel').hidden = false;
    this.setAttribute('aria-expanded', 'true');
    scrollInto($('wc-no-panel'));
    focusEl($('wc-no-panel').querySelector('strong'));
  });

  $('wc-optional-toggle').addEventListener('click', function () {
    var wrap = $('wc-form-wrap');
    wrap.hidden = !wrap.hidden;
    this.setAttribute('aria-expanded', wrap.hidden ? 'false' : 'true');
    if (!wrap.hidden) { focusEl($('FIRSTNAME')); }
  });

  function fillHidden() {
    var r = state.result;
    $('YEAR_GROUP').value = 'Year ' + state.year;
    $('WC_SCORE').value = String(r.total);
    $('WC_BAND').value = BANDS[r.band].label;
    $('WC_FOCUS1').value = r.focus[0].area.label;
    $('WC_FOCUS2').value = r.focus[1].area.label;
    $('SOURCE').value = 'writing-check';
    $('TUITION_INTEREST').value = 'yes';
  }

  function showThanks(draftMode) {
    state.submitted = true;
    form.hidden = true;
    $('wc-optional-toggle').hidden = true;
    $('wc-form-thanks').hidden = false;
    if (draftMode) {
      /* DRAFT / local preview only: say plainly that nothing was sent. */
      $('wc-form-thanks-title').textContent = 'Draft preview: nothing was sent.';
      $('wc-form-thanks-doi').textContent = 'The contact form is not connected to Brevo yet. Once it is, a thank-you will appear here.';
    }
    scrollInto($('wc-form-thanks'));
    focusEl($('wc-form-thanks-title'));
  }

  ['FIRSTNAME', 'EMAIL', 'OPT_IN'].forEach(function (id) {
    $(id).addEventListener('input', clearError);
    $(id).addEventListener('change', clearError);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearError();
    var name = $('FIRSTNAME').value.trim(), email = $('EMAIL').value.trim();
    if (!name) { showError('Please add your first name.'); $('FIRSTNAME').focus(); return; }
    if (!email || !$('EMAIL').checkValidity()) { showError('Please check your email address.'); $('EMAIL').focus(); return; }
    if (!$('OPT_IN').checked) { showError('Please tick the box so I know you are happy for me to contact you.'); $('OPT_IN').focus(); return; }
    if (!state.result) { showScreen('year'); return; }
    fillHidden();

    var action = WC_CONFIG.formAction;
    if (!action) {
      if (WC_CONFIG.liveHosts.indexOf(location.hostname) > -1) {
        showError('Sorry, this form is not quite ready yet, so I have not sent anything. You can book a free reading assessment above, or email hello@luminastudio.uk.');
        return;
      }
      if (window.console) { console.info('[writing-check] DRAFT MODE: no Brevo form set, nothing sent. Fields would be:', {
        FIRSTNAME: name, EMAIL: email, YEAR_GROUP: $('YEAR_GROUP').value, WC_SCORE: $('WC_SCORE').value, WC_BAND: $('WC_BAND').value,
        WC_FOCUS1: $('WC_FOCUS1').value, WC_FOCUS2: $('WC_FOCUS2').value, SOURCE: $('SOURCE').value, TUITION_INTEREST: $('TUITION_INTEREST').value }); }
      showThanks(true); return;
    }

    submitBtn.disabled = true; submitBtn.textContent = 'Sending…';
    var url = action + (action.indexOf('?') > -1 ? '&' : '?') + 'isAjax=1';
    fetch(url, { method: 'POST', body: new FormData(form) })
      .then(function (res) {
        return res.text().then(function (txt) {
          var json = null; try { json = JSON.parse(txt); } catch (err) { json = null; }
          var failed = !res.ok || (json && (json.success === false || json.errors));
          if (failed) {
            var msg = json && typeof json.message === 'string' && json.message ? json.message : '';
            throw new Error(msg || 'send-failed');
          }
        });
      })
      .then(function () { showThanks(false); })
      .catch(function (err) {
        var detail = err && err.message && err.message !== 'send-failed' && err.message !== 'Failed to fetch' ? ' (' + err.message + ')' : '';
        showError('Sorry, that did not go through. Please check your email address and try again' + detail + '. If it keeps happening, email hello@luminastudio.uk.');
      })
      .then(function () { submitBtn.disabled = false; submitBtn.textContent = 'Yes, please get in touch'; });
  });

  /* ------------------------------------------------------------------ */
  /* RESULT                                                              */
  /* ------------------------------------------------------------------ */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function renderResult() {
    var r = state.result, band = BANDS[r.band];
    $('wc-band').textContent = band.label;
    $('wc-score').textContent = 'Year ' + state.year + ' · ' + r.total + ' out of 16';
    $('wc-band-text').innerHTML = band.html;
    var html = '';
    r.focus.forEach(function (f, i) {
      var a = f.area;
      var tag = f.stretch ? 'Stretch idea' : (r.band === 'strong' ? 'To stretch' : 'Focus ' + (i + 1));
      var lb = a.labels || ['Before', 'After'];
      html += '<article class="wc-focus-card">' +
        '<span class="wc-tag">' + esc(tag) + '</span>' +
        '<h3>' + esc(a.label) + '</h3>' +
        '<p class="wc-act-label">Five-minute upgrade: ' + esc(a.title) + '</p>' +
        '<p>' + esc(a.activity) + '</p>' +
        '<div class="wc-ba"><div class="b"><small>' + esc(lb[0]) + '</small>' + esc(a.before) + '</div>' +
        '<div class="a"><small>' + esc(lb[1]) + '</small>' + esc(a.after) + '</div></div>' +
        '</article>';
    });
    $('wc-focus').innerHTML = html;
  }

  $('wc-restart').addEventListener('click', function () {
    state.year = null; state.answers = []; state.result = null; state.submitted = false;
    resetInterest();
    $('wc-optional-toggle').hidden = false;
    showScreen('intro');
  });

  /* ------------------------------------------------------------------ */
  /* BROWSER BACK BUTTON (important on phones)                           */
  /* ------------------------------------------------------------------ */
  try { history.replaceState({ wc: 1, screen: 'intro', q: 0 }, ''); } catch (e) { /* ignore */ }
  window.addEventListener('popstate', function (ev) {
    var s = ev.state;
    if (!s || !s.wc) { showScreen('intro', 0, { noHistory: true }); return; }
    if (s.screen === 'question' && !state.year) { showScreen('year', 0, { noHistory: true }); return; }
    if (s.screen === 'result' && !state.result) { showScreen('intro', 0, { noHistory: true }); return; }
    showScreen(s.screen, s.q, { noHistory: true });
  });

  /* Initial state */
  elTime.textContent = fmt(TOTAL_MS);
  showScreen('intro', 0, { noHistory: true, noScroll: true, noFocus: true });
})();
