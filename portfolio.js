(() => {
  // Preserve links to old anchors without leaving visitors at the top.
  function restoreWorkLink() {
    if (!['#projects', '#research', '#work'].includes(location.hash)) return;
    const target = document.querySelector('#past-work') || document.querySelector('#current-work');
    if (!target) return;
    history.replaceState(null, '', `${location.pathname}${location.search}#${target.id}`);
    target.scrollIntoView({ behavior:'instant' });
  }
  addEventListener('hashchange', restoreWorkLink);
  restoreWorkLink();

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const videos = [...document.querySelectorAll('video.auto-film')];

  videos.forEach(video => {
    let requested = !reduced.matches && !navigator.connection?.saveData;
    let visible = false, loaded = false;
    video.controls = false;
    const bubble = video.closest('.work-bubble');
    const isPreview = video.classList.contains('bubble-video-preview');
    const isExpandedVideo = video.classList.contains('bubble-video-full');

    function shouldPlay() {
      if (!requested || !visible || document.hidden) return false;
      if (isPreview && bubble?.open) return false;
      if (isExpandedVideo && bubble && !bubble.open) return false;
      return true;
    }
    function loadFilm() {
      if (loaded) return;
      loaded = true;
      video.querySelectorAll('source').forEach(source => {
        if (source.dataset.src) source.src = source.dataset.src;
      });
      video.load();
    }
    async function sync() {
      if (shouldPlay()) {
        loadFilm();
        try { await video.play(); } catch { /* Retain poster if autoplay is unavailable. */ }
      } else {
        video.pause();
      }
    }
    video.addEventListener('error', () => { loaded = false; requested = false; });
    reduced.addEventListener('change', () => { requested = !reduced.matches; sync(); });
    document.addEventListener('visibilitychange', sync);
    if (bubble) {
      bubble.addEventListener('toggle', sync);
      bubble.addEventListener('bubblemorph', () => setTimeout(sync, 30));
    }
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      sync();
    }, { threshold: 0.12 }).observe(video);
    sync();
  });
})();
