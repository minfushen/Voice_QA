package com.aiqc.controller;

import com.aiqc.entity.Case;
import com.aiqc.service.CaseService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 案件控制器（Controller层）
 *
 * 三层架构职责：
 * 1. Controller: 接收HTTP请求，参数校验，调用Service，返回响应
 * 2. Service: 业务逻辑，事务管理
 * 3. Repository: 数据访问
 *
 * 对比Python Flask/FastAPI:
 * Java: @RestController + 方法注解
 * Python: @app.get("/cases") / @router.get("/cases")
 */
@RestController
@RequestMapping("/api/v1/cases")
@RequiredArgsConstructor
@Slf4j
public class CaseController {

    /**
     * 依赖注入：Service层
     *
     * 对比Python:
     * Java: private final CaseService caseService;（构造器注入）
     * Python: case_service = CaseService(db)
     */
    private final CaseService caseService;

    /**
     * 查询所有案件
     * GET /api/v1/cases
     *
     * 对比Python:
     * @app.get("/cases")
     * def get_cases(): ...
     */
    @GetMapping
    public ResponseEntity<List<Case>> getAllCases() {
        log.info("收到查询所有案件请求");
        List<Case> cases = caseService.findAll();
        return ResponseEntity.ok(cases);
    }

    /**
     * 根据ID查询案件
     * GET /api/v1/cases/{id}
     *
     * @PathVariable: 从URL路径中获取参数
     */
    @GetMapping("/{id}")
    public ResponseEntity<Case> getCaseById(@PathVariable String id) {
        log.info("收到查询案件请求: id={}", id);
        return caseService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * 创建案件
     * POST /api/v1/cases
     *
     * @RequestBody: 从请求体中获取JSON数据，自动转为Case对象
     *
     * 对比Python:
     * @app.post("/cases")
     * def create_case(case: CaseCreate): ...
     */
    @PostMapping
    public ResponseEntity<Case> createCase(@RequestBody Case caseEntity) {
        log.info("收到创建案件请求: {}", caseEntity.getCustomerName());
        Case savedCase = caseService.createCase(caseEntity);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedCase);
    }

    /**
     * 更新案件
     * PUT /api/v1/cases/{id}
     */
    @PutMapping("/{id}")
    public ResponseEntity<Case> updateCase(
            @PathVariable String id,
            @RequestBody Case caseEntity) {
        log.info("收到更新案件请求: id={}", id);
        Case updatedCase = caseService.updateCase(id, caseEntity);
        return ResponseEntity.ok(updatedCase);
    }

    /**
     * 删除案件
     * DELETE /api/v1/cases/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCase(@PathVariable String id) {
        log.info("收到删除案件请求: id={}", id);
        caseService.deleteCase(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * 搜索案件
     * GET /api/v1/cases/search?keyword=xxx
     *
     * @RequestParam: 从URL查询参数中获取值
     */
    @GetMapping("/search")
    public ResponseEntity<List<Case>> searchCases(
            @RequestParam String keyword) {
        log.info("收到搜索案件请求: keyword={}", keyword);
        List<Case> cases = caseService.searchCases(keyword);
        return ResponseEntity.ok(cases);
    }

    /**
     * 获取高风险案件
     * GET /api/v1/cases/high-risk
     */
    @GetMapping("/high-risk")
    public ResponseEntity<List<Case>> getHighRiskCases() {
        log.info("收到获取高风险案件请求");
        List<Case> cases = caseService.getHighRiskCases();
        return ResponseEntity.ok(cases);
    }

    /**
     * 更新案件分析结果（供Python AI服务回调）
     * POST /api/v1/cases/{id}/analysis-result
     */
    @PostMapping("/{id}/analysis-result")
    public ResponseEntity<Case> updateAnalysisResult(
            @PathVariable String id,
            @RequestBody AnalysisResultRequest request) {
        log.info("收到分析结果: id={}, score={}, riskLevel={}",
                id, request.getScore(), request.getRiskLevel());
        Case updatedCase = caseService.updateAnalysisResult(
                id, request.getScore(), request.getRiskLevel());
        return ResponseEntity.ok(updatedCase);
    }

    /**
     * 内部类：分析结果请求DTO
     *
     * DTO (Data Transfer Object): 数据传输对象
     * 用于接收请求数据，不包含业务逻辑
     */
    public static class AnalysisResultRequest {
        private Integer score;
        private String riskLevel;

        // Getter和Setter
        public Integer getScore() {
            return score;
        }

        public void setScore(Integer score) {
            this.score = score;
        }

        public String getRiskLevel() {
            return riskLevel;
        }

        public void setRiskLevel(String riskLevel) {
            this.riskLevel = riskLevel;
        }
    }
}
