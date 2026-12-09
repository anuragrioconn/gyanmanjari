const palette = [
  ['Indigo', 'indigo', 'Authority'],
  ['Crimson', 'crimson', 'Excellence'],
  ['Orange', 'orange', 'Clarity'],
  ['Charcoal', 'charcoal', 'Text'],
  ['Navy', 'navy', 'Dark sections, headings'],
  ['Cream', 'cream', 'Page background'],
  ['Paper', 'paper', 'Cards'],
  ['Ochre', 'ochre', 'Eyebrow labels'],
];

const list = document.getElementById('swatches');
const status = document.getElementById('status');
const root = getComputedStyle(document.documentElement);

for (const [name, token, role] of palette) {
  const hex = root.getPropertyValue(`--gm-${token}`).trim();
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'gm-card swatch';
  button.style.setProperty('--c', hex);
  button.innerHTML = `<i></i><strong>${name}</strong><span>${hex}</span><span>${role}</span>`;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(hex);
      status.textContent = `Copied ${hex}`;
    } catch {
      status.textContent = `Copy blocked. The code is ${hex}`;
    }
  });
  list.append(button);
}
