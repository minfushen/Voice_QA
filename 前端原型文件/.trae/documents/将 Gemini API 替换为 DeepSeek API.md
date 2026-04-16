## 修改内容

### 1. 修改 services/geminiService.ts
- 移除 `@google/genai` 依赖
- 使用原生 fetch API 调用 DeepSeek
- 保持原有函数签名不变（generateCaseSummary 和 runIntelligentQC）
- 适配 DeepSeek 的响应格式
- 对于 runIntelligentQC，需要在 prompt 中明确要求返回 JSON 格式（因为 DeepSeek 不支持 JSON Schema 约束）

### 2. 更新 .env.local（可选）
- 可以添加 DEEPSEEK_API_KEY 环境变量
- 或保持现有的 API_KEY 名称

### 3. 修改后的代码结构
```typescript
// 使用 fetch API 直接调用 DeepSeek
const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${process.env.API_KEY}`
  },
  body: JSON.stringify({
    model: 'deepseek-chat',
    messages: [...],
    temperature: 0.7
  })
});
```

## 执行步骤
1. 重写 geminiService.ts 文件
2. 更新环境变量配置
3. 验证 API 调用是否正常

请确认后我将开始执行修改。