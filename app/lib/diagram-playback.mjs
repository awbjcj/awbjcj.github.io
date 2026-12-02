/** One bounded example, shared by the React view and the standalone atlas. */
export function mountDiagramPlayback(figure) {
  const play = figure.querySelector('[data-diagram-play]');
  const replay = figure.querySelector('[data-diagram-replay]');
  const status = figure.querySelector('[data-diagram-status]');
  const token = figure.querySelector('[data-diagram-token]');
  if (!play || !replay || !status || !token || typeof token.animate !== 'function') return () => {};
  const copy = JSON.parse(figure.getAttribute('data-playback-copy'));
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const route = [...figure.querySelectorAll('[data-playback-order]')].sort((a, b) => Number(a.dataset.playbackOrder) - Number(b.dataset.playbackOrder));
  let animation;
  let highlights = [];
  let state = 'ready';

  function show(next, announce = true) {
    state = next;
    figure.dataset.playbackState = next;
    play.disabled = media.matches;
    replay.disabled = media.matches || next === 'ready';
    play.textContent = next === 'running' ? copy.pause : next === 'paused' ? copy.resume : copy.play;
    status.setAttribute('aria-live', announce ? 'polite' : 'off');
    const message = media.matches ? copy.reduced : copy[next];
    if (status.textContent !== message) status.textContent = message;
    token.style.opacity = next === 'running' || next === 'paused' ? '1' : '0';
  }

  function start() {
    if (media.matches) return;
    clearAnimations();
    const frames = [];
    const duration = route.length * 1200;
    // Short invisible gaps distinguish separate messages and node processing.
    route.forEach((path, index) => {
      const idle = { stroke: 'var(--flow-line)', strokeWidth: 1.2 };
      const active = { stroke: 'var(--accent-ink)', strokeWidth: 3 };
      highlights.push(path.animate([
        { ...idle, offset: 0 },
        { ...idle, offset: index / route.length },
        { ...active, offset: (index + .12) / route.length },
        { ...active, offset: (index + .8) / route.length },
        { ...idle, offset: (index + 1) / route.length },
        { ...idle, offset: 1 },
      ], { duration }));
      const length = path.getTotalLength();
      for (let sample = 0; sample <= 32; sample++) {
        const progress = sample / 32;
        const point = path.getPointAtLength(length * progress);
        frames.push({ transform: `translate(${point.x}px, ${point.y}px)`, opacity: sample === 0 || sample === 32 ? 0 : 1, offset: (index + progress * .88) / route.length });
      }
    });
    frames.push({ ...frames[frames.length - 1], offset: 1, opacity: 0 });
    animation = token.animate(frames, { duration, iterations: 1, easing: 'linear' });
    animation.onfinish = () => { clearAnimations(); show('done'); };
    show('running');
  }
  function clearAnimations() {
    if (animation) animation.onfinish = null;
    animation?.cancel();
    highlights.forEach(effect => effect.cancel());
    highlights = [];
  }
  function pause() {
    animation.pause();
    highlights.forEach(effect => effect.pause());
    show('paused');
  }
  function toggle() {
    if (media.matches) return;
    if (state === 'running') pause();
    else if (state === 'paused') { animation.play(); highlights.forEach(effect => effect.play()); show('running'); }
    else start();
  }
  function preferencesChanged() { const active = state === 'running' || state === 'paused'; clearAnimations(); show('ready', active); }
  function visibilityChanged() {
    if (document.hidden && state === 'running') pause();
  }
  play.addEventListener('click', toggle);
  replay.addEventListener('click', start);
  media.addEventListener('change', preferencesChanged);
  document.addEventListener('visibilitychange', visibilityChanged);
  figure.dataset.playbackEnhanced = 'true';
  show('ready', false);
  return () => {
    clearAnimations();
    delete figure.dataset.playbackEnhanced;
    play.removeEventListener('click', toggle);
    replay.removeEventListener('click', start);
    media.removeEventListener('change', preferencesChanged);
    document.removeEventListener('visibilitychange', visibilityChanged);
  };
}
