package com.aiqc.service;

import com.aiqc.entity.Case;
import com.aiqc.repository.CaseRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * 案件业务逻辑层（Service层）
 *
 * 知识点：
 * - @Service: 标记为业务逻辑组件
 * - @Transactional: 事务管理
 * - @RequiredArgsConstructor: Lombok生成构造方法，用于依赖注入
 * - @Slf4j: 日志记录
 *
 * 三层架构职责：
 * 1. Controller: 接收请求，参数校验，返回响应
 * 2. Service: 业务逻辑，事务管理，调用DAO
 * 3. Repository: 数据访问，数据库操作
 */
@Service
@RequiredArgsConstructor  // 自动生成包含final字段的构造方法
@Slf4j  // 自动生成日志对象log
public class CaseService {

    /**
     * 依赖注入：Spring会自动注入CaseRepository实例
     *
     * 对比Python:
     * Java: private final CaseRepository caseRepository;（构造器注入）
     * Python: def __init__(self, db: Session): self.db = db
     */
    private final CaseRepository caseRepository;

    /**
     * 查询所有案件
     */
    public List<Case> findAll() {
        log.info("查询所有案件");
        return caseRepository.findAll();
    }

    /**
     * 根据ID查询案件
     */
    public Optional<Case> findById(String id) {
        log.info("根据ID查询案件: {}", id);
        return caseRepository.findById(id);
    }

    /**
     * 根据案件编号查询
     */
    public Optional<Case> findByCaseNo(String caseNo) {
        log.info("根据案件编号查询: {}", caseNo);
        return caseRepository.findByCaseNo(caseNo);
    }

    /**
     * 创建案件
     *
     * @Transactional: 事务注解，确保数据一致性
     * 如果方法执行过程中抛出异常，会自动回滚事务
     */
    @Transactional
    public Case createCase(Case caseEntity) {
        log.info("创建案件: {}", caseEntity.getCaseNo());

        // 生成案件编号（如果未提供）
        if (caseEntity.getCaseNo() == null || caseEntity.getCaseNo().isEmpty()) {
            caseEntity.setCaseNo(generateCaseNo());
        }

        // 设置初始状态
        if (caseEntity.getStatus() == null) {
            caseEntity.setStatus("待分析");
        }

        // 设置初始风险等级
        if (caseEntity.getRiskLevel() == null) {
            caseEntity.setRiskLevel("-");
        }

        // 设置初始分数
        if (caseEntity.getTotalScore() == null) {
            caseEntity.setTotalScore(0);
        }

        return caseRepository.save(caseEntity);
    }

    /**
     * 更新案件
     */
    @Transactional
    public Case updateCase(String id, Case caseEntity) {
        log.info("更新案件: {}", id);

        // 先查询是否存在
        Case existingCase = caseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("案件不存在: " + id));

        // 更新字段（只更新非空字段）
        if (caseEntity.getCustomerName() != null) {
            existingCase.setCustomerName(caseEntity.getCustomerName());
        }
        if (caseEntity.getPhone() != null) {
            existingCase.setPhone(caseEntity.getPhone());
        }
        if (caseEntity.getOverdueAmount() != null) {
            existingCase.setOverdueAmount(caseEntity.getOverdueAmount());
        }
        if (caseEntity.getOverdueDays() != null) {
            existingCase.setOverdueDays(caseEntity.getOverdueDays());
        }
        if (caseEntity.getStatus() != null) {
            existingCase.setStatus(caseEntity.getStatus());
        }
        if (caseEntity.getRiskLevel() != null) {
            existingCase.setRiskLevel(caseEntity.getRiskLevel());
        }
        if (caseEntity.getTotalScore() != null) {
            existingCase.setTotalScore(caseEntity.getTotalScore());
        }

        return caseRepository.save(existingCase);
    }

    /**
     * 删除案件
     */
    @Transactional
    public void deleteCase(String id) {
        log.info("删除案件: {}", id);
        caseRepository.deleteById(id);
    }

    /**
     * 搜索案件
     */
    public List<Case> searchCases(String keyword) {
        log.info("搜索案件: {}", keyword);
        return caseRepository.findByCustomerNameContaining(keyword);
    }

    /**
     * 获取高风险案件
     */
    public List<Case> getHighRiskCases() {
        log.info("获取高风险案件");
        return caseRepository.findByRiskLevel("高");
    }

    /**
     * 更新案件分析结果
     *
     * 这个方法会被Python AI服务回调
     */
    @Transactional
    public Case updateAnalysisResult(String id, Integer score, String riskLevel) {
        log.info("更新案件分析结果: {}, score={}, riskLevel={}", id, score, riskLevel);

        Case caseEntity = caseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("案件不存在: " + id));

        caseEntity.setTotalScore(score);
        caseEntity.setRiskLevel(riskLevel);
        caseEntity.setStatus("已完成");

        return caseRepository.save(caseEntity);
    }

    /**
     * 生成案件编号
     */
    private String generateCaseNo() {
        return "CASE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
