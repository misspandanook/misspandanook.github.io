// 網站圖示：Logo 的淡橘貓臉＋品牌名第一個字
// 品牌名改了（src/data/site.json），圖示上的字也會跟著變
import site from '../data/site.json';

export function GET() {
  const ch = [...site.brandName.replace(/[\[\]【】「」\s]/g, '')][0] || '好';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M8 14 L20 22 Q32 18 44 22 L56 14 L57 34 Q60 56 32 58 Q4 56 7 34 Z" fill="#EDA978"/>
  <g stroke="#D9894F" stroke-width="2.4" stroke-linecap="round" opacity=".7"><path d="M27 24v4"/><path d="M32 23v4"/><path d="M37 24v4"/></g>
  <text x="32" y="50" font-family="Huninn, 'PingFang TC', 'Microsoft JhengHei', sans-serif" font-size="22" fill="#3B302A" text-anchor="middle">${ch}</text>
</svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
}
