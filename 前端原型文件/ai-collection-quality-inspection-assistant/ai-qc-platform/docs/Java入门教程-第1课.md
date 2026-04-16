# Java 入门教程 - 第1课：Hello World 与基础概念

## 🎯 本课目标
- 理解 Java 与 Python 的主要区别
- 编写第一个 Java 程序
- 掌握 Java 基础语法

---

## 1. Java vs Python 对比

| 特性 | Java | Python |
|------|------|--------|
| **类型系统** | 静态类型（编译时检查） | 动态类型（运行时检查） |
| **语法** | 严格、冗长 | 简洁、灵活 |
| **执行** | 编译 → 字节码 → JVM 执行 | 解释执行 |
| **性能** | 高（JVM 优化） | 中等 |
| **企业应用** | 首选（金融、电商） | 数据科学、AI |

### 代码对比示例

**Python：**
```python
# Python 简单直接
def greet(name):
    return f"Hello, {name}!"

print(greet("World"))
```

**Java：**
```java
// Java 更严谨
public class HelloWorld {
    public static void main(String[] args) {
        String message = greet("World");
        System.out.println(message);
    }
    
    public static String greet(String name) {
        return "Hello, " + name + "!";
    }
}
```

---

## 2. Java 核心概念

### 2.1 类（Class）- Java 的基本单位

```java
// 定义一个类
public class Person {
    // 属性（成员变量）
    private String name;    // private = 私有，外部无法直接访问
    private int age;
    
    // 构造方法 - 创建对象时调用
    public Person(String name, int age) {
        this.name = name;   // this 指代当前对象
        this.age = age;
    }
    
    // 方法（行为）
    public void sayHello() {
        System.out.println("Hello, I'm " + name);
    }
    
    // Getter/Setter - 访问私有属性的方法
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
}
```

**对比 Python：**
```python
class Person:
    def __init__(self, name, age):
        self.name = name
        self.age = age
    
    def say_hello(self):
        print(f"Hello, I'm {self.name}")
```

### 2.2 数据类型

```java
// 基本数据类型（Primitive Types）
int age = 25;           // 整数，4字节
long bigNumber = 100L;  // 长整数，8字节
float price = 19.99f;   // 单精度浮点数
double pi = 3.14159;    // 双精度浮点数
boolean isActive = true; // 布尔值
char grade = 'A';       // 单个字符

// 引用数据类型（Reference Types）
String name = "Alice";  // 字符串
Integer count = 100;    // 包装类（对象版本的基本类型）
List<String> items = new ArrayList<>();  // 列表
```

### 2.3 控制流

```java
// if-else
int score = 85;
if (score >= 90) {
    System.out.println("优秀");
} else if (score >= 80) {
    System.out.println("良好");
} else {
    System.out.println("及格");
}

// for 循环
for (int i = 0; i < 5; i++) {
    System.out.println(i);
}

// 增强 for 循环（类似 Python 的 for item in list）
List<String> names = Arrays.asList("Alice", "Bob", "Charlie");
for (String name : names) {
    System.out.println(name);
}

// while 循环
int count = 0;
while (count < 5) {
    System.out.println(count);
    count++;
}
```

---

## 3. 实战：创建第一个 Spring Boot 应用

### 3.1 项目结构

```
ai-qc-backend/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/
│   │   │       └── aiqc/
│   │   │           └── Application.java    ← 启动类
│   │   └── resources/
│   │       └── application.properties      ← 配置文件
│   └── test/
└── pom.xml
```

### 3.2 创建启动类

```java
package com.aiqc;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Spring Boot 应用启动类
 * 
 * @SpringBootApplication 是一个组合注解，包含：
 * - @Configuration：标记为配置类
 * - @EnableAutoConfiguration：自动配置 Spring
 * - @ComponentScan：自动扫描组件
 */
@SpringBootApplication
public class Application {
    
    /**
     * main 方法是 Java 程序的入口
     * 
     * public static void main(String[] args)
     * - public：公开访问
     * - static：静态方法，无需创建对象即可调用
     * - void：不返回任何值
     * - String[] args：命令行参数
     */
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
        System.out.println("🚀 AI QC 后端服务启动成功！");
    }
}
```

### 3.3 创建第一个 REST API

```java
package com.aiqc.controller;

import org.springframework.web.bind.annotation.*;

/**
 * 测试控制器
 * 
 * @RestController = @Controller + @ResponseBody
 * 表示这是一个 RESTful 控制器，返回 JSON 数据
 */
@RestController
@RequestMapping("/api/v1")  // 基础路径
public class HelloController {
    
    /**
     * GET 请求示例
     * 访问：http://localhost:8080/api/v1/hello
     */
    @GetMapping("/hello")
    public String sayHello() {
        return "Hello, AI QC!";
    }
    
    /**
     * 带路径参数的 GET 请求
     * 访问：http://localhost:8080/api/v1/hello/Alice
     */
    @GetMapping("/hello/{name}")
    public String sayHelloTo(@PathVariable String name) {
        return "Hello, " + name + "!";
    }
    
    /**
     * POST 请求示例
     * 访问：POST http://localhost:8080/api/v1/echo
     * Body: {"message": "Hello"}
     */
    @PostMapping("/echo")
    public String echo(@RequestBody String message) {
        return "Echo: " + message;
    }
}
```

---

## 4. 注解（Annotation）- Java 的魔法

Spring Boot 大量使用注解来简化配置：

| 注解 | 作用 |
|------|------|
| `@SpringBootApplication` | 标记为 Spring Boot 应用 |
| `@RestController` | 定义 REST 控制器 |
| `@RequestMapping` | 定义请求路径 |
| `@GetMapping` | 处理 GET 请求 |
| `@PostMapping` | 处理 POST 请求 |
| `@PathVariable` | 获取 URL 路径参数 |
| `@RequestBody` | 获取请求体 |
| `@Autowired` | 自动注入依赖 |
| `@Service` | 标记为服务类 |
| `@Repository` | 标记为数据访问类 |
| `@Entity` | 标记为数据库实体 |

---

## 5. 练习任务

### 任务 1：运行项目
1. 在项目根目录执行：`mvn spring-boot:run`
2. 访问：`http://localhost:8080/api/v1/hello`
3. 看到输出：`Hello, AI QC!`

### 任务 2：创建新接口
创建一个 `/api/v1/time` 接口，返回当前时间：

```java
@GetMapping("/time")
public String getCurrentTime() {
    return LocalDateTime.now().toString();
}
```

### 任务 3：创建用户类
创建一个 `User` 类，包含姓名和邮箱，并提供 GET/POST 接口。

---

## 6. 下节预告

**第2课：数据库操作与实体类**
- JPA 与数据库交互
- 实体类定义
- CRUD 操作
- 与 Python SQLAlchemy 对比

---

## 📚 学习资源

1. **官方文档**：https://spring.io/guides
2. **Java 教程**：https://www.w3cschool.cn/java/
3. **Spring Boot 实战**：本书推荐

有任何问题随时问我！🚀
