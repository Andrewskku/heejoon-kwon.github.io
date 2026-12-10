const sectionLinks = [...document.querySelectorAll('.nav-list a[href^="#"]')];
const sections = sectionLinks
  .map((link) => document.getElementById(link.hash.slice(1)))
  .filter(Boolean);
const header = document.querySelector('.site-header');
let updatePending = false;

function updateCurrentSection() {
  updatePending = false;
  if (!sections.length) return;

  const anchorOffset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const readingLine = Math.max(anchorOffset, header?.getBoundingClientRect().bottom || 0) + 1;
  let currentSection = sections[0];

  for (const section of sections) {
    if (section.getBoundingClientRect().top <= readingLine) {
      currentSection = section;
    }
  }

  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (maxScroll > 0 && window.scrollY >= maxScroll - 1) {
    currentSection = sections[sections.length - 1];
  }
  
  const linkedSection = sections.find((section) => `#${section.id}` === window.location.hash);
  if (linkedSection) {
    const targetScroll = Math.max(0, Math.min(maxScroll,
      linkedSection.getBoundingClientRect().top + window.scrollY - anchorOffset));
    if (Math.abs(window.scrollY - targetScroll) < 2) {
      currentSection = linkedSection;
    }
  }

  for (const link of sectionLinks) {
    if (link.hash === `#${currentSection.id}`) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function scheduleCurrentSection() {
  if (updatePending) return;
  updatePending = true;
  requestAnimationFrame(updateCurrentSection);
}

window.addEventListener('scroll', scheduleCurrentSection, { passive: true });
window.addEventListener('resize', scheduleCurrentSection);
window.addEventListener('hashchange', scheduleCurrentSection);
window.addEventListener('pageshow', scheduleCurrentSection);
scheduleCurrentSection();
