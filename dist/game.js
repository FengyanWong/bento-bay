(() => {
  'use strict';
  const B = Bento;
  const el = id => document.getElementById(id);
  const dialog = document.querySelector('dialog');
  const day = () => new Date().toISOString().slice(0,10);
  const foods = B.menu.map(([key]) => BentoFood.icon(key));
  const label = id => B.menu[id][1];
  const storageKey = 'bento-bay-v1';
  const data = {best:0, daily:0, date:'', sound:false, lunch:null};
  try {
    const value = JSON.parse(localStorage.getItem(storageKey));
    if (value) {
      for (const name of ['best','daily','date','sound']) {
        if (typeof value[name] === typeof data[name]) data[name] = value[name];
      }
      const lunch = value.lunch;
      const isFood = id => id === null || (Number.isInteger(id) && !!B.menu[id]);
      if (lunch && !lunch.rush && ['served','pack'].includes(lunch.phase) &&
          typeof lunch.seed === 'string' && Array.isArray(lunch.results) &&
          lunch.results.length < B.size && lunch.results.every(r => typeof r?.tip === 'boolean') &&
          Array.isArray(lunch.box) && lunch.box.length === B.current(lunch).food.length &&
          lunch.box.every(isFood) && Number.isInteger(lunch.slot) && lunch.slot >= 0 &&
          lunch.slot < lunch.box.length && Array.isArray(lunch.history) &&
          lunch.history.every(h => isFood(h?.value) && Number.isInteger(h.slot) &&
            h.slot >= 0 && h.slot < lunch.box.length)) data.lunch = lunch;
    }
  } catch { /* A blocked or old save must not prevent play. */ }

  let state = data.lunch || B.create('welcome');
  let lastTick = performance.now();
  const ended = () => state.phase === 'timeout' || state.phase === 'complete';
  const best = () => state.rush ? (state.seed === data.date ? data.daily : 0) : data.best;
  function persist() {
    const score = B.score(state);
    if (state.rush) {
      data.daily = Math.max(best(),score);
      data.date = state.seed;
    } else {
      data.best = Math.max(score,data.best);
      data.lunch = ended() ? null : state;
    }
    try { localStorage.setItem(storageKey,JSON.stringify(data)); } catch { /* Optional storage */ }
  }

  let audio;
  function play(...notes) {
    if (!data.sound || !window.AudioContext) return;
    try {
      audio ||= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      notes.forEach((note,i) => {
        const wave = audio.createOscillator(), gain = audio.createGain();
        const t = audio.currentTime+i*.09;
        wave.frequency.value = note;
        wave.type = 'sine';
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(.09,t+.016);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.22);
        wave.connect(gain).connect(audio.destination);
        wave.start(t);
        wave.stop(t+.24);
      });
    } catch { /* Play silently if audio is unavailable. */ }
  }
  function soundIcon() {
    el('sound').setAttribute('aria-pressed',data.sound);
    const lines = data.sound ? 'M15 9q3 3 0 6M18 5q6 7 0 14' : 'M15 9l6 6m0-6-6 6';
    el('sound').innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3Z'+lines+'"/></svg>';
  }
  el('sound').onclick = () => {
    data.sound = !data.sound;
    soundIcon();
    play(660,880);
    persist();
  };

  function tell(message, warning=false) {
    el('message').textContent = message;
    el('message').classList.toggle('warning',warning);
  }
  function showTime() {
    const seconds = Math.ceil(state.remaining);
    const text = state.rush ? 'Ferry rush · '+seconds+'s' : 'Harbour lunch';
    if (el('mode').textContent !== text) el('mode').textContent = text;
    el('mode').classList.toggle('urgent',state.rush && seconds <= 15);
  }
  function updateClock() {
    const now = performance.now();
    if (state.rush && !document.hidden && !dialog.open && !ended()) {
      B.tick(state,(now-lastTick)/1000);
      showTime();
      if (ended()) finish();
    }
    lastTick = now;
  }
  setInterval(updateClock,120);

  B.menu.forEach(([key,name],id) => {
    const button = document.createElement('button');
    button.innerHTML = '<kbd aria-hidden="true">'+(id+1)+'</kbd>'+foods[id]+name;
    button.setAttribute('aria-label',name);
    button.setAttribute('aria-keyshortcuts',id+1);
    button.onclick = () => fill(id);
    el('menu').append(button);
  });
  function drawBox() {
    const packing = state.phase === 'pack';
    const ready = !state.box.includes(null);
    const box = el('box');
    if (box.children.length !== state.box.length) {
      box.replaceChildren();
      box.style.setProperty('--cols',state.box.length/2);
      state.box.forEach((_,slot) => {
        const button = document.createElement('button');
        button.onclick = () => {
          B.select(state,slot);
          drawBox();
          tell('Pick an ingredient for space '+(slot+1)+'.');
        };
        box.append(button);
      });
    }
    Array.from(box.children).forEach((button,i) => {
      const food = state.box[i];
      const selected = packing && i === state.slot;
      if (button.dataset.item !== String(food)) {
        button.innerHTML = food === null ? String(i+1) : foods[food];
        button.dataset.item = food;
      }
      const text = 'Space '+(i+1)+', '+(food === null ? 'empty' : label(food));
      button.setAttribute('aria-label',text);
      button.setAttribute('aria-pressed',selected);
      button.disabled = !packing;
    });
    el('undo').disabled = !packing || !state.history.length;
    el('serve').disabled = ended() || (packing && !ready);
    el('serve').classList.toggle('next',!packing);
    el('serve').textContent = state.phase === 'served' ? 'Next order' : 'Serve lunch';
    for (const button of el('menu').children) button.disabled = !packing;
  }
  function draw() {
    showTime();
    const ticket = B.current(state);
    const packed = state.phase === 'served' || state.phase === 'complete' || state.expiredAfterServe;
    el('guest').innerHTML = BentoGuests.portrait(ticket.guest,packed);
    el('request').textContent = B.customers[ticket.guest]+(packed ? ' says thanks!' : '’s order');
    el('order').style.setProperty('--cols',ticket.food.length/2);
    el('order').innerHTML = ticket.food.map((id,i) => '<span role="img" aria-label="Space '+(i+1)+', '+label(id)+'" title="'+label(id)+'">'+foods[id]+'</span>').join('');
    el('count').textContent = (state.results.length+(packed ? 0 : 1))+' / '+B.size;
    el('coins').textContent = B.score(state);
    el('best').textContent = (state.rush ? 'Daily best ' : 'Best ')+best();
    el('pause').hidden = !state.rush;
    el('ack').hidden = !packed;
    if (ended()) {
      tell(state.phase === 'timeout' ? 'The ferry has sailed.' : 'All eight lunches served!');
    } else if (packed) {
      const gain = state.results.at(-1).tip ? '+125' : '+100';
      el('ack').textContent = gain+' coins';
      tell('Lunch served! '+gain+' coins. Ready for the next order?');
    } else if (state.rush && !state.started) {
      tell('Your 90 seconds start when you pick an ingredient.');
    } else {
      tell('Match the order, left to right, one row at a time.');
    }
    drawBox();
  }
  function fill(id) {
    updateClock();
    if (state.phase !== 'pack' || dialog.open) return;
    const oldSlot = state.slot;
    B.pack(state,id);
    play([392,440,494,523,587,659,740,784][id]);
    drawBox();
    persist();
    const next = state.box.includes(null) ? 'Next space '+(state.slot+1)+'.' : 'Ready to serve.';
    tell(label(id)+' in space '+(oldSlot+1)+'. '+next);
  }
  function undo() {
    updateClock();
    if (state.phase !== 'pack' || !state.history.length) return;
    B.undo(state);
    play(294);
    drawBox();
    persist();
    tell('Undone. Pick an ingredient for space '+(state.slot+1)+'.');
  }
  function serve() {
    updateClock();
    if (ended() || dialog.open) return;
    if (state.phase === 'served') {
      B.next(state);
    } else if (state.box.includes(null)) {
      tell('Fill every space before serving.',true);
      return;
    } else if (!B.serve(state)) {
      play(294,220);
      drawBox();
      tell('Check space '+(state.slot+1)+'. Pick '+label(B.current(state).food[state.slot])+' to replace it.',true);
      persist();
      return;
    } else {
      play(523,659,784);
    }
    if (ended()) return finish();
    persist();
    draw();
  }
  el('undo').onclick = undo;
  el('serve').onclick = serve;

  function panel(title, body, buttons) {
    const area = el('panel');
    area.innerHTML = '<h2 id="dialogTitle">'+title+'</h2>'+body;
    for (const [text,detail,action] of buttons) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = detail ? 'choice' : 'primary';
      button.textContent = text;
      if (detail) {
        const note = document.createElement('small');
        note.textContent = detail;
        button.append(note);
      }
      button.onclick = action;
      area.append(button);
    }
    if (!dialog.open) dialog.showModal();
    area.querySelector('button').focus({preventScroll:true});
  }
  function resume() {
    lastTick = performance.now();
    dialog.close();
  }
  function start(rush) {
    state = rush ? B.create(day(),true) : B.create('lunch-'+Date.now());
    persist();
    draw();
    resume();
  }
  function shifts() {
    const options = [];
    if (state.rush && data.lunch) options.push(['Resume harbour lunch','Return to your saved order.',() => {
      state = data.lunch;
      draw();
      resume();
    }]);
    options.push(['New harbour lunch','Eight orders at your own pace. Replaces your saved lunch.',() => start(false)]);
    options.push(['Ferry rush','Pack eight lunches in 90 seconds. Daily orders change at midnight UTC.',() => start(true)]);
    options.push([ended() ? 'Back to score' : 'Keep playing',null,ended() ? finish : resume]);
    panel('Choose a shift',state.rush && !ended() ? '<p>Starting another shift ends this rush.</p>' : '',options);
  }
  function finish() {
    persist();
    draw();
    const tips = state.results.filter(result => result.tip).length;
    const title = state.phase === 'timeout' ? 'The ferry sailed!' : 'Lunch is served!';
    const result = '<div class="result"><img src="mark.svg" alt=""><b>'+B.score(state)+' coins</b><p>'+
      state.results.length+' of 8 served · '+tips+' perfect</p><p>'+
      (state.rush ? 'Daily best ' : 'Best shift ')+best()+' coins</p></div>';
    panel(title,result,[['Choose a shift','Try another mode',shifts],[state.rush ? 'Retry ferry rush' : 'Another lunch',null,() => start(state.rush)]]);
  }
  function pause() {
    if (ended() || dialog.open) return;
    panel('Shift paused','<p>Your ferry will wait.</p>',[['Resume',null,resume]]);
  }
  el('pause').onclick = pause;
  el('shifts').onclick = shifts;
  el('help').onclick = () => panel('How to play',
    '<p>Pack the lunchbox to match the picture. Tap ingredients or press <b>1–8</b> to fill the highlighted space. Work across each row.</p>'+
    '<p>Tap any space to replace its food, or undo with <b>Z</b>. Press <b>Enter</b> to serve, then again for the next guest.</p>'+
    '<p>Each order earns <b>100 coins</b>. Get it right without a replacement, undo or failed serve for a <b>25-coin tip</b>.</p>'+
    '<p>Try Ferry rush under Shifts. Press <b>P</b> to pause the 90-second clock.</p>',[['Got it',null,resume]]);
  dialog.oncancel = event => {
    event.preventDefault();
    if (ended()) finish();
    else resume();
  };
  document.addEventListener('visibilitychange',() => {
    lastTick = performance.now();
    if (document.hidden && state.rush && state.started) pause();
  });
  document.addEventListener('keydown',event => {
    if (dialog.open || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    const key = event.key.toLowerCase();
    if (/^[1-8]$/.test(key)) {
      if (document.activeElement.closest('button,a')) document.activeElement.blur();
      fill(Number(key)-1);
    } else if (key === 'z') undo();
    else if (key === 'p' && state.rush) pause();
    else if (key === 'enter' && !event.target.closest('button,a')) serve();
    else return;
    event.preventDefault();
  });
  soundIcon();
  draw();
})();
