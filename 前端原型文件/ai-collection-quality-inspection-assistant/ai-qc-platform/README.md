# AI 质检系统 - Java + Python 混合架构

## 🎯 项目概述

这是一个基于 **Java + Python 混合架构** 的 AI 质检系统，采用微服务架构设计：

- **Java (Spring Boot)**：核心业务服务、多租户管理、API 网关
- **Python (FastAPI)**：AI 分析服务、大模型调用、质检引擎
- **前端 (React + TS)**：用户界面（复用现有项目）

## 📁 项目结构

```
ai-qc-platform/
├── java-backend/          # Java 后端服务
│   ├── src/main/java/com/aiqc/
│   │   ├── controller/    # REST API 控制器
│   │   ├── service/       # 业务逻辑层
│   │   ├── repository/    # 数据访问层
│   │   ├── entity/        # 数据库实体
│   │   └── config/        # 配置类
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml            # Maven 配置
│
├── python-ai-service/     # Python AI 服务
│   ├── app/
│   │   ├── api/           # API 路由
│   │   ├── core/          # 核心业务逻辑
│   │   ├── models/        # 数据模型
│   │   └── services/      # 服务层
│   ├── tests/             # 测试
│   └── requirements.txt   # Python 依赖
│
├── frontend/              # React 前端（复用现有）
├── docs/                  # 文档和教程
└── scripts/               # 部署脚本
```

## 🚀 快速开始

### 环境要求

- **Java**: JDK 17+
- **Python**: 3.9+
- **Maven**: 3.8+
- **Node.js**: 18+（前端）
- **PostgreSQL**: 14+
- **Redis**: 7+

### 1. 启动 Java 后端

```bash
cd java-backend

# 编译项目
mvn clean install

# 运行项目
mvn spring-boot:run

# 访问 http://localhost:8080/api/v1/hello
```

### 2. 启动 Python AI 服务

```bash
cd python-ai-service

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Linux/Mac
# 或 venv\Scripts\activate  # Windows

# 安装依赖
pip install -r requirements.txt

# 运行服务
python app/main.py

# 访问 http://localhost:8000/docs 查看 API 文档
```

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
```

## 📚 学习路线

### 第1课：Java 基础 + Spring Boot 入门
- [ ] 理解 Java 与 Python 的区别
- [ ] 编写第一个 Spring Boot 应用
- [ ] 创建 REST API
- [ ] 掌握常用注解

**文件**: `docs/Java入门教程-第1课.md`

### 第2课：数据库操作与实体类
- [ ] JPA 与数据库交互
- [ ] 实体类定义
- [ ] CRUD 操作
- [ ] 与 Python SQLAlchemy 对比

### 第3课：Python AI 服务开发
- [ ] FastAPI 框架
- [ ] 异步编程
- [ ] AI 模型集成
- [ ] 与 Java 服务通信

### 第4课：项目实战 - 案件管理系统
- [ ] 案件 CRUD API
- [ ] 多租户实现
- [ ] 文件上传
- [ ] 权限控制

### 第5课：AI 质检引擎集成
- [ ] Java 调用 Python AI 服务
- [ ] 质检分析流程
- [ ] 结果存储与展示
- [ ] 异步任务处理

### 第6课：PaaS 化改造
- [ ] API 网关
- [ ] 多租户隔离
- [ ] 容器化（Docker）
- [ ] 部署上云

## 🔧 开发工具推荐

### Java 开发
- **IDE**: IntelliJ IDEA（推荐）/ Eclipse
- **构建工具**: Maven / Gradle
- **测试**: JUnit 5

### Python 开发
- **IDE**: PyCharm / VS Code
- **虚拟环境**: venv / conda
- **测试**: pytest

### 数据库
- **GUI**: DBeaver / DataGrip
- **命令行**: psql

## 📖 关键概念对比

### Java vs Python

| 概念 | Java | Python |
|------|------|--------|
| 类定义 | `public class Person {}` | `class Person:` |
| 方法 | `public void sayHello() {}` | `def say_hello():` |
| 属性访问 | `private String name;` + Getter/Setter | `self.name` |
| 列表 | `List<String> items = new ArrayList<>();` | `items = []` |
| 字典 | `Map<String, Object> data = new HashMap<>();` | `data = {}` |
| 注解/装饰器 | `@RestController` | `@app.get("/")` |

### Spring Boot vs FastAPI

| 功能 | Spring Boot | FastAPI |
|------|-------------|---------|
| 路由 | `@GetMapping("/hello")` | `@app.get("/hello")` |
| 路径参数 | `@PathVariable String id` | `id: str` |
| 查询参数 | `@RequestParam String name` | `name: str` |
| 请求体 | `@RequestBody User user` | `user: User` |
| 依赖注入 | `@Autowired` | `Depends()` |

## 🌟 项目亮点

1. **企业级架构**: Java 核心业务 + Python AI 服务
2. **多租户支持**: Schema-per-Tenant 数据隔离
3. **云原生设计**: 容器化、弹性伸缩
4. **完整教程**: 从入门到实战的详细文档
5. **前后端分离**: React + REST API

## 📞 联系方式

如有问题，欢迎交流！

---

**Happy Coding! 🚀**
