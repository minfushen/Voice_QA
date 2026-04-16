# html.to.design 插件安装与使用指南

## 一、安装插件

### 方式 1：通过 Figma Community 安装（推荐）

1. **打开 Figma**
   - 访问 https://www.figma.com 并登录你的账号
   - 或打开 Figma 桌面客户端

2. **进入 Community**
   - 点击左侧栏 **Community** 图标（四个方块组成的图案）
   - 或直接访问：https://www.figma.com/community

3. **搜索插件**
   - 在搜索框输入：`html.to.design`
   - 点击 **Plugins** 标签筛选插件

4. **安装**
   - 找到 **html.to.design** 插件（开发者：divriots）
   - 点击 **Open in Figma** 或 **Install**
   - 确认安装

### 方式 2：直接链接安装

直接访问插件页面：
https://www.figma.com/community/plugin/1159123024924461424/html-to-design

点击 **Open in Figma** 按钮即可安装

---

## 二、使用插件导入项目

### 准备工作

```bash
# 1. 确保你在项目目录
cd "/Users/admin/Documents/test002/前端原型文件/ai-collection-quality-inspection-assistant"

# 2. 启动本地服务器
npx serve -p 3344 -s dist

# 3. 验证服务器运行
# 浏览器访问 http://localhost:3344
```

### 导入步骤

1. **创建新文件**
   - 在 Figma 中点击 **New design file**
   - 命名为 "AI质检系统-原型"

2. **打开插件**
   - 点击顶部菜单 **Plugins** → **html.to.design**
   - 或按快捷键 `Cmd + /` (Mac) / `Ctrl + /` (Windows) 搜索插件

3. **配置导入**
   - 选择 **"Import from URL"**
   - 输入 URL：`http://localhost:3344`
   - 点击 **Settings** 展开高级选项：
     - ✅ Capture full page（捕获完整页面）
     - ✅ Import images（导入图片）
     - ✅ Import styles（导入样式）
     - ✅ Capture as components（捕获为组件）

4. **开始导入**
   - 点击 **Import** 按钮
   - 等待 10-30 秒（取决于页面复杂度）
   - 导入完成后，设计稿会出现在画布上

---

## 三、导入不同视图

由于项目是 SPA（单页应用），需要分别导入不同视图：

| 视图 | 操作步骤 |
|------|----------|
| **数据概览** | 在浏览器打开首页 → Figma 插件点击 Re-import |
| **案件质检** | 浏览器点击"案件质检" → 插件 Re-import |
| **申诉复核** | 浏览器点击"申诉复核" → 插件 Re-import |
| **标签库** | 浏览器点击"标签库" → 插件 Re-import |
| **规则配置** | 浏览器点击"规则配置" → 插件 Re-import |
| **用户管理** | 浏览器点击"用户管理" → 插件 Re-import |

### 快捷操作
- 在 Figma 中按 `Cmd + D` (Mac) 复制画框
- 每个视图导入后，重命名画框：`数据概览`、`案件质检` 等

---

## 四、插件功能详解

### 主要功能

| 功能 | 说明 |
|------|------|
| **Auto-detect** | 自动识别按钮、输入框等交互元素 |
| **Text edit** | 导入的文本可直接编辑 |
| **Styles import** | 自动创建颜色、字体样式 |
| **Component detection** | 识别重复元素并转为组件 |
| **Responsive** | 保持响应式布局结构 |

### 注意事项

✅ **支持导入**：
- HTML/CSS 结构
- Tailwind 样式
- 图片资源
- 基础交互元素（按钮、输入框）
- 文字内容

❌ **可能不支持**：
- 复杂动画效果
- JavaScript 动态内容
- 图表（Chart/Recharts）可能需要重新绘制
- 音频播放器控件

---

## 五、导入后优化建议

### 1. 整理图层结构
```
📁 AI质检系统
  📁 01-数据概览
    📄 画框
    📁 组件
  📁 02-案件质检
  📁 03-申诉复核
  📁 04-标签库
  📁 05-规则配置
  📁 06-用户管理
```

### 2. 创建样式库
- 颜色样式：提取主色、辅助色、状态色
- 字体样式：标题、正文、辅助文字
- 效果样式：阴影、圆角

### 3. 组件化
将重复元素转为 Figma 组件：
- 按钮（主要/次要/危险）
- 卡片容器
- 侧边栏导航项
- 表格行
- 标签

### 4. 添加交互原型
- 选择画框 → **Prototype** 标签
- 拖拽连接箭头创建页面跳转
- 设置交互方式：On click / While hovering

---

## 六、常见问题

### Q1: 导入后图表显示异常？
**A**: Recharts 图表是 Canvas/SVG 渲染，插件可能无法完美识别。建议：
- 在 Figma 中重新绘制图表
- 或使用截图作为占位符

### Q2: 中文字体显示不正确？
**A**:
- 确保本地安装了 **Inter** 字体
- 或在 Figma 中批量替换为中文字体（如 PingFang SC）

### Q3: 样式没有正确导入？
**A**:
- 检查 Settings 中是否勾选了 "Import styles"
- 手动在 Figma 中创建样式库

### Q4: 服务器连接失败？
**A**:
- 确认本地服务器已启动：`npx serve -p 3344 -s dist`
- 检查防火墙设置
- 确保 Figma 和本地服务器在同一网络

---

## 七、替代方案

如果 html.to.design 效果不理想，可以尝试：

| 插件/工具 | 用途 | 链接 |
|-----------|------|------|
| **Anima** | 代码转设计 | https://www.animaapp.com |
| **Locofy** | 设计↔代码双向转换 | https://www.locofy.ai |
| **Figma to Code** | 反向操作（设计转代码） | Figma 社区搜索 |

---

## 八、截图备用方案

如果插件导入效果不佳，可直接使用截图：

1. 截图文件位置：
   ```
   screenshots/
   ├── 01-dashboard.png
   ├── 02-cases-list.png
   ├── 03-appeals.png
   ├── 04-tags.png
   ├── 05-rules.png
   └── 06-users.png
   ```

2. 拖入 Figma：
   - 直接将图片拖入 Figma 画布
   - 作为设计参考

---

**安装完成后，你就可以在 Figma 中编辑、优化原型了！**
