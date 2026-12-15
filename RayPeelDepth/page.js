// 1. Release status buttons
const releaseStatus = document.querySelector('#release-status');
document.querySelectorAll('[data-coming-soon]').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    const resource = button.dataset.comingSoon;
    button.textContent = `${resource} · Coming Soon`;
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

// 3. Interactive Multi-Scene Gallery (Real 6 + Synthetic 4)
const GALLERY_DATA = {
  real: [
    {
      id: '866',
      label: '866 · Shower',
      src: 'assets/gallery/real_866.png',
      w: 1397,
      h: 788,
      title: 'ID 866 · Glass Shower Enclosure (Real Zero-Shot)',
      caption: 'Floor tiles, vanity, and side wall remain locked across L1/L3/L5 while the frameless glass partition peels cleanly to expose the handle and fixtures.',
    },
    {
      id: '449',
      label: '449 · Office Glass',
      src: 'assets/gallery/real_449.png',
      w: 1397,
      h: 788,
      title: 'ID 449 · Office Partition Window (Real Zero-Shot)',
      caption: 'Surrounding opaque walls stay color-invariant while the window region peels cleanly from the front glass pane to the meeting table and chairs inside.',
    },
    {
      id: '219',
      label: '219 · Cabinet',
      src: 'assets/gallery/real_219.png',
      w: 1397,
      h: 788,
      title: 'ID 219 · Arched Glass Cabinet (Real Zero-Shot)',
      caption: 'Progressive three-stage peeling through the curved glass cabinet door reveals the interior shelves and standing lamp stem cleanly without smearing.',
    },
    {
      id: '1496',
      label: '1496 · Partition',
      src: 'assets/gallery/real_1496.png',
      w: 1397,
      h: 788,
      title: 'ID 1496 · Conference Glass Wall (Real Zero-Shot)',
      caption: 'Carpet foreground stays completely invariant; chairs behind the glass partition become sharply resolved at Layer 3 and Layer 5 compared to SeeGroup.',
    },
    {
      id: '468',
      label: '468 · Glass Lid',
      src: 'assets/gallery/real_468.png',
      w: 1397,
      h: 788,
      title: 'ID 468 · Clear Glass Pot Lid (Real Zero-Shot)',
      caption: 'RayPeelDepth cleanly separates the front curved glass surface at Layer 1 and peels cleanly to the wall and outlet behind the lid in deeper layers.',
    },
    {
      id: '91',
      label: '91 · Grid Window',
      src: 'assets/gallery/real_91.png',
      w: 1397,
      h: 788,
      title: 'ID 91 · Gridded Glass Window (Real Zero-Shot)',
      caption: 'Thin opaque window bars remain crisp and locked across all layers while distant city buildings behind each glass pane peel accurately.',
    },
  ],
  syn: [
    {
      id: '14833',
      label: '14833 · Bedroom',
      src: 'assets/gallery/syn_14833.png',
      w: 1800,
      h: 952,
      title: 'ID 14833 · Bedroom Glass Shelf (Synthetic)',
      caption: 'Multi-layer shelf geometry and bedroom wall align closely with GT while opaque foreground bedding remains identical across Layer 1, 3, and 5.',
    },
    {
      id: '14836',
      label: '14836 · Hallway Glass',
      src: 'assets/gallery/syn_14836.png',
      w: 1800,
      h: 952,
      title: 'ID 14836 · Glass Door & Tabletop Bowls (Synthetic)',
      caption: 'Recovers both the thin transparent bowls on the pedestal and the glass hallway door with clean contours matching ground truth.',
    },
    {
      id: '14831',
      label: '14831 · Cabinet & Bowl',
      src: 'assets/gallery/syn_14831.png',
      w: 1800,
      h: 952,
      title: 'ID 14831 · Glass Cabinet & Desk Bowl (Synthetic)',
      caption: 'Peels cleanly behind the left glass door and glass bowl while holding all surrounding opaque structures strictly fixed.',
    },
    {
      id: '14835',
      label: '14835 · Tiered Shelf',
      src: 'assets/gallery/syn_14835.png',
      w: 1800,
      h: 952,
      title: 'ID 14835 · Bedroom Shelving (Synthetic)',
      caption: 'Resolves multi-layer transparent shelf frames and vases against the far wall without leaking spurious updates into terminated foreground pixels.',
    },
  ],
};

const galleryPills = document.querySelector('#gallery-pills');
const galleryImg = document.querySelector('#gallery-img');
const galleryLink = document.querySelector('#gallery-link');
const galleryCaption = document.querySelector('#gallery-caption');
const galleryCounter = document.querySelector('#gallery-counter');
const catBtns = [...document.querySelectorAll('[data-gallery-cat]')];
const prevBtn = document.querySelector('#gallery-prev');
const nextBtn = document.querySelector('#gallery-next');

let activeCat = 'real';
let activeIdx = 0;

function renderGalleryPills() {
  if (!galleryPills) return;
  const list = GALLERY_DATA[activeCat];
  galleryPills.innerHTML = '';
  list.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'scene-pill';
    btn.setAttribute('role', 'tab');
    btn.textContent = item.label;
    btn.setAttribute('aria-selected', String(idx === activeIdx));
    btn.addEventListener('click', () => {
      activeIdx = idx;
      updateGalleryView();
    });
    galleryPills.appendChild(btn);
  });
}

function updateGalleryView() {
  const list = GALLERY_DATA[activeCat];
  const item = list[activeIdx];
  if (!item || !galleryImg) return;

  galleryImg.src = item.src;
  galleryImg.width = item.w;
  galleryImg.height = item.h;
  galleryImg.alt = `${item.title} comparison across Layer 1, Layer 3, and Layer 5.`;
  if (galleryLink) {
    galleryLink.href = item.src;
    galleryLink.dataset.caption = `${item.title}: ${item.caption}`;
  }
  if (galleryCaption) {
    galleryCaption.innerHTML = `<strong>${item.title}:</strong> ${item.caption}`;
  }
  if (galleryCounter) {
    galleryCounter.textContent = `${activeIdx + 1} / ${list.length}`;
  }
  [...galleryPills.children].forEach((btn, idx) => {
    btn.setAttribute('aria-selected', String(idx === activeIdx));
  });
}

if (galleryPills) {
  catBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.galleryCat;
      if (cat === activeCat) return;
      activeCat = cat;
      activeIdx = 0;
      catBtns.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      renderGalleryPills();
      updateGalleryView();
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const len = GALLERY_DATA[activeCat].length;
      activeIdx = (activeIdx - 1 + len) % len;
      updateGalleryView();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const len = GALLERY_DATA[activeCat].length;
      activeIdx = (activeIdx + 1) % len;
      updateGalleryView();
    });
  }

  renderGalleryPills();
  updateGalleryView();
}

// 4. Lightbox Modal for All Figures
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

// 5. Copy BibTeX Button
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

// 6. Active Navigation Scroll Spy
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
