# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 指令

```powershell
npm install      # 安裝依賴
npm run dev      # 啟動開發伺服器（port 3000，自動開啟瀏覽器）
npm run build    # 建置到 build/ 目錄
```

## 專案概述

互動式寶藏箱遊戲（React + TypeScript + Vite）。畫面呈現 3 個寶藏箱，其中隨機 1 個有寶藏。玩家點擊開箱：找到寶藏得 +$100，遇到骷髏扣 -$50，找到寶藏或全部開完則遊戲結束。

## 架構

整個遊戲邏輯集中在 `src/App.tsx` 的單一 React 元件：
- `Box` interface：`{ id, isOpen, hasTreasure }`
- `initializeGame()`：隨機指定 1 個箱子有寶藏，重置分數與狀態
- `openBox(boxId)`：翻開指定箱子、更新分數、判斷遊戲結束條件

動畫使用 `motion/react`；UI 元件使用 `src/components/ui/`（shadcn/ui，請勿直接修改）；樣式使用 Tailwind CSS。

## 關鍵目錄

| 路徑 | 說明 |
|------|------|
| `src/assets/` | 遊戲圖片（closed/opened/skeleton chest、key） |
| `src/audios/` | 音效（chest_open.mp3、chest_open_with_evil_laugh.mp3） |
| `src/components/ui/` | shadcn/ui 預建元件，不應直接修改 |
| `src/components/figma/` | Figma 匯出元件 |
| `src/guidelines/Guidelines.md` | 可在此加入專案特定規範 |

## 路徑別名

`@` 對應 `src/`（在 vite.config.ts 設定）。

## 注意事項

- `vite.config.ts` 包含大量版本化套件別名（如 `'lucide-react@0.487.0': 'lucide-react'`），這是 Bolt/StackBlitz 產生的相容設定，勿移除。
- 建置輸出為 `build/`，非常見的 `dist/`。
- 無 ESLint / Prettier 設定，維持現有程式碼風格即可。
