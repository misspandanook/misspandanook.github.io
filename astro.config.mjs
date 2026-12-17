// Astro 設定檔
// ───────────────────────────────────────────────
// 部署前只需要看這兩行：
//   site：你的網站網址（上線後改成真正的網址，例如 https://你的專案.pages.dev）
//         sitemap、分享預覽圖、Google 結構化資料都會用到它
//   base：放在 GitHub Pages「專案頁」時，填成 '/repo名稱'；
//         用 Cloudflare Pages / Netlify 或自訂網域時，保持 '/' 即可。
// ───────────────────────────────────────────────
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://misspandanook.github.io',
  base: '/',
  trailingSlash: 'always',
  integrations: [sitemap()], // 自動產生 sitemap.xml
});
