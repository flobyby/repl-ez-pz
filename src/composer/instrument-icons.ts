import type { Instrument } from '../instruments/lib/instrument.js';

function svg(body: string) {
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#19273b" stroke="#19273b" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`,
    )
  );
}

export const instrumentIcons: Record<Instrument | 'drums', string> = {
  piano: svg(
    '<rect x="1" y="4" width="22" height="16" rx="2" fill="white"/><path d="M7 5v14m5 0V5m5 0v14M2 7h20" fill="none"/><path d="M6 7h2v6H6zm5 0h2v6h-2zm5 0h2v6h-2z"/>',
  ),
  guitar: svg(
    '<path fill="#ffc352" d="M4 20Q-1 14 6 12Q8 5 14 10Q19 16 12 18Q10 25 4 20Z"/><path d="M12 12L21 3m-2 0 2 2M5 16l3 3" stroke-width="2.6"/><circle cx="10" cy="14" r="1.6"/>',
  ),
  bass: svg(
    '<path fill="#80dfbe" d="M16 11Q16 16 13 16Q11 24 4 20Q-2 14 6 11L13 6Q10 12 16 11Z"/><path d="M9 15L21 3m-3 0 3 3M5 15l4 4" stroke-width="2.5"/>',
  ),
  drums: svg(
    '<path fill="#ff8175" d="M2 11h20v9Q12 24 2 20Z"/><ellipse cx="12" cy="11" rx="10" ry="3" fill="white"/><path fill="none" d="M3 13l4 7 5-6 5 6 4-7M4 2l10 9M20 2l-10 9"/>',
  ),
};

export function durationIcon(beats: number, rest: boolean): string | undefined {
  const dotted = [3, 1.5, 0.75].includes(beats);
  const length = dotted ? beats / 1.5 : beats;
  if (![4, 2, 1, 0.5, 0.25].includes(length)) return;
  let body = '';
  if (rest) {
    if (length >= 2)
      body = `<path d="M3 12h14"/><rect x="6" y="${length === 4 ? 12 : 8}" width="8" height="4"/>`;
    else if (length === 1)
      body =
        '<path d="M8 2l6 6-4 4 4 5q-9-5-4 5l-4-5q0-4 5-2l-4-4 4-4Z" stroke-width="1"/>';
    else
      body =
        '<path d="M15 5L9 21M15 5Q12 10 8 7" fill="none"/><circle cx="8" cy="6" r="2"/>' +
        (length === 0.25
          ? '<path d="M12 12Q9 17 5 14" fill="none"/><circle cx="5" cy="13" r="2"/>'
          : '');
  } else {
    const y = length === 4 ? 12 : 18;
    body = `<ellipse cx="9" cy="${y}" rx="${length === 4 ? 6 : 4}" ry="3" transform="rotate(-18 9 ${y})" fill="${length >= 2 ? 'none' : '#19273b'}" stroke-width="2.3"/>`;
    if (length < 4) body += '<path d="M13 17V2"/>';
    if (length < 1) body += '<path d="M13 2q8 6 5 10Q18 8 13 6Z"/>';
    if (length === 0.25) body += '<path d="M13 8q8 6 5 10Q18 14 13 12Z"/>';
  }
  return svg(body + (dotted ? '<circle cx="21" cy="15" r="1"/>' : ''));
}

export function setIcon(element: HTMLElement, icon: string | undefined) {
  element.classList.toggle('music-icon', !!icon);
  element.style.backgroundImage = icon ? `url("${icon}")` : '';
}

export function notation(beats: number, rest: boolean, label: string) {
  const src = durationIcon(beats, rest);
  if (!src) return document.createTextNode(label);
  const image = document.createElement('img');
  image.className = 'notation';
  image.src = src;
  image.alt = image.title = label;
  image.draggable = false;
  return image;
}
