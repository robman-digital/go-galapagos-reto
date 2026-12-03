// Original illustrations (no third-party photos).
const stops = [
  [1, 650, 150, 'Baltra'], [2, 470, 135, 'Santiago'], [3, 130, 215, 'Fernandina'],
  [4, 235, 150, 'Isabela north-west'], [5, 215, 310, 'Elizabeth Bay'], [6, 345, 420, 'Puerto Villamil'],
  [7, 610, 300, 'Puerto Ayora'], [8, 645, 95, 'North Seymour']
];
export const mapSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500" font-family="Arial,sans-serif">
<rect width="800" height="500" fill="#e9e4dc"/>
<g fill="#cdbfa6">
<path d="M225 100q70-25 85 55t-25 95q-5 50 55 80t60 90q-45 55-130 25t-80-100q50-20 45-75t-45-70q-5-70 35-100z"/>
<ellipse cx="130" cy="215" rx="52" ry="45"/><ellipse cx="465" cy="135" rx="55" ry="40"/>
<ellipse cx="610" cy="260" rx="85" ry="68"/><ellipse cx="650" cy="150" rx="22" ry="12"/><ellipse cx="645" cy="95" rx="14" ry="9"/></g>
<polyline points="${stops.map((s) => s[1] + ',' + s[2]).join(' ')}" fill="none" stroke="#7d6240" stroke-width="3" stroke-dasharray="9 7"/>
${stops.map(([n, x, y, label]) => {
  const left = n === 3 || n === 5;
  const below = n === 6 || n === 7 || n === 2;
  const dy = n === 2 ? -26 : below ? 36 : 5;
  const tx = below ? x : left ? x - 24 : x + 24;
  const anchor = below ? 'middle' : left ? 'end' : 'start';
  return `<circle cx="${x}" cy="${y}" r="16" fill="#0c2340"/><text x="${x}" y="${y + 5}" font-size="15" fill="#fff" text-anchor="middle">${n}</text><text x="${tx}" y="${y + dy}" font-size="16" fill="#0c2340" text-anchor="${anchor}">${label}</text>`;
}).join('')}
<text x="20" y="480" font-size="14" fill="#55666a">Schematic map, not to scale. Numbers = day of the cruise.</text>
</svg>`;

export const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0c2340"/><path d="M10 38h44l-6 12H16zM20 24h24v14H20zM29 14h8v10h-8z" fill="#fbf9f4"/></svg>`;
