(function (scope) {
  'use strict';
  const menu = [
    ['rice','Onigiri'], ['salmon','Salmon'], ['egg','Tamagoyaki'], ['peas','Edamame'],
    ['shrimp','Tempura'], ['radish','Radish'], ['broccoli','Broccoli'], ['dumpling','Gyoza']
  ];
  const customers = ['Mochi','Haru','Yuki','Maple','Pip','Skipper'];
  const limit = 90;
  const size = 8;
  function orders(seed) {
    let n = 17041;
    for (const c of String(seed)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    const pick = length => {
      n = (Math.imul(n,1664525) + 1013904223) >>> 0;
      return Math.floor(n / 4294967296 * length);
    };
    const ticket = [], line = [0,1,2,3,4,5];
    for (let i = 0; i < size; i++) {
      const pool = menu.map((item,id) => id);
      const food = Array.from({length:i < 3 ? 4 : 6}, () => pool.splice(pick(pool.length),1)[0]);
      if (i === 0 && seed === 'welcome') food.splice(0,4,0,1,2,3);
      if (i >= 5) {
        const k = pick(3);
        food[3 + pick(3)] = food[k];
      }
      if (!line.length) line.push(0,1,2,3,4,5);
      let guest = line.splice(i === 0 ? 0 : pick(line.length),1)[0];
      if (i && guest === ticket[i-1].guest) {
        line.push(guest);
        guest = line.shift();
      }
      ticket.push({guest, food});
    }
    return ticket;
  }
  const blank = length => Array(length).fill(null);
  function create(seed, rush = false) {
    return {seed,rush,results:[],box:blank(4),slot:0,history:[],corrected:false,phase:'pack',remaining:limit,started:false};
  }
  const current = state => orders(state.seed)[Math.min(state.results.length - Number(state.phase === 'served' || state.expiredAfterServe === true),size-1)];
  function select(state, slot) {
    if (state.phase === 'pack' && Number.isInteger(slot) && slot >= 0 && slot < state.box.length) state.slot = slot;
  }
  function pack(state, id) {
    if (state.phase !== 'pack' || !Number.isInteger(id) || !menu[id]) return;
    const {slot,box} = state;
    if (box[slot] === id) return;
    state.started = true;
    state.history.push({slot, value:box[slot]});
    if (box[slot] !== null) state.corrected = true;
    box[slot] = id;
    const empty = box.indexOf(null);
    if (empty !== -1) state.slot = empty;
  }
  function undo(state) {
    if (state.phase !== 'pack' || !state.history.length) return;
    const {slot,value} = state.history.pop();
    state.corrected = true;
    state.box[slot] = value;
    state.slot = slot;
  }
  function serve(state) {
    if (state.phase !== 'pack' || state.box.includes(null)) return;
    const ticket = current(state);
    const wrong = ticket.food.findIndex((id,i) => state.box[i] !== id);
    if (wrong !== -1) {
      state.corrected = true;
      state.slot = wrong;
      return false;
    }
    state.results.push({guest:ticket.guest,tip:!state.corrected});
    state.phase = state.results.length === size ? 'complete' : 'served';
    return true;
  }
  function next(state) {
    if (state.phase !== 'served') return;
    state.phase = 'pack';
    state.box = blank(current(state).food.length);
    state.slot = 0;
    state.history = [];
    state.corrected = false;
  }
  function tick(state, elapsed) {
    if (!state.rush || !state.started || !['pack','served'].includes(state.phase) ||
        !Number.isFinite(elapsed) || elapsed <= 0) return;
    state.remaining = Math.max(0,state.remaining-elapsed);
    if (!state.remaining) {
      state.expiredAfterServe = state.phase === 'served';
      state.phase = 'timeout';
    }
  }
  function score(state) {
    return state.results.reduce((total,r) => total + 100 + (r.tip ? 25 : 0), 0);
  }
  const api = {menu,customers,orders,create,current,select,pack,undo,serve,next,tick,score,limit,size};
  scope.Bento = api;
  if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
