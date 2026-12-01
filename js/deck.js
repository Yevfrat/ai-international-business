// Slide navigation, chart tooltips and small controls. Works even if 3D cannot load.
(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const state = { index: 0, step: 0, votes: [0, 0, 0] };
  const listeners = [];
  const stepsOf = s => Number(s.dataset.steps || 0);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Chapter bar
  const PARTS = { intro: 'Intro', tool: 'Tool', opportunity: 'Opportunity', fear: 'Fear', reality: 'Reality', limits: 'Limits', future: 'Future', end: 'Sources' };
  const bar = document.getElementById('parts');
  for (const [key, name] of Object.entries(PARTS)) {
    const b = document.createElement('button');
    b.textContent = name;
    b.dataset.go = key;
    b.onclick = () => go(slides.findIndex(s => s.dataset.part === key));
    bar.append(b);
  }

  // Numbers that count up when their slide opens
  function countUp(slide) {
    slide.querySelectorAll('[data-count]').forEach(el => {
      const end = Number(el.dataset.count), start = performance.now();
      if (calm) return void (el.textContent = end);
      (function tick(now) {
        const k = Math.min(1, Math.max(0, (now - start) / 1200));
        el.textContent = Math.round(end * (1 - (1 - k) ** 3));
        if (k < 1 && slide.classList.contains('active')) requestAnimationFrame(tick);
        else el.textContent = end;
      })(start);
    });
  }

  let shown = null;
  function render() {
    const s = slides[state.index];
    slides.forEach(el => el.classList.toggle('active', el === s));
    s.dataset.at = state.step;
    s.querySelectorAll('[data-step]').forEach(el => el.classList.toggle('shown', Number(el.dataset.step) <= state.step));
    document.body.dataset.part = s.dataset.part;
    document.body.classList.toggle('wide-slide', s.classList.contains('wide'));
    bar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.go === s.dataset.part));
    document.getElementById('count').textContent = `${state.index + 1} / ${slides.length}`;
    document.querySelector('#progress i').style.width = `${(state.index / (slides.length - 1)) * 100}%`;
    const v = state.votes;
    document.getElementById('final-poll').textContent = v[0] + v[1] + v[2]
      ? `At the start: Yes ${v[0]} · No ${v[1]} · Not sure ${v[2]}`
      : 'At the start, we asked: will AI take your job?';
    history.replaceState(null, '', '#' + (state.index + 1));
    if (s !== shown) { shown = s; countUp(s); }
    document.getElementById('tooltip').hidden = true;
    listeners.forEach(fn => fn(state, s));
  }
  function go(index, step = 0) {
    state.index = Math.max(0, Math.min(slides.length - 1, index));
    state.step = step;
    slides[state.index].scrollTop = 0;
    render();
  }
  // On a crowded or small screen, bring newly revealed content into view.
  function revealStep() {
    const s = slides[state.index];
    const added = [...s.querySelectorAll(`[data-step="${state.step}"]`)].pop();
    if (added && s.scrollHeight > s.clientHeight + 4) added.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function next() {
    if (state.step < stepsOf(slides[state.index])) { state.step++; render(); revealStep(); }
    else if (state.index < slides.length - 1) go(state.index + 1);
  }
  function prev() {
    if (state.step > 0) { state.step--; render(); }
    else if (state.index > 0) go(state.index - 1, stepsOf(slides[state.index - 1]));
  }
  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }

  document.getElementById('next').onclick = next;
  document.getElementById('prev').onclick = prev;
  document.getElementById('full').onclick = fullscreen;
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const is = sel => e.target.matches?.(sel);
    const onSlider = is('input');
    // A button or link reached with Tab keeps its normal Enter/Space behaviour.
    if ([' ', 'Enter'].includes(e.key) && is('a, button')) return;
    if (['PageDown', ' ', 'Enter'].includes(e.key) || e.key === 'ArrowRight' && !onSlider) { e.preventDefault(); next(); }
    else if (e.key === 'PageUp' || e.key === 'Backspace' || e.key === 'ArrowLeft' && !onSlider) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(slides.length - 1);
    else if (e.key.toLowerCase() === 'f') fullscreen();
  });
  // Keep Space and clicker keys moving the slides after a mouse click.
  addEventListener('click', e => { if (e.detail) e.target.closest('button')?.blur(); });
  addEventListener('pointerup', e => { if (e.target.matches('input')) e.target.blur(); });
  addEventListener('hashchange', () => {
    const wanted = (parseInt(location.hash.slice(1), 10) || 1) - 1;
    if (wanted !== state.index) go(wanted);
  });

  // Chart tooltips
  const tip = document.getElementById('tooltip');
  addEventListener('pointermove', e => {
    const mark = e.target.closest?.('[data-tip]');
    tip.hidden = !mark;
    if (!mark) return;
    tip.textContent = mark.dataset.tip;
    tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px';
    tip.style.top = Math.max(8, e.clientY - tip.offsetHeight - 10) + 'px';
  });

  // Poll buttons
  const voteButtons = [...document.querySelectorAll('[data-vote]')];
  const showVotes = () => voteButtons.forEach(b => b.querySelector('b').textContent = state.votes[b.dataset.vote]);
  voteButtons.forEach(b => b.addEventListener('click', () => { state.votes[b.dataset.vote]++; showVotes(); }));
  document.querySelector('[data-act=reset]').addEventListener('click', () => { state.votes.fill(0); showVotes(); });

  // Tabs with info cards
  document.querySelectorAll('.tabs').forEach(tabs => tabs.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    tabs.closest('.slide').querySelectorAll('[data-info]').forEach(c => c.hidden = c.dataset.info !== b.dataset.key);
  }));

  window.Deck = { state, slides, go, next, prev, onChange(fn) { listeners.push(fn); fn(state, slides[state.index]); } };
  go((parseInt(location.hash.slice(1), 10) || 1) - 1);
})();
