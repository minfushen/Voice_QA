<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/15-2GmRRKS9bjgUVfdi0EbInr-1sI7uP5

## Run Locally

**Prerequisites:**  Node.js

1. 安装依赖：`npm install`
2. 启动开发服务器：`npm run dev`
3. 在浏览器中打开：http://localhost:5173/

### 演示模式

- **无需 API Key**：项目内置演示数据与模拟 AI 摘要，可直接在浏览器中完成演示
- **本地音频**：使用 `public/audio/demo-call.mp3` 作为演示录音，支持离线播放
- **可选 DeepSeek API**：如需真实 AI 分析，在 `.env.local` 中设置 `API_KEY=your_deepseek_api_key`
