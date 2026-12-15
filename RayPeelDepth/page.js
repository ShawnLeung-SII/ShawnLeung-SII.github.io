const releaseStatus = document.querySelector('#release-status');

document.querySelectorAll('[data-coming-soon]').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') === 'true') return;

    const resource = button.dataset.comingSoon;
    button.textContent = 'Coming Soon';
    button.setAttribute('aria-label', resource + ' coming soon');
    button.setAttribute('aria-disabled', 'true');
    releaseStatus.textContent = resource + ' is coming soon.';
  });
});

const benchmarks = document.querySelector('[data-benchmarks]');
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

function activate(index, focus = false) {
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
    activate(index);
  });
  tab.addEventListener('keydown', (event) => {
    const destinations = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    activate(destinations[event.key], true);
  });
});

function selectFromHash() {
  const index = tabs.findIndex((tab) => tab.hash === location.hash);
  if (index >= 0) activate(index);
}

activate(0);
selectFromHash();
window.addEventListener('hashchange', selectFromHash);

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
