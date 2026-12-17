# 好胖小姐 Miss Panda｜產品型錄網站

這是一個「只展示、不結帳」的商品型錄網站。客人在這裡逛，喜歡的話點按鈕到 **7-11 賣貨便** 或 **全家好賣+** 下單。

## 📖 先看這兩份
- **[如何新增商品.md](./如何新增商品.md)**：放照片、新增／修改商品、改品牌資料、活動橫幅、新增分類
- **[部署教學.md](./部署教學.md)**：免費上線、之後怎麼更新、自訂網域、日常檢查清單

## 📁 資料夾說明
```
src/data/products.json    ⭐ 商品資料（最常改）
src/assets/products/      ⭐ 商品照片
src/data/site.json        品牌名、標語、介紹、社群連結、出貨天數、運費、活動橫幅
src/data/colors.json      商品頁「可選顏色」的色塊色碼
src/assets/brand/logo.png Logo
src/styles/global.css     顏色、字體（最上面 :root 就是全站色票）
src/lib/shop.js           分類清單、狀態、難易度
src/pages/                各個頁面（faq.astro 是常見問題）
src/components/           頁首、頁尾、商品卡片、購買按鈕等小積木
src/scripts/filter.js     商品列表的搜尋篩選小程式
```

## 💻 想在自己電腦預覽（可略過）
安裝 [Node.js](https://nodejs.org/)（LTS 版）後，在這個資料夾打開終端機：
```bash
npm install    # 第一次才需要
npm run dev    # 打開 http://localhost:4321
```
