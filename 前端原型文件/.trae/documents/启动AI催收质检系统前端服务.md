## 项目分析

这是一个纯前端项目，**没有独立的后端服务**需要启动。

## 启动计划

1. **进入项目目录**：
   ```bash
   cd /Users/admin/Documents/test002/前端原型文件/ai-collection-quality-inspection-assistant
   ```

2. **启动前端开发服务器**：
   ```bash
   npm run dev
   ```

3. **访问地址**：
   - 本地：http://localhost:5173/（或自动分配的其他端口）

## 项目架构说明

- **前端框架**：React 19.2.4 + TypeScript + Vite 6.2.0
- **AI 服务**：直接调用 DeepSeek API（第三方云服务）
- **数据存储**：本地模拟数据（MOCK_CASES）
- **无需后端**：所有功能都在浏览器端完成

## 注意事项

- 项目已配置 DeepSeek API Key，AI 分析功能可直接使用
- 演示模式：即使没有 API Key，也会使用模拟数据运行
- 如需修改端口，可在 `vite.config.ts` 中配置