// 商品照片：照片放在 src/assets/products/，products.json 的 images 只要寫檔名（例如 "bear-001.jpg"）
// 網站建置時會自動把照片轉成 WebP、產生大中小多種尺寸，手機就不用下載大圖
import { getImage } from 'astro:assets';

const files = import.meta.glob('/src/assets/products/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}', { eager: true, import: 'default' });

// 用檔名找到照片；找不到會在建置時顯示中文錯誤
export function productImage(name, productName = '') {
  const key = Object.keys(files).find((k) => k.split('/').pop() === name);
  if (!key) {
    throw new Error(`找不到照片「${name}」（商品：${productName}）。請確認照片有放在 src/assets/products/，而且檔名大小寫完全一樣。`);
  }
  return files[key];
}

// 分享到 LINE / FB / Threads 用的預覽圖（1200 × 630 JPG）
export async function ogImage(name) {
  const img = await getImage({ src: productImage(name), width: 1200, height: 630, fit: 'cover', format: 'jpg' });
  return img.src;
}

// 放大檢視用的大圖
export async function largeImage(name) {
  const img = await getImage({ src: productImage(name), width: 1200, format: 'webp' });
  return img.src;
}
