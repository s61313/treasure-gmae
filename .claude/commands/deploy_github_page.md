部署本專案到 GitHub Pages 並回傳可瀏覽的 URL。

步驟：

1. 確認 git remote 已設定，取得 repo 名稱：
   ```
   git remote get-url origin
   ```
   - 從 URL 中擷取 `<username>` 與 `<repo-name>`（格式通常為 `https://github.com/<username>/<repo-name>.git` 或 `git@github.com:<username>/<repo-name>.git`）。
   - 若 remote 不存在，停止並提示使用者先執行：
     ```
     git remote add origin https://github.com/<username>/<repo-name>.git
     ```

2. 確認 `gh-pages` 已安裝（devDependencies）：
   ```
   npm list gh-pages --depth=0
   ```
   若未安裝，執行：
   ```
   npm install --save-dev gh-pages
   ```

3. 確認 `vite.config.ts` 的 `base` 設定正確。
   GitHub Pages 的靜態資源需以 `/<repo-name>/` 為基底路徑。
   讀取 `vite.config.ts`，檢查 `defineConfig` 內是否已有 `base: '/<repo-name>/'`。
   - 若無，在 `defineConfig({` 區塊內的最上方加入：
     ```ts
     base: '/<repo-name>/',
     ```
     將 `<repo-name>` 替換為步驟 1 擷取的實際值。

4. 執行 build（輸出到 `build/` 目錄）：
   ```
   npm run build
   ```
   若 build 失敗，立即停止並回報錯誤。

5. 將 `build/` 目錄推送到 `gh-pages` 分支：
   ```
   npx gh-pages -d build
   ```
   - 這會自動建立或更新遠端的 `gh-pages` 分支。

6. 確認 GitHub Pages 設定：
   提示使用者前往 GitHub repo 的 **Settings → Pages**，確認：
   - Source 設為 **Deploy from a branch**
   - Branch 選 **gh-pages**，資料夾選 **/ (root)**
   - 儲存後等待 1–2 分鐘讓 GitHub 完成部署

7. 回傳最終可瀏覽的 URL：
   ```
   https://<username>.github.io/<repo-name>/
   ```
   將 `<username>` 與 `<repo-name>` 替換為步驟 1 擷取的實際值。

注意：
- 若使用者尚未登入 GitHub（SSH 或 HTTPS），`gh-pages` push 時會失敗，提示先設定 git credentials。
- 每次更新內容後，重新執行此 command（步驟 4–5）即可重新部署。
- `base` 設定只影響靜態資源路徑，`npm run dev` 本地開發不受影響。
