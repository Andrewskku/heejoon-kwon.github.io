const sectionLinks = [...document.querySelectorAll('.nav-list a[href^="#"]')];
const sections = sectionLinks
  .map((link) => document.getElementById(link.hash.slice(1)))
  .filter(Boolean);
const header = document.querySelector('.site-header');
let updatePending = false;
let requestedSectionId = window.location.hash.slice(1);

function getSectionStops(tops, anchorOffset, maxScroll) {
  const stops = tops.map((top) => Math.max(0, top - anchorOffset));
  const firstClipped = stops.findIndex((stop) => stop >= maxScroll);
  if (firstClipped !== -1 && maxScroll > 0) {
    const minInterval = Math.min(96, maxScroll / Math.max(1, stops.length - 1));
    let start = Math.max(0, firstClipped - 1);
    while (start > 0 && maxScroll - stops[start] < minInterval * (stops.length - 1 - start)) {
      start -= 1;
    }
    const startStop = start === 0 ? 0 : stops[start];
    const originalStart = stops[start];
    const span = stops[stops.length - 1] - originalStart;
    const extra = Math.max(0, maxScroll - startStop - minInterval * (stops.length - 1 - start));
    if (span > 0) {
      for (let i = start + 1; i < stops.length; i += 1) {
        stops[i] = startStop + minInterval * (i - start)
          + (stops[i] - originalStart) * extra / span;
      }
      stops[start] = startStop;
    }
  }
  return stops;
}

function updateCurrentSection() {
  updatePending = false;
  if (!sections.length) return;
  const cssOffset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const anchorOffset = Math.max(cssOffset, header?.getBoundingClientRect().bottom || 0);
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const y = Math.max(0, Math.min(maxScroll, window.scrollY));
  const tops = sections.map((section) => section.getBoundingClientRect().top + window.scrollY);
  const stops = getSectionStops(tops, anchorOffset, maxScroll);
  let currentIndex = 0;
  for (let i = 0; i < stops.length; i += 1) {
    if (y >= stops[i]) currentIndex = i;
  }
  const requestedIndex = sections.findIndex((section) => section.id === requestedSectionId);
  if (requestedIndex !== -1) {
    const destination = Math.max(0, Math.min(maxScroll, tops[requestedIndex] - cssOffset));
    if (Math.abs(y - destination) < 2) currentIndex = requestedIndex;
    else requestedSectionId = '';
  }

  for (const link of sectionLinks) {
    if (link.hash === `#${sections[currentIndex].id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function scheduleCurrentSection() {
  if (updatePending) return;
  updatePending = true;
  requestAnimationFrame(updateCurrentSection);
}

function releaseAnchorSelection() {
  requestedSectionId = '';
  scheduleCurrentSection();
}

for (const link of sectionLinks) {
  link.addEventListener('click', () => {
    requestedSectionId = link.hash.slice(1);
    scheduleCurrentSection();
  });
}
window.addEventListener('scroll', scheduleCurrentSection, { passive: true });
window.addEventListener('resize', scheduleCurrentSection);
window.addEventListener('hashchange', () => {
  requestedSectionId = window.location.hash.slice(1);
  scheduleCurrentSection();
});
window.addEventListener('pageshow', () => {
  requestedSectionId = window.location.hash.slice(1);
  scheduleCurrentSection();
});
window.addEventListener('wheel', releaseAnchorSelection, { passive: true });
window.addEventListener('touchmove', releaseAnchorSelection, { passive: true });
window.addEventListener('keydown', (event) => {
  if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) {
    releaseAnchorSelection();
  }
});
scheduleCurrentSection();
