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
        System.out.println("📚 访问 http://localhost:8080/api/v1/hello 测试接口");
    }
}
