## 问题诊断

**404 错误原因：**

1. **端口不匹配**
   - 访问地址使用了 **3001 端口**
   - 但 Vite 服务器实际运行在 **5173 端口**

2. **正确访问地址：**
   ```
   http://localhost:5173/agent-framework-test.html
   ```

## 解决方案

### 方案1：使用正确的端口访问（推荐）

直接访问正确的地址：
```
http://localhost:5173/agent-framework-test.html
```

### 方案2：修改 Vite 配置使用 3001 端口

修改 `vite.config.ts`：
```typescript
server: {
  port: 3001,  // 改为 3001
  host: '0.0.0.0',
}
```

然后重启服务器：
```bash
npm run dev
```

### 方案3：检查是否有其他服务器在 3001 端口运行

检查 3001 端口是否被占用：
```bash
lsof -i :3001
```

如果有其他服务，需要：
1. 停止该服务，或
2. 将 Vite 配置为 3001 端口，或
3. 使用正确的 5173 端口访问

## 当前状态

- 开发服务器正在 5173 端口运行
- agent-framework-test.html 文件存在于项目根目录
- 文件可以被正常访问（只要使用正确的端口）

## 建议操作

**最简单的方法**：直接访问 `http://localhost:5173/agent-framework-test.html`