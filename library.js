// Enhance the static list in place so links, citations and native disclosures also work offline.
(() => {
  const section = document.getElementById('publications');
  if (!section) return;
  const tools = section.querySelector('.pub-tools');
  const list = section.querySelector('.publication-list');
  const status = section.querySelector('.results-count');
  const search = tools.querySelector('.pub-search');
  const filter = tools.querySelector('.pub-filter');
  const buttons = tools.querySelectorAll('[data-mode]');
  const all = [...list.querySelectorAll('.publication')];
  const featured = all.filter(row => row.hasAttribute('data-featured'))
    .sort((a, b) => a.dataset.featured - b.dataset.featured);
  const normalize = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();
  const index = new Map(all.map(row => [row, normalize([
    row.querySelector('h3').textContent, row.querySelector('.pub-byline').textContent,
    row.querySelector('.pub-year').textContent, row.querySelector('.pub-journal').textContent,
    row.querySelector('.pub-topics').textContent, row.dataset.index
  ].join(' '))]));
  let mode;

  function show(next) {
    if (mode !== next) {
      mode = next;
      // Move the featured papers into curated reading order. Restore journal order in All.
      if (mode === 'featured') list.prepend(...featured);
      else list.append(...all);
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    }
    const terms = normalize(search.value).split(/\s+/).filter(Boolean);
    const topic = filter.value;
    let count = 0;
    for (const row of all) {
      const matchesTopic = topic === 'all' || (topic === 'reviews'
        ? row.hasAttribute('data-review') : row.dataset.topics.split(' ').includes(topic));
      row.hidden = mode === 'featured'
        ? !row.hasAttribute('data-featured') : !matchesTopic || !terms.every(term => index.get(row).includes(term));
      if (!row.hidden) count++;
    }
    status.textContent = !count ? 'No matches. Try another search or choose All to reset.'
      : mode === 'featured' ? `${count} featured papers`
      : `${count} of ${all.length} publications · Newest first`;
  }

  function reset() {
    search.value = '';
    filter.value = 'all';
  }

  function applySelection(next) {
    if (location.hash.startsWith('#pub-')) {
      history.replaceState(history.state, '', '#publications');
    }
    show(next);
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    reset();
    applySelection(button.dataset.mode);
  }));
  search.addEventListener('input', () => applySelection('all'));
  filter.addEventListener('change', () => applySelection('all'));

  function reveal(hash) {
    if (!hash.startsWith('#pub-')) return;
    const target = document.getElementById(hash.slice(1));
    if (!index.has(target)) return;
    reset();
    show('all');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  window.addEventListener('hashchange', () => reveal(location.hash));
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    const link = event.target.closest('a[href^="#pub-"]');
    // Same-fragment navigation does not fire hashchange.
    if (link && link.hash === location.hash) {
      event.preventDefault();
      reveal(link.hash);
    }
  });
  tools.hidden = status.hidden = false;
  reset();
  show('featured');
  reveal(location.hash);
})();
