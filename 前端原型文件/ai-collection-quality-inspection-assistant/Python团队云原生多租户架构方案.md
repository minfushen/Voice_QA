# Python 团队云原生多租户架构方案

## 纯 Python 架构（FastAPI）详细设计

> 针对 Python 基础强、Java 基础弱的团队优化

---

## 1. 整体架构图

```
┌─────────────────────────────────────────────────────────┐
│                     云基础设施                            │
│  (阿里云 / AWS / Azure)                                  │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐ │
│  │   CDN       │  │  WAF/防火墙  │  │  负载均衡 (SLB)  │ │
│  │  (静态资源)  │  │             │  │                 │ │
│  └─────────────┘  └─────────────┘  └─────────────────┘ │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────┐   │
│  │           Kubernetes 集群                        │   │
│  │                                                  │   │
│  │  ┌─────────────┐    ┌──────────────────────┐   │   │
│  │  │  Ingress    │───▶│  Python FastAPI      │   │   │
│  │  │  Controller │    │  Gateway (轻量级网关) │   │   │
│  │  └─────────────┘    └──────────────────────┘   │   │
│  │                            │                    │   │
│  │           ┌────────────────┼────────────────┐   │   │
│  │           ▼                ▼                ▼   │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌──────────┐│   │
│  │  │ 案件服务    │  │ 用户服务    │  │ 质检服务 ││   │
│  │  │ (Python)    │  │ (Python)    │  │ (Python) ││   │
│  │  │             │  │             │  │          ││   │
│  │  │ • 案件 CRUD │  │ • 租户管理  │  │ • 规则引擎││   │
│  │  │ • 工作流    │  │ • RBAC      │  │ • 任务调度││   │
│  │  │ • 数据隔离  │  │ • 配额管理  │  │          ││   │
│  │  └─────────────┘  └─────────────┘  └────┬─────┘│   │
│  │                                          │      │   │
│  │                                          ▼      │   │
│  │                              ┌─────────────────┐│   │
│  │                              │  AI 服务 (Python)││   │
│  │                              │  (同进程或独立)  ││   │
│  │                              │                 ││   │
│  │                              │ • 语音转文字    ││   │
│  │                              │ • 情绪分析      ││   │
│  │                              │ • 大模型调用    ││   │
│  │                              │ • 质检分析      ││   │
│  │                              └─────────────────┘│   │
│  └─────────────────────────────────────────────────┘   │
│                                             │           │
│  ┌──────────────────────────────────────────┼──────┐   │
│  │           数据层                          │      │   │
│  │                                          ▼      │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────┐ │   │
│  │  │ PostgreSQL  │  │    Redis    │  │  MinIO  │ │   │
│  │  │ (多租户)    │  │  (缓存/会话) │  │ (文件)  │ │   │
│  │  │             │  │             │  │         │ │   │
│  │  │ • 租户 A    │  │ • JWT Token │  │ • 录音  │ │   │
│  │  │ • 租户 B    │  │ • 分析结果  │  │ • 报告  │ │   │
│  │  │ • 租户 C    │  │ • 限流计数  │  │         │ │   │
│  │  └─────────────┘  └─────────────┘  └─────────┘ │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

**核心变化：**
- ✅ 所有业务服务都用 **Python（FastAPI）**
- ✅ Java 只保留**最简单的网关**（或直接用 Nginx + Lua/OpenResty）
- ✅ 降低团队学习成本，快速上手

---

## 2. 多租户数据隔离方案

### 推荐：Schema-per-Tenant（性价比最高）

```python
# app/core/tenant.py
from fastapi import Request, HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

class TenantManager:
    def __init__(self):
        self.engine = create_engine("postgresql://user:pass@localhost/qc_db")
    
    def get_tenant_schema(self, request: Request) -> str:
        """从 subdomain 获取租户 ID"""
        host = request.headers.get("host", "")
        subdomain = host.split(".")[0]
        
        if subdomain == "localhost":
            return "public"
        return f"tenant_{subdomain}"
    
    def get_session(self, schema: str):
        """获取指定 schema 的数据库会话"""
        connectable = self.engine.execution_options(
            schema_translate_map={None: schema}
        )
        Session = sessionmaker(bind=connectable)
        return Session()

# 使用中间件
@app.middleware("http")
async def tenant_middleware(request: Request, call_next):
    tenant_id = tenant_manager.get_tenant_schema(request)
    request.state.tenant_id = tenant_id
    request.state.db = tenant_manager.get_session(tenant_id)
    
    response = await call_next(request)
    return response
