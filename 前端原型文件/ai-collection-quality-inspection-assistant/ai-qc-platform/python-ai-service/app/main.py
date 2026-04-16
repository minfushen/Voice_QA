"""
Python AI 服务 - 质检分析引擎
与 Java 后端通过 HTTP API 通信
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import os

# 创建 FastAPI 应用
app = FastAPI(
    title="AI QC Analysis Service",
    description="AI 质检分析服务 - Python 版",
    version="1.0.0"
)


# 数据模型（类似 Java 的 DTO/VO）
class DialogueSegment(BaseModel):
    """对话片段模型"""
    id: str
    start: int
    end: int
    speaker: str  # 'agent' 或 'customer'
    text: str
    emotion: str  # 'happy', 'neutral', 'angry', 'sad', 'anxious'


class AnalysisRequest(BaseModel):
    """分析请求模型"""
    case_id: str
    segments: List[DialogueSegment]


class ViolationItem(BaseModel):
    """违规项模型"""
    id: str
    rule: str
    description: str
    evidence: str
    deduction: int
    timestamp: int
    severity: str  # '严重违规', '一般违规', '服务瑕疵'
    confidence: float
    reasoning: str


class AnalysisResult(BaseModel):
    """分析结果模型"""
    case_id: str
    score: int  # 0-100
    risk_level: str  # '高', '中', '低'
    violations: List[ViolationItem]
    summary: str
    suggestions: List[str]
    
    # 客户画像
    repayment_will: str  # '高', '中', '低'
    economic_status: str  # '困难', '一般', '稳定'
    negotiation_attitude: str  # '配合', '犹豫', '对抗', '回避'
    complaint_risk: str  # '高', '中', '低'


# 模拟 AI 分析引擎
class AIAnalysisEngine:
    """AI 质检分析引擎"""
    
    def analyze(self, segments: List[DialogueSegment]) -> AnalysisResult:
        """
        分析对话内容，返回质检结果
        
        实际项目中，这里会调用：
        - 语音转文字 API
        - 大模型（Gemini/Claude）进行质检分析
        - 情绪识别模型
        """
        
        # 模拟分析逻辑
        violations = []
        agent_segments = [s for s in segments if s.speaker == 'agent']
        customer_segments = [s for s in segments if s.speaker == 'customer']
        
        # 检测违规
        for seg in agent_segments:
            if '坐牢' in seg.text or '黑名单' in seg.text:
                violations.append(ViolationItem(
                    id=f"v_{seg.id}",
                    rule="禁止威胁恐吓",
                    description="坐席使用了威胁性语言",
                    evidence=seg.text,
                    deduction=30,
                    timestamp=seg.start,
                    severity="严重违规",
                    confidence=0.95,
                    reasoning="语句中包含'坐牢'、'黑名单'等威胁性词汇"
                ))
        
        # 计算分数
        total_deduction = sum(v.deduction for v in violations)
        score = max(0, 100 - total_deduction)
        
        # 确定风险等级
        if any(v.severity == "严重违规" for v in violations):
            risk_level = "高"
        elif violations:
            risk_level = "中"
        else:
            risk_level = "低"
        
        # 分析客户画像
        repayment_will = "中"
        economic_status = "一般"
        negotiation_attitude = "犹豫"
        complaint_risk = "低"
        
        for seg in customer_segments:
            if '还' in seg.text and ('明天' in seg.text or '后天' in seg.text):
                repayment_will = "高"
            if '没钱' in seg.text or '困难' in seg.text:
                economic_status = "困难"
            if '投诉' in seg.text:
                complaint_risk = "高"
                negotiation_attitude = "对抗"
        
        return AnalysisResult(
            case_id="test_case",
            score=score,
            risk_level=risk_level,
            violations=violations,
            summary=f"分析完成，发现 {len(violations)} 处违规，综合得分 {score} 分",
            suggestions=["加强合规培训", "提升服务态度"],
            repayment_will=repayment_will,
            economic_status=economic_status,
            negotiation_attitude=negotiation_attitude,
            complaint_risk=complaint_risk
        )


# 初始化分析引擎
ai_engine = AIAnalysisEngine()


# API 路由
@app.get("/")
async def root():
    """根路径 - 健康检查"""
    return {
        "service": "AI QC Analysis Service",
        "version": "1.0.0",
        "status": "running"
    }


@app.get("/health")
async def health_check():
    """健康检查接口"""
    return {"status": "healthy", "timestamp": "2024-01-01T00:00:00Z"}


@app.post("/analyze", response_model=AnalysisResult)
async def analyze_dialogue(request: AnalysisRequest):
    """
    分析对话内容
    
    Java 后端会调用这个接口，传入对话片段，返回分析结果
    """
    try:
        result = ai_engine.analyze(request.segments)
        result.case_id = request.case_id
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/analyze/async")
async def analyze_dialogue_async(request: AnalysisRequest):
    """
    异步分析对话（用于长对话）
    
    返回任务 ID，Java 后端可以通过任务 ID 查询进度
    """
    # 实际项目中，这里会将任务放入 Celery 队列
    return {
        "task_id": f"task_{request.case_id}",
        "status": "pending",
        "message": "分析任务已提交"
    }


# 启动服务
if __name__ == "__main__":
    import uvicorn
    
    print("🚀 Python AI 服务启动中...")
    print("📚 访问 http://localhost:8000/docs 查看 API 文档")
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True  # 开发模式自动重载
    )
