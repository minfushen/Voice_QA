# Voice_QA（AI 催收实时质检助手）

本仓库包含 **催收场景语音实时质检 / 质检助手** 相关的前端原型、混合架构后端草案与产品技术文档。

## 仓库结构

| 路径 | 说明 |
|------|------|
| `前端原型文件/` | PRD、交互规范、API 草案、React + Vite 原型应用、`ai-qc-platform`（Java Spring Boot + Python FastAPI）示例代码 |
| `项目说明文档/` | 全景设计、技术文档（含 DeepSeek 版）、设计参考截图等 |

## 快速运行前端原型

进入 React 应用目录：

```bash
cd "前端原型文件/ai-collection-quality-inspection-assistant"
npm install
npm run dev
```

浏览器访问开发服务器提示的本地地址（一般为 `http://localhost:5173/`）。

更多混合架构说明见：

- `前端原型文件/ai-collection-quality-inspection-assistant/README.md`
- `前端原型文件/ai-collection-quality-inspection-assistant/ai-qc-platform/README.md`

## 技术栈概览

- 前端：React、TypeScript、Vite
- 后端示例：Spring Boot（Java）、FastAPI（Python）

## 许可证

以仓库内各子项目声明为准；若未单独声明，默认保留所有权利。
