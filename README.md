# 2027 手帳陣容產生器 (Planner Line Up Generator)

一個純前端（Zero-backend）的輕量級網頁小工具，讓文具控與手帳愛好者快速建立 2027 年手帳清單，並一鍵生成適合分享到 IG Story / Threads 的視覺化「手帳陣容圖」。

## 功能特色

- **基本資料與手帳清單（最多 6 本）**：預設常用手帳牌子與自訂輸入、尺寸、內頁格式、用途標籤、文青色票 + 自訂色碼，自動同步至 `localStorage`。
- **3 款視覺模板**：bujo網格風、卡片 / 即影即有風、極簡清單風。
- **4 款背景底色與 3 種比例**：支援 `9:16` (`1080×1920`)、`4:5` (`1080×1350`)、`1:1` (`1080×1080`) 高清輸出。
- **行動裝置友善匯出**：桌面與 Android 支援直接下載 PNG，iOS Safari / IG 內建瀏覽器提供圖片預覽 Modal 方便長按儲存。

## 本機開發

```bash
npm install
npm run dev
```

## 建置正式版

```bash
npm run build
```

## 發佈到 GitHub Pages

本專案已內建 `.github/workflows/deploy.yml`：

1. 在 GitHub 建立新的 Repository（例如 `planner-stack-2027`）。
2. 將程式碼推上 `main` 分支：
   ```bash
   git add .
   git commit -m "Initial 2027 Planner Line Up Generator MVP"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. 到 GitHub Repository 的 **Settings → Pages → Build and deployment**，將 **Source** 設為 **GitHub Actions**。
4. 每次推上 `main` 後就會自動建置並部署到 GitHub Pages。
