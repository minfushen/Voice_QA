package com.aiqc.controller;

import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

/**
 * 测试控制器 - 第1课：Hello World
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
     * 
     * 知识点：
     * - @GetMapping：处理 GET 请求
     * - 返回 String 类型，Spring 会自动转为 text/plain
     */
    @GetMapping("/hello")
    public String sayHello() {
        return "Hello, AI QC! 欢迎使用 Java + Spring Boot!";
    }
    
    /**
     * 带路径参数的 GET 请求
     * 访问：http://localhost:8080/api/v1/hello/Alice
     * 
     * 知识点：
     * - @PathVariable：从 URL 路径中获取参数
     * - {name} 是占位符，会被映射到方法参数
     */
    @GetMapping("/hello/{name}")
    public String sayHelloTo(@PathVariable String name) {
        return "Hello, " + name + "! 欢迎学习 Java!";
    }
    
    /**
     * 获取当前时间
     * 访问：http://localhost:8080/api/v1/time
     * 
     * 知识点：
     * - LocalDateTime：Java 8 引入的日期时间类
     * - toString()：转为字符串
     */
    @GetMapping("/time")
    public String getCurrentTime() {
        return "当前时间：" + LocalDateTime.now().toString();
    }
    
    /**
     * POST 请求示例
     * 访问：POST http://localhost:8080/api/v1/echo
     * Body: {"message": "Hello"}
     * 
     * 知识点：
     * - @PostMapping：处理 POST 请求
     * - @RequestBody：获取请求体中的数据
     */
    @PostMapping("/echo")
    public String echo(@RequestBody String message) {
        return "Echo: " + message;
    }
    
    /**
     * 带查询参数的 GET 请求
     * 访问：http://localhost:8080/api/v1/greet?name=Alice&age=25
     * 
     * 知识点：
     * - @RequestParam：从 URL 查询参数中获取值
     * - required = false：参数可选
     * - defaultValue：默认值
     */
    @GetMapping("/greet")
    public String greet(
            @RequestParam String name,
            @RequestParam(required = false, defaultValue = "18") int age) {
        return String.format("你好，%s！你的年龄是 %d 岁。", name, age);
    }
}
