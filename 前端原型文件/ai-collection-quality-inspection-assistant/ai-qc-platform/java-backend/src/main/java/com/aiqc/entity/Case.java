package com.aiqc.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

/**
 * 案件实体类（对应数据库表）
 * 
 * 知识点：
 * - @Entity: 标记为JPA实体类
 * - @Table: 指定数据库表名
 * - @Id: 主键
 * - @GeneratedValue: 主键生成策略
 * 
 * 对比Python SQLAlchemy:
 * Java: @Entity + 类
 * Python: class Case(Base): __tablename__ = 'cases'
 */
@Entity
@Table(name = "cases")
@Data  // Lombok: 自动生成getter/setter/toString/equals/hashCode
@NoArgsConstructor  // 无参构造
@AllArgsConstructor // 全参构造
public class Case {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    
    @Column(name = "case_no", unique = true, nullable = false)
    private String caseNo;
    
    @Column(name = "customer_name", nullable = false)
    private String customerName;
    
    @Column(name = "phone")
    private String phone;
    
    @Column(name = "overdue_amount")
    private Double overdueAmount;
    
    @Column(name = "overdue_days")
    private Integer overdueDays;
    
    @Column(name = "status")
    private String status;  // '待分析', '分析中', '已完成'
    
    @Column(name = "risk_level")
    private String riskLevel;  // '高', '中', '低', '-'
    
    @Column(name = "total_score")
    private Integer totalScore;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    /**
     * 实体生命周期回调
     * 创建前自动设置时间
     */
    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    /**
     * 更新前自动设置时间
     */
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