```

---

## 3. 弹性伸缩策略

| 服务 | 伸缩策略 | 原因 |
|------|----------|------|
| FastAPI 网关 | 固定 2-3 实例 | 轻量，主要做路由 |
| 案件服务 (Python) | HPA 按 CPU/内存 | 业务高峰期扩容 |
| AI 服务 (Python) | **独立扩容** | AI 分析是计算密集型 |
| 文件存储 | 对象存储天然弹性 | 无需关心 |

**关键优势：** AI 服务可以独立扩容，不影响业务服务

```
平时：AI 服务 2 实例
促销期/月初：AI 服务 10 实例（大量录音需要分析）
```

---

## 4. 成本估算（阿里云）

| 组件 | 配置 | 月费用 |
|------|------|--------|
| ACK (K8s) | 托管版 | ¥200 |
| ECS (Python 服务) | 2核4G × 3 | ¥600 |
| ECS (AI 服务) | 4核8G × 2（可扩容） | ¥800 |
| RDS PostgreSQL | 2核4G | ¥400 |
| Redis | 2G | ¥200 |
| OSS (文件存储) | 按量 | ¥100 |
| SLB | 按量 | ¥50 |
| **总计** | | **~¥2350/月** |

> 注：AI 服务高峰期可自动扩容到 10 实例，低谷期缩容到 2 实例，实际费用会更低。

### 成本对比（Python vs Java）

| 方案 | 月费用 | 团队学习成本 | 开发速度 |
|------|--------|--------------|----------|
| **纯 Python** | ~¥1800 | 低（团队熟悉） | 快（4-6周上线） |
| 混合架构 | ~¥2350 | 中（需学 Java） | 中（6-8周上线） |
| 纯 Java | ~¥2200 | 高（团队不熟悉） | 慢（8-10周上线） |

**Python 方案优势：**
- ✅ 团队无需学习新技术栈
- ✅ 开发速度快 30-50%
- ✅ AI 生态更完善
- ✅ 成本更低

---

## 5. 分阶段实施计划

### Phase 1：Python 单体应用（4-6 周）

**目标**：快速上线，验证产品价值

**技术栈**：
- **后端**：FastAPI + SQLAlchemy + PostgreSQL
- **AI 集成**：LangChain + Gemini API
- **文件存储**：阿里云 OSS
- **部署**：Docker Compose（单机）

**核心功能**：
```python
# 项目结构
ai-qc-backend/
├── app/
│   ├── api/              # API 路由
│   │   ├── cases.py      # 案件管理
│   │   ├── analysis.py   # AI 分析
│   │   └── tenants.py    # 租户管理（简单版）
│   ├── core/             # 核心业务
│   │   ├── ai_engine.py  # AI 质检引擎
│   │   └── rules.py      # 质检规则
│   ├── models/           # 数据库模型
│   └── services/         # 业务逻辑
├── Dockerfile
└── docker-compose.yml
```

**关键代码示例**：

```python
# app/core/ai_engine.py
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.prompts import ChatPromptTemplate

class AIQCEngine:
    def __init__(self):
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.0-flash",
            temperature=0.2
        )
    
    async def analyze(self, transcript: str) -> dict:
        prompt = ChatPromptTemplate.from_template("""
        你是一个专业的催收质检员。请分析以下通话记录：
        
        通话记录：
        {transcript}
        
        请输出 JSON 格式：
        {
            "score": 0-100,
            "risk_level": "高/中/低",
            "violations": [...],
            "suggestions": [...]
        }
        """)
        
        chain = prompt | self.llm
        result = await chain.ainvoke({"transcript": transcript})
        return json.loads(result.content)
