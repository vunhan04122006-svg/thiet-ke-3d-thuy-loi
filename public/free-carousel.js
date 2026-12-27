(() => {
  const section = document.querySelector('.free-files-showcase');
  const track = section?.querySelector('#free-products');
  const previous = section?.querySelector('[data-free-slide="prev"]');
  const next = section?.querySelector('[data-free-slide="next"]');
  if (!track || !previous || !next) return;

  const step = () => {
    const card = track.querySelector('.product-card');
    if (!card) return Math.max(220, track.clientWidth * .8);
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return card.getBoundingClientRect().width + gap;
  };
  const update = () => {
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  };

  previous.addEventListener('click', () => track.scrollBy({left: -step(), behavior: 'smooth'}));
  next.addEventListener('click', () => track.scrollBy({left: step(), behavior: 'smooth'}));
  track.addEventListener('scroll', update, {passive: true});
  new ResizeObserver(update).observe(track);
  new MutationObserver(update).observe(track, {childList: true});
  update();
})();
