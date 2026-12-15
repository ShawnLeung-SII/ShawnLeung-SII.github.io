// 1. Release status buttons
const releaseStatus = document.querySelector('#release-status');
document.querySelectorAll('[data-coming-soon]').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    const resource = button.dataset.comingSoon;
    const labelSpan = button.querySelector('span');
    if (labelSpan) labelSpan.textContent = `${resource} · Coming Soon`;
    else button.textContent = `${resource} · Coming Soon`;
    button.setAttribute('aria-label', `${resource} coming soon`);
    button.setAttribute('aria-disabled', 'true');
    if (releaseStatus) releaseStatus.textContent = `${resource} will be released shortly.`;
  });
});

// 2. Benchmark switcher (Real vs Synthetic)
const benchmarks = document.querySelector('[data-benchmarks]');
if (benchmarks) {
  const switcher = benchmarks.querySelector('.switcher');
  const tabs = [...switcher.querySelectorAll('a')];
  const panels = tabs.map((tab) => document.querySelector(tab.hash));

  switcher.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[index].id);
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
  });

  function activateBenchmark(index, focus = false) {
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[position].hidden = !selected;
    });
    if (focus) tabs[index].focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', (event) => {
      event.preventDefault();
      activateBenchmark(index);
    });
    tab.addEventListener('keydown', (event) => {
      const dest = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(dest, event.key)) return;
      event.preventDefault();
      activateBenchmark(dest[event.key], true);
    });
  });

  function selectFromHash() {
    const idx = tabs.findIndex((tab) => tab.hash === location.hash);
    if (idx >= 0) activateBenchmark(idx);
  }

  activateBenchmark(0);
  selectFromHash();
  window.addEventListener('hashchange', selectFromHash);
}

// 3. Lightbox Modal for All Figures
const lightbox = document.querySelector('#lightbox');
const lightboxImg = document.querySelector('#lightbox-img');
const lightboxCaption = document.querySelector('#lightbox-caption');
const lightboxClose = document.querySelector('#lightbox-close');
let lastFocused = null;

function openLightbox(src, alt, caption) {
  if (!lightbox || !lightboxImg) return;
  lastFocused = document.activeElement;
  lightboxImg.src = src;
  lightboxImg.alt = alt || '';
  if (lightboxCaption) lightboxCaption.textContent = caption || '';
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  if (lightboxClose) lightboxClose.focus();
}

function closeLightbox() {
  if (!lightbox || lightbox.hidden) return;
  lightbox.hidden = true;
  lightboxImg.src = '';
  document.body.style.overflow = '';
  if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
}

document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
  trigger.addEventListener('click', (event) => {
    event.preventDefault();
    const img = trigger.querySelector('img');
    const figcap = trigger.closest('figure')?.querySelector('figcaption')?.textContent || '';
    openLightbox(
      trigger.getAttribute('href'),
      img?.getAttribute('alt') || '',
      trigger.dataset.caption || figcap
    );
  });
});

document.querySelectorAll('[data-lightbox-close]').forEach((el) => {
  el.addEventListener('click', closeLightbox);
});
if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeLightbox();
});

// 4. Copy BibTeX Button
const copyButton = document.querySelector('[data-copy-citation]');
const citationCode = document.querySelector('#citation');
const copyStatus = document.querySelector('#copy-status');

if (copyButton && citationCode) {
  copyButton.addEventListener('click', async () => {
    const text = citationCode.textContent.trim();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    copyButton.textContent = 'Copied!';
    copyButton.classList.add('copied');
    if (copyStatus) copyStatus.textContent = 'BibTeX citation copied to clipboard.';
    setTimeout(() => {
      copyButton.textContent = 'Copy BibTeX';
      copyButton.classList.remove('copied');
    }, 1800);
  });
}

// 5. Active Navigation Scroll Spy
const navLinks = [...document.querySelectorAll('header nav a[href^="#"]')];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window && sections.length) {
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`));
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );
  sections.forEach((sec) => obs.observe(sec));
}
