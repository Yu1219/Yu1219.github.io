// The profile, studies, and references are static HTML. Enhance mobile navigation
// and make deep links to a closed study reveal its contents.
(() => {
  const menu = document.getElementById('menu');
  const nav = document.getElementById('navigation');
  const header = document.querySelector('.header');
  const small = matchMedia('(max-width: 860px)');
  const toggle = open => {
    menu.setAttribute('aria-expanded', String(open));
    header.classList.toggle('is-open',open);
  };
  menu.hidden = false;
  header.classList.add('enhanced');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    toggle(open);
    if (open) nav.querySelector('a').focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggle(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('is-open')) {
      toggle(false);
      menu.focus();
    }
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) toggle(false);
  });
  small.addEventListener('change', () => toggle(false));

  function reveal(hash) {
    if (!hash || hash.startsWith('#pub-')) return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    let ancestor = target.closest('details');
    if (!ancestor) return;
    while (ancestor) {
      ancestor.open = true;
      ancestor = ancestor.parentElement.closest('details');
    }
    target.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange', () => reveal(location.hash));
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return;
    const a=event.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash) reveal(a.hash);
  });
  reveal(location.hash);

  const items = [...nav.querySelectorAll('a')];
  const sections = items.map(a => document.querySelector(a.hash));
  let scheduled = false;
  function sync() {
    scheduled = false;
    const cutoff = Math.min(innerHeight * 0.3, 220);
    const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= cutoff);
    const inContact = document.getElementById('contact').getBoundingClientRect().top < innerHeight * 0.7;
    items.forEach((a,i) => {
      if (i===index && !inContact) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  function queueSync(){
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(sync);
  }
  addEventListener('scroll',queueSync,{passive:true});
  addEventListener('resize',queueSync);
  sync();
})();
