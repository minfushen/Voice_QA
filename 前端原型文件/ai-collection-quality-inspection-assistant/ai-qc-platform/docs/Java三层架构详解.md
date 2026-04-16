# Java 三层架构详解

## 为什么需要分层？

### 不分层的问题（第1课的做法）
```java
@RestController
public class HelloController {
    @GetMapping("/hello")
    public String sayHello() {
        return "Hello!";  // ❌ 直接返回，没有业务逻辑
    }
}
```

**问题：**
- 业务逻辑和接口混在一起
- 无法复用
- 难以测试
- 数据库操作直接写在Controller里

---

## 三层架构设计

```
┌─────────────────────────────────────────┐
│           Controller 层                 │
│  • 接收 HTTP 请求                        │
│  • 参数校验                              │
│  • 调用 Service                          │
│  • 返回 HTTP 响应                        │
├─────────────────────────────────────────┤
│           Service 层                    │
│  • 业务逻辑                              │
│  • 事务管理                              │
│  • 调用 Repository                       │
│  • 数据处理                              │
├─────────────────────────────────────────┤
│           Repository 层                 │
│  • 数据库操作                            │
│  • SQL/JPQL 查询                         │
│  • 实体映射                              │
└─────────────────────────────────────────┘
```

---

## 各层职责详解

### 1. Controller 层（控制器层）

**职责：**
- 接收和解析 HTTP 请求
- 参数校验
- 调用 Service 层
- 封装响应结果

**代码示例：**
```java
@RestController
@RequestMapping("/api/v1/cases")
public class CaseController {
    
    private final CaseService caseService;  // 注入 Service
    
    @GetMapping
    public ResponseEntity<List<Case>> getAllCases() {
        // 1. 调用 Service
        List<Case> cases = caseService.findAll();
        
        // 2. 返回响应
        return ResponseEntity.ok(cases);
    }
}
```

**对比 Python：**
```python
@app.get("/cases")
def get_cases(db: Session = Depends(get_db)):
    # Python 通常直接操作数据库
    cases = db.query(Case).all()
    return cases
```

---

### 2. Service 层（业务逻辑层）

**职责：**
- 实现业务逻辑
- 事务管理
- 调用 Repository
- 数据转换

**代码示例：**
```java
@Service
public class CaseService {
    
    private final CaseRepository caseRepository;  // 注入 Repository
    
    @Transactional  // 事务注解
    public Case createCase(Case caseEntity) {
        // 1. 业务逻辑：生成案件编号
        caseEntity.setCaseNo(generateCaseNo());
        
        // 2. 业务逻辑：设置初始状态
        caseEntity.setStatus("待分析");
        
        // 3. 调用 Repository 保存
        return caseRepository.save(caseEntity);
    }
}
```

**对比 Python：**
```python
class CaseService:
    def __init__(self, db: Session):
        self.db = db
    
    def create_case(self, case: Case):
        # 业务逻辑
        case.case_no = self.generate_case_no()
        case.status = "待分析"
        
        # 保存
        self.db.add(case)
        self.db.commit()
        return case
```

---

### 3. Repository 层（数据访问层）

**职责：**
- 数据库 CRUD 操作
- 查询方法定义
- 实体映射

**代码示例：**
```java
@Repository
public interface CaseRepository extends JpaRepository<Case, String> {
    
    // Spring Data JPA 自动生成实现
    Optional<Case> findByCaseNo(String caseNo);
    
    // 自定义查询
    @Query("SELECT c FROM Case c WHERE c.riskLevel = '高'")
    List<Case> findHighRiskCases();
}
```

**对比 Python：**
```python
# Python 通常使用 SQLAlchemy
class CaseRepository:
    def __init__(self, db: Session):
        self.db = db
    
    def find_by_case_no(self, case_no: str):
        return self.db.query(Case).filter_by(case_no=case_no).first()
    
    def find_high_risk(self):
        return self.db.query(Case).filter_by(risk_level="高").all()
```

---

## 分层的好处

### 1. 职责清晰
```
Controller: 只关心 HTTP 请求/响应
Service:    只关心业务逻辑
Repository: 只关心数据库操作
```

### 2. 易于测试
```java
// 可以单独测试 Service 层，无需启动 Web 服务器
@SpringBootTest
public class CaseServiceTest {
    
    @Autowired
    private CaseService caseService;
    
    @Test
    public void testCreateCase() {
        Case caseEntity = new Case();
        caseEntity.setCustomerName("张三");
        
        Case saved = caseService.createCase(caseEntity);
        
        assertNotNull(saved.getCaseNo());
        assertEquals("待分析", saved.getStatus());
    }
}
```

### 3. 便于维护
```
需求变更：添加案件时需要发送通知邮件

修改前：需要修改 Controller
修改后：只需要修改 Service，添加发送邮件逻辑
```

### 4. 可复用
```java
// Service 层的方法可以被多个 Controller 复用
@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {
    
    private final CaseService caseService;  // 复用同一个 Service
    
    @GetMapping("/cases")
    public List<Case> getAllCases() {
        return caseService.findAll();  // 复用
    }
}
```

---

## 依赖注入（DI）

### 什么是依赖注入？

**传统方式：**
```java
public class CaseService {
    private CaseRepository caseRepository = new CaseRepository();
    // ❌ 紧耦合，难以替换实现
}
```

**依赖注入方式：**
```java
@Service
public class CaseService {
    private final CaseRepository caseRepository;
    
    // 构造器注入
    public CaseService(CaseRepository caseRepository) {
        this.caseRepository = caseRepository;
    }
    // ✅ 松耦合，便于测试和替换
}
```

### Spring 的三种注入方式

```java
// 1. 构造器注入（推荐）
@Service
@RequiredArgsConstructor  // Lombok 自动生成构造方法
public class CaseService {
    private final CaseRepository caseRepository;
}

// 2. Setter 注入
@Service
public class CaseService {
    private CaseRepository caseRepository;
    
    @Autowired
    public void setCaseRepository(CaseRepository caseRepository) {
        this.caseRepository = caseRepository;
    }
}

// 3. 字段注入（不推荐）
@Service
public class CaseService {
    @Autowired
    private CaseRepository caseRepository;  // ❌ 不利于测试
}
```

---

## 完整调用流程

```
HTTP Request
    ↓
Controller.receive()
    ↓
Controller.callService()
    ↓
Service.businessLogic()
    ↓
Service.callRepository()
    ↓
Repository.databaseOperation()
    ↓
Database
    ↓
Repository.returnEntity()
    ↓
Service.returnResult()
    ↓
Controller.returnResponse()
    ↓
HTTP Response
```

---

## 与 Python 的对比

| 特性 | Java (Spring Boot) | Python (FastAPI) |
|------|-------------------|------------------|
| 分层 | 强制（约定优于配置） | 可选（灵活） |
| 依赖注入 | 框架自动管理 | 手动或使用依赖 |
| 事务管理 | @Transactional 注解 | 手动 commit/rollback |
| 数据访问 | Spring Data JPA | SQLAlchemy |
| 代码量 | 较多（严谨） | 较少（简洁） |

---

## 总结

**三层架构的核心思想：**
1. **单一职责**：每层只做一件事
2. **依赖倒置**：上层依赖下层接口，不依赖实现
3. **解耦合**：层与层之间通过接口通信

**学习建议：**
1. 先理解每层的职责
2. 掌握依赖注入
3. 多写代码，体会分层的好处
4. 对比 Python，理解 Java 的严谨性

---

**Happy Coding! 🚀**
