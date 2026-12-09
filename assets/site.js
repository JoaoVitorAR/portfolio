const english = document.documentElement.lang === 'en';
const alternateLanguage = document.querySelector('[data-language-alternate]');

if (alternateLanguage) {
  function syncLanguageDestination() {
    alternateLanguage.hash = window.location.hash;
  }

  syncLanguageDestination();
  window.addEventListener('hashchange', syncLanguageDestination);
}

const printButton = document.querySelector('.print-button');

if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
}

const caseDetails = document.querySelectorAll('.case-detail');

for (const details of caseDetails) {
  const label = details.querySelector('.detail-label');
  const expandedLabel = english ? 'Close case study' : 'Fechar estudo de caso';
  const collapsedLabel = label.textContent;
  details.addEventListener('toggle', () => {
    label.textContent = details.open ? expandedLabel : collapsedLabel;
  });
}

function openLinkedCase() {
  const target = document.getElementById(window.location.hash.slice(1));
  const details = target?.querySelector('.case-detail');
  if (details) details.open = true;
}

openLinkedCase();
window.addEventListener('hashchange', openLinkedCase);

const riseOnEntry = document.querySelectorAll('[data-reveal]');

if ('IntersectionObserver' in window && riseOnEntry.length) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });

  for (const item of riseOnEntry) observer.observe(item);
}

const progress = document.querySelector('.progress');

if (progress) {
  const navLinks = Array.from(document.querySelectorAll('.site-header a[href^="#"]'))
    .slice(1)
    .map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }));
  let framePending = false;
  let activeLink;

  function updateScroll() {
    const scrollTop = window.scrollY;
    const distance = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = distance > 0 ? Math.min(1, Math.max(0, scrollTop / distance)) : 0;
    progress.style.transform = 'scaleX(' + ratio + ')';

    const marker = window.innerHeight * 0.30;
    const visible = navLinks.filter(({ section }) => section.getBoundingClientRect().top <= marker);
    const nextLink = ratio >= 0.995 ? navLinks.at(-1).link : visible.at(-1)?.link;

    if (nextLink !== activeLink) {
      activeLink?.removeAttribute('aria-current');
      nextLink?.setAttribute('aria-current', 'location');
      activeLink = nextLink;
    }

    framePending = false;
  }

  function scheduleScrollUpdate() {
    if (!framePending) {
      framePending = true;
      window.requestAnimationFrame(updateScroll);
    }
  }

  window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
  window.addEventListener('resize', scheduleScrollUpdate);
  window.addEventListener('load', scheduleScrollUpdate, { once: true });
  for (const details of caseDetails) details.addEventListener('toggle', scheduleScrollUpdate);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleScrollUpdate).observe(document.body);
  updateScroll();
}
