部署本專案到 Vercel 並回傳可瀏覽的 URL。

步驟：

1. 確認 Vercel CLI 已安裝：
   ```
   vercel --version
   ```
   若未安裝，執行 `npm install -g vercel` 安裝，然後繼續。

2. 執行 build（輸出到 `build/` 目錄）：
   ```
   npm run build
   ```
   若 build 失敗，立即停止並回報錯誤。

3. 部署到 Vercel（使用 `--yes` 跳過互動確認，`--prod` 部署到正式環境）：
   ```
   vercel --prod --yes
   ```
   - build 輸出目錄為 `build`（非 `dist`）
   - 若 Vercel 詢問 build 相關設定，framework 選 `Other`，build command 為 `npm run build`，output directory 為 `build`

4. 從指令輸出中擷取 Production URL（格式為 `https://xxxx.vercel.app`），直接回報給使用者。

注意：若使用者尚未登入 Vercel，請提示執行 `vercel login` 完成登入後再重試。
