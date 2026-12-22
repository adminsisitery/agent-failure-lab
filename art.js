// Original sprites on a 40-unit grid, rendered without fonts or external assets.
function drawScene(id, frame, final, passed, labels, active) {
  const ink = '#202126', yellow = '#ffcf41', red = '#f45239', green = '#16845a';
  const alert = final && !passed;
  const color = final ? (passed ? green : red) : ink;
  const robot = `
    <path fill="${ink}" d="M17 0h6v6h-2v4h10v2h3v4h3v9h-3v3h-4v2h-2v5h3v4h-9v-5h-5v5H8v-4h3v-5H9v-2H5v-3H2v-9h3v-4h3v-2h11V6h-2z"/>
    <path fill="${yellow}" d="M19 2h2v2h-2zM9 12h21v2h2v12h-3v2H10v-2H7V14h2zM4 18h1v5H4zm30 0h1v5h-1zM13 30h13v2H13zm0 4h2v3h-5v-1h3zm11 0h2v2h3v1h-5z"/>
    <path fill="#df9129" d="M7 23h25v3h-3v2H10v-2H7z"/>
    <path fill="#fff5bf" d="M9 12h19v1H10v2H8v-1h1z"/>
    <path fill="${ink}" d="M12 15h16v2h2v6h-2v2H12v-2h-2v-6h2z"/>
    <path fill="${alert ? '#ff927d' : '#fff'}" d="${alert ? 'M13 18h2v1h2v-1h2v2h-2v1h2v2h-2v-1h-2v1h-2v-2h2v-1h-2zM22 18h2v1h2v-1h2v2h-2v1h2v2h-2v-1h-2v1h-2v-2h2v-1h-2z' : 'M15 18h3v5h-3zm8 0h3v5h-3z'}"/>
    <path fill="${ink}" d="M7 30h3v4H5v-2h2zm22 0h4v-2h3v5h-7z"/>`;
  const server = [0,11,22].map((y,i)=>`<g transform="translate(0 ${y+4})"><path fill="${ink}" d="M4 0h32v2h2v9h-2v2H4v-2H2V2h2z"/><path fill="#afb6cb" d="M4 2h32v9H4z"/><path fill="#f4f5fc" d="M4 2h31v6H4z"/><path fill="#787f95" d="M32 2h4v9h-4z"/><path fill="${ink}" d="M7 4h11v3H7zM26 4h3v3h-3z"/><path fill="${i === 1 && alert ? red : '#49b89a'}" d="M21 4h3v3h-3z"/></g>`).join('');
  const box = `<path fill="#f6b953" stroke="${ink}" stroke-width="2.2" d="M2 11 19 4 37 11 37 30 20 38 2 30Z"/><path fill="#da843c" d="M21 19 36 13V29L21 36Z"/><path fill="#ffda84" d="M5 11 19 6 34 11 20 17Z"/><path fill="none" stroke="${ink}" stroke-width="2" d="M2 11 20 19 37 11M20 19V38"/><path fill="#fff0c0" d="M9 9 14 7 31 14 31 21 27 23 27 16Z"/><path fill="${ink}" d="M6 23 13 26V30L6 27Z"/>`;
  function parcels(count) {
    if (!count) return `<path fill="none" stroke="#aaa89c" stroke-dasharray="2 2" d="M3 12 20 5 37 12V30L20 37 3 30Z M3 12 20 19 37 12 M20 19V37"/>`;
    if (count === 1) return box;
    const places = count === 2 ? [[-3,12],[17,12]] : count === 3 ? [[7,0],[-4,15],[18,15]] : [[-3,0],[17,0],[-3,16],[17,16]];
    return places.map(([x,y])=>`<g transform="translate(${x} ${y}) scale(.65)">${box}</g>`).join('');
  }
  const receipt = `<path stroke="${ink}" stroke-width="2.3" fill="white" d="M6 3h28v34l-5-3-5 3-4-3-5 3-4-3-5 3z"/><path stroke="${ink}" stroke-width="2" d="M11 9h18m-18 5h13"/><path stroke="${color}" stroke-width="3" fill="none" d="${final && passed ? 'M13 24l5 5 10-10' : 'M15 20l10 10m0-10L15 30'}"/>`;
  const loop = `<path fill="none" stroke="${color}" stroke-width="4" d="M5 21A15 15 0 0 1 31 10L35 15m0-12v12H23M35 21A15 15 0 0 1 9 32L5 27m0 12V27H17"/>`;
  const mug = `<path stroke="${ink}" stroke-width="2.5" fill="none" d="M11 10V5h3V1m7 9V6h3V2m4 15h9v10h-9"/><path stroke="${ink}" stroke-width="2.5" fill="${yellow}" d="M4 14h26v17l-5 5H9l-5-5z"/><path fill="${passed ? '#593925':'#fff8df'}" d="M6 16h22v5H6z"/>`;
  const result = id === 'orders' ? parcels(frame.count) : id === 'memory' ? mug : id === 'loop' ? loop : id === 'tools' && frame.count ? box : receipt;
  const wire = x => `<g transform="translate(${x} 80)"><path d="M0 0H100" stroke="#777975" stroke-width="2" stroke-dasharray="5 5"/><path d="M94 -5l6 5-6 5" stroke="${ink}" stroke-width="2" fill="none"/><rect class="packet" y="-4" x="38" width="8" height="8" fill="${active ? yellow : color}"/></g>`;
  const sprite = (art,x,kind) => `<g transform="translate(${x} 0)"><ellipse cx="0" cy="132" rx="50" ry="6" fill="#25231e" opacity=".09"/><g class="${kind}"><g transform="translate(-50 31) scale(2.5)" shape-rendering="crispEdges">${art}</g></g></g>`;
  return `<svg class="diagram ${active ? 'live':''}" viewBox="0 0 660 150" aria-hidden="true">${wire(161)}${wire(399)}${sprite(robot,92,'bot')}${sprite(server,330,'host')}${sprite(result,568,'output')}
    <g transform="translate(602 8)"><rect width="53" height="29" rx="6" fill="${color}"/><text fill="white" x="26.5" y="20" text-anchor="middle" font-size="${frame.badge.length > 5 ? 11 : 15}" font-family="Consolas, monospace" font-weight="bold">${frame.badge}</text></g>
    ${alert ? `<path fill="${red}" d="M144 12h6v17h-6zm0 21h6v6h-6zM158 22l5-9 4 3-6 9z"/>` : ''}</svg>
    <div class="labels">${labels.map(name=>`<strong>${name}</strong>`).join('')}</div>`;
}
