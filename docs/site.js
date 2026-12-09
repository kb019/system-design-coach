'use strict';
/* System Design Coach site: theme switch, copy buttons, and the "on this page" highlight. */

// Theme: follow the system until the visitor picks one, then remember it.
document.getElementById('theme').addEventListener('click', () => {
  const root = document.documentElement;
  const dark = root.dataset.theme
    ? root.dataset.theme === 'blueprint'
    : !matchMedia('(prefers-color-scheme: light)').matches;
  root.dataset.theme = dark ? 'paper' : 'blueprint';
  try {
    localStorage.setItem('sdc-site-theme', root.dataset.theme);
  } catch (e) {}
});

// Copy buttons next to each command.
document.querySelectorAll('.copy').forEach(btn => {
  btn.addEventListener('click', async () => {
    const text = btn.parentElement.querySelector('code').textContent;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = 'Copied';
    } catch (e) {
      btn.textContent = 'Press Ctrl+C';
      const range = document.createRange();
      range.selectNodeContents(btn.parentElement.querySelector('code'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
    }
    setTimeout(() => (btn.textContent = 'Copy'), 1800);
  });
});

// Highlight the section being read in the "on this page" rail.
const tocLinks = [...document.querySelectorAll('.toc a[href^="#"]')];
const sections = tocLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const mark = id => tocLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
// The current section is the last one whose top has passed just below the sticky bar.
let ticking = false;
const update = () => {
  ticking = false;
  const current = sections.filter(s => s.getBoundingClientRect().top <= 120).pop();
  mark(current ? current.id : '');
};
addEventListener('scroll', () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(update);
  }
});
update();
