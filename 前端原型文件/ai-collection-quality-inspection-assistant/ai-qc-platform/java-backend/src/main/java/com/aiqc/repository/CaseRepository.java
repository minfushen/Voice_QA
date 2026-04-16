package com.aiqc.repository;

import com.aiqc.entity.Case;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 案件数据访问层（DAO层）
 * 
 * 知识点：
 * - @Repository: 标记为数据访问组件
 * - JpaRepository<实体类, 主键类型>: 继承Spring Data JPA的基础CRUD方法
 * 
 * 对比Python SQLAlchemy:
 * Java: 接口继承JpaRepository，自动生成实现
 * Python: db.session.query(Case).all()
 */
@Repository
public interface CaseRepository extends JpaRepository<Case, String> {
    
    /**
     * 根据案件编号查询
     * Spring Data JPA会自动实现：findBy + 属性名
     * 
     * 对比Python:
     * Case.query.filter_by(case_no=caseNo).first()
     */
    Optional<Case> findByCaseNo(String caseNo);
    
    /**
     * 根据客户姓名模糊查询
     * Containing = LIKE %value%
     */
    List<Case> findByCustomerNameContaining(String customerName);
    
    /**
     * 根据风险等级查询
     */
    List<Case> findByRiskLevel(String riskLevel);
    
    /**
     * 根据状态查询
     */
    List<Case> findByStatusOrderByCreatedAtDesc(String status);
    
    /**
     * 自定义查询：查询高风险且未完成的案件
     * @Query: 使用JPQL（类似SQL，但操作的是实体类）
     */
    @Query("SELECT c FROM Case c WHERE c.riskLevel = '高' AND c.status != '已完成'")
    List<Case> findHighRiskUnfinishedCases();
    
    /**
     * 统计各风险等级的案件数量
     */
    @Query("SELECT c.riskLevel, COUNT(c) FROM Case c GROUP BY c.riskLevel")
    List<Object[]> countByRiskLevel();
}
