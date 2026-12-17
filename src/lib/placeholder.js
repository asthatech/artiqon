/* Soft illustrated placeholder (no external service needed) */
export function ph(label, bg = "#f3e1d9", fg = "#9d6552") {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1000' viewBox='0 0 800 1000'>
  <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${bg}'/><stop offset='1' stop-color='#fffaf6'/></linearGradient></defs>
  <rect width='800' height='1000' fill='url(#g)'/>
  <circle cx='620' cy='220' r='150' fill='${fg}' opacity='.08'/><circle cx='160' cy='820' r='200' fill='${fg}' opacity='.07'/>
  <text x='400' y='500' text-anchor='middle' font-family='Georgia,serif' font-style='italic' font-size='54' fill='${fg}'>${label}</text>
  <text x='400' y='560' text-anchor='middle' font-family='Georgia,serif' font-size='26' fill='${fg}' opacity='.6'>photo coming soon</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}