```

**交付物**：
- [ ] 完整的 Python 后端 API
- [ ] 基础多租户（通过 subdomain 区分）
- [ ] AI 质检分析功能
- [ ] Docker 化部署

---

### Phase 2：多租户优化（3-4 周）

**目标**：完善多租户隔离，准备上云

**技术栈**：
- **数据库**：PostgreSQL（Schema-per-Tenant）
- **缓存**：Redis
- **消息队列**：Celery + Redis
- **文件存储**：MinIO（兼容 S3）

**交付物**：
- [ ] 完整的多租户隔离
- [ ] 异步任务队列（Celery）
- [ ] 租户配额管理
- [ ] 计费系统雏形

---

### Phase 3：上云 + 容器化（3-4 周）

**目标**：部署到阿里云 K8s，支持弹性伸缩

**技术栈**：
- **容器**：Docker + Kubernetes
- **云服务**：阿里云 ACK + RDS + OSS
- **CI/CD**：GitHub Actions / 阿里云云效

**交付物**：
- [ ] K8s 集群搭建
- [ ] 自动化部署流水线
- [ ] 监控告警（Prometheus + Grafana）
- [ ] 日志聚合

---

### Phase 4：性能优化（持续）

**目标**：提升性能，降低成本

**优化项**：
- [ ] 数据库索引优化
- [ ] Redis 缓存热点数据
- [ ] AI 分析结果缓存
- [ ] 录音文件 CDN 加速
- [ ] 数据库读写分离

---

## 6. 技术栈详情

### 后端（Python）

```txt
# requirements.txt
fastapi==0.109.0
uvicorn[standard]==0.27.0
sqlalchemy==2.0.25
alembic==1.13.1
psycopg2-binary==2.9.9
redis==5.0.1
celery==5.3.6
langchain==0.1.0
langchain-google-genai==0.0.6
pydantic==2.5.3
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6
boto3==1.34.0  # 阿里云 OSS
```

### 数据库

```sql
-- 初始化多租户数据库
CREATE DATABASE qc_platform;

-- 创建租户 schema
CREATE SCHEMA tenant_acme;
CREATE SCHEMA tenant_global;

-- 案件表（每个 schema 都有）
CREATE TABLE tenant_acme.cases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_no VARCHAR(50) UNIQUE NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    overdue_amount DECIMAL(12, 2),
    overdue_days INT,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 7. 容器化配置

### Python 服务 Dockerfile

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# 安装依赖
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 复制代码
COPY . .

# 启动命令
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

### Docker Compose（开发环境）

```yaml
version: '3.8'

services:
  backend:
    build: .
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/qc_platform
      - REDIS_URL=redis://redis:6379/0
      - GEMINI_API_KEY=${GEMINI_API_KEY}
    depends_on:
      - db
      - redis

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=qc_platform
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  celery:
    build: .
    command: celery -A app.core.celery worker --loglevel=info
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/qc_platform
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - db
      - redis

volumes:
  postgres_data:
```

---

## 8. K8s 部署配置

### Python 服务 Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: qc-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: qc-backend
  template:
    metadata:
      labels:
        app: qc-backend
    spec:
      containers:
      - name: backend
        image: registry.cn-hangzhou.aliyuncs.com/your-repo/qc-backend:v1.0
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url
        - name: GEMINI_API_KEY
          valueFrom:
            secretKeyRef:
              name: ai-secret
              key: gemini-key
        resources:
          requests:
            memory: "1Gi"
            cpu: "500m"
          limits:
            memory: "2Gi"
            cpu: "1000m"
```

### 自动伸缩配置

```yaml
# AI 服务 HPA（Horizontal Pod Autoscaler）
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: qc-backend-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: qc-backend
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 60  # 快速扩容
    scaleDown:
      stabilizationWindowSeconds: 300  # 慢速缩容
```

---

## 9. 总结

| 维度 | 评估 |
|------|------|
| **多租户支持** | ⭐⭐⭐⭐⭐ 完美支持 |
| **弹性伸缩** | ⭐⭐⭐⭐⭐ AI 服务独立扩容 |
| **成本优化** | ⭐⭐⭐⭐⭐ 按需付费 |
| **技术栈合理性** | ⭐⭐⭐⭐⭐ 团队熟悉 |
| **开发速度** | ⭐⭐⭐⭐⭐ 4-6 周上线 |

### 最终建议

| 项目 | 建议 |
|------|------|
| **技术栈** | **纯 Python（FastAPI）** |
| **架构** | 单体 → 微服务（按需拆分） |
| **多租户** | Schema-per-Tenant |
| **部署** | Docker → K8s |
| **时间** | **4-6 周上线 MVP** |
| **成本** | ~¥1800/月 |

### 核心建议

1. **先用 Python 快速验证产品**，不要纠结技术栈
2. **后期如果性能瓶颈**，再把部分服务用 Java 重写
3. **多租户从简单开始**，后期再完善隔离方案

**优势：**
- ✅ 团队无需学习新技术栈
- ✅ 开发速度快 30-50%
- ✅ AI 生态更完善
- ✅ 成本更低
- ✅ 4-6 周即可上线 MVP
