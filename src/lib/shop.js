// 共用的小工具：分類、狀態、價格格式、網址處理，以及讀取＋檢查商品資料
import rawProducts from '../data/products.json';

// 分類清單。想新增分類就照格式加一行。name 要和 products.json 的 category 一字不差
export const CATEGORIES = [
  { name: '手作成品', desc: '我親手鉤的玩偶、包包、杯墊和小物' },
  { name: '毛線',     desc: '自己用過、真心推薦的線材' },
  { name: '鉤織書',   desc: '入門到進階，陪你一起學' },
  { name: '工具',     desc: '鉤針、記號扣、填充棉等小幫手' },
  { name: '材料包',   desc: '線材、工具、圖解一次備齊，打開就能鉤' },
];

// 三種狀態。tone 決定標籤顏色：ok 綠、wait 橘、off 灰
export const STATUS = {
  '現貨':     { tone: 'ok' },
  '接單製作': { tone: 'wait' },
  '已售完':   { tone: 'off' },
};

// 難易度只能是這三種（成品可以留空 ""）
export const LEVELS = ['新手', '進階', '通用'];

// 把 880 變成「NT$ 880」，1680 變成「NT$ 1,680」
export function formatPrice(n) {
  return 'NT$ ' + Number(n).toLocaleString('zh-TW');
}

// 幫網址加上網站的 base 路徑（部署在 GitHub Pages 子路徑時才不會壞掉）
export function url(path = '/') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (/^https?:\/\//.test(path)) return path;
  return base + (path.startsWith('/') ? path : '/' + path);
}

// 連到「已篩選好的商品列表」，例如 productsUrl({ category: '毛線' })
export function productsUrl(params = {}) {
  const qs = Object.entries(params)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');
  return url('/products/') + (qs ? '?' + qs : '');
}

// 狀態標籤文字：接單製作會加上「約 X 天」
export function statusLabel(p) {
  if (p.status === '接單製作' && p.makingDays) return `接單製作・約 ${p.makingDays} 天`;
  return p.status;
}

// ── 讀取商品資料，順便檢查有沒有打錯字 ──
// 打錯的話，建置時會出現中文錯誤訊息，告訴你是哪一筆、哪個欄位
function check(p, i) {
  const who = `products.json 第 ${i + 1} 筆（${p.name || p.id || '沒有名稱'}）`;
  const fail = (msg) => { throw new Error(`${who}：${msg}`); };
  if (!p.id || !/^[a-z0-9-]+$/.test(p.id)) fail('id 只能用英文小寫、數字和 -，例如 bear-002');
  if (!CATEGORIES.some((c) => c.name === p.category)) fail(`category 只能是：${CATEGORIES.map((c) => c.name).join('、')}`);
  if (!STATUS[p.status]) fail(`status 只能是：${Object.keys(STATUS).join('、')}`);
  if (!Number.isInteger(p.price)) fail('price 要填整數，不要加逗號或「元」');
  if (p.level && !LEVELS.includes(p.level)) fail(`level 只能是：${LEVELS.join('、')}，或留空 ""`);
  if (!p.images?.length) fail('images 至少要放一張圖片');
}

export function getProducts() {
  const ids = new Set();
  return rawProducts.map((p, i) => {
    check(p, i);
    if (ids.has(p.id)) throw new Error(`products.json：id「${p.id}」重複了，每個商品的 id 都要不一樣`);
    ids.add(p.id);
    // 沒填的清單欄位補成空的，後面的程式就不用一直檢查
    return { colors: [], tags: [], specs: {}, links: {}, ...p };
  });
}

// 新品在前，再依上架日期由新到舊
export function sortByNewest(list) {
  return [...list].sort((a, b) => (b.isNew - a.isNew) || String(b.createdAt).localeCompare(String(a.createdAt)));
}
