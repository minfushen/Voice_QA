# AI催收质检助手 × RuoYi-Vue-Pro 融合开发技术文档

## 第二部分：AI服务层、安全设计与实施路线图

---

## 七、AI服务层设计

### 7.1 AI服务架构

#### 7.1.1 整体架构

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           AI分析服务架构                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────┐   │
│  │                        REST API 层                                  │   │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐            │   │
│  │  │  录音上传    │ │  任务查询    │ │  结果回调    │            │   │
│  │  │  /upload    │ │  /status    │ │  /callback  │            │   │
│  │  └──────────────┘ └──────────────┘ └──────────────┘            │   │
│  └───────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│  ┌───────────────────────────────────────────────────────────────────┐   │
│  │                        任务调度层                                  │   │
│  │  ┌─────────────────────────────────────────────────────────────┐ │   │
│  │  │                    Celery Task Queue                         │ │   │
│  │  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐     │ │   │
│  │  │  │ transcribe   │ │ analyze      │ │  evaluate    │     │ │   │
│  │  │  │ 语音转写任务 │ │ AI分析任务   │ │ 质检评估任务 │     │ │   │
│  │  │  └──────────────┘ └──────────────┘ └──────────────┘     │ │   │
│  │  └─────────────────────────────────────────────────────────────┘ │   │
│  └───────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│  ┌───────────────────────────────────────────────────────────────────┐   │
│  │                        AI处理层                                     │   │
│  │                                                                     │   │
│  │  ┌─────────────────────────────────────────────────────────────┐ │   │
│  │  │                   LangChain Agent                           │ │   │
│  │  │  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐ │ │   │
│  │  │  │ 转写Agent │ │ 质检Agent │ │ 风险Agent │ │ 画像Agent │ │ │   │
│  │  │  └───────────┘ └───────────┘ └───────────┘ └───────────┘ │ │   │
│  │  │                      ↓ CoT Reasoning                       │ │   │
│  │  └─────────────────────────────────────────────────────────────┘ │   │
│  │                                                                     │   │
│  │  ┌─────────────────────────────────────────────────────────────┐ │   │
│  │  │                   LLM 调用层                                  │ │   │
│  │  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐      │ │   │
│  │  │  │  DeepSeek    │ │  Claude     │ │  GPT-4      │      │ │   │
│  │  │  │  (主用)     │ │  (备用)     │ │  (备用)     │      │ │   │
│  │  │  └──────────────┘ └──────────────┘ └──────────────┘      │ │   │
│  │  └─────────────────────────────────────────────────────────────┘ │   │
│  │                                                                     │   │
│  │  ┌─────────────────────────────────────────────────────────────┐ │   │
│  │  │                   专项模型层                                  │ │   │
│  │  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐      │ │   │
│  │  │  │  FunASR     │ │  情绪识别    │ │  ASR        │      │ │   │
│  │  │  │  语音转写+分离│ │  NLP模型     │ │  方言识别    │      │ │   │
│  │  │  └──────────────┘ └──────────────┘ └──────────────┘      │ │   │
│  │  └─────────────────────────────────────────────────────────────┘ │   │
│  └───────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### 7.1.2 技术栈

| 技术组件 | 版本 | 用途 | 说明 |
|---------|------|------|------|
| **FastAPI** | 0.109+ | Web框架 | 高性能异步API |
| **LangChain** | 0.2.x | LLM编排 | Agent框架 |
| **LangGraph** | 0.1.x | Agent状态机 | 工作流编排 |
| **DeepSeek** | API | 主LLM | 高性价比 |
| **FunASR** | 1.0+ | 语音识别+分离 | 阿里巴巴开源，本地部署 |
| **Celery** | 5.3.x | 异步任务 | 任务队列 |
| **Redis** | 7.x | 任务状态 | 分布式队列 |
| **PostgreSQL** | 15.x | 结果存储 | 向量数据库可选 |

### 7.2 核心服务设计

#### 7.2.1 语音转写服务（基于本地FunASR）

> **技术方案**：采用本地部署的 FunASR 服务（阿里达摩院开源）
> - API地址：`POST http://localhost:8000/transcribe`
> - 支持：语音识别 + 说话人分离（Diarization）
> - 优势：无需GPU本地推理、双声轨分离、阿里官方支持

```python
# services/transcriber.py
import aiofiles
import asyncio
import json
from typing import List, Optional
from dataclasses import dataclass
from enum import Enum

class SpeakerRole(str, Enum):
    """说话人角色"""
    AGENT = "坐席"  # 催收坐席
    CUSTOMER = "客户"  # 贷款客户
    UNKNOWN = "未知"


@dataclass
class DialogueSegment:
    """对话片段"""
    id: str
    speaker: SpeakerRole  # 说话人角色
    start_ms: int  # 起始毫秒
    end_ms: int  # 结束毫秒
    text: str  # 文本内容
    confidence: float  # 置信度 0-1


@dataclass
class TranscriptionResult:
    """转写结果"""
    task_id: str  # 任务ID
    full_text: str  # 完整文本
    segments: List[DialogueSegment]  # 对话片段
    duration_seconds: float  # 总时长
    agent_text: str  # 坐席话术
    customer_text: str  # 客户话术
    speaker_stats: dict  # 说话人统计


class FunASRClient:
    """
    FunASR本地服务客户端
    
    服务地址：http://localhost:8000
    API: POST /transcribe
    """
    
    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url
        self.transcribe_url = f"{base_url}/transcribe"
        self.health_url = f"{base_url}/health"
    
    async def health_check(self) -> bool:
        """健康检查"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(self.health_url) as resp:
                    return resp.status == 200
        except:
            return False
    
    async def transcribe_with_diarization(
        self,
        audio_path: str,
        speaker_count: int = 2,
        language: str = "zh"
    ) -> TranscriptionResult:
        """
        转写 + 说话人分离
        
        Args:
            audio_path: 录音文件路径
            speaker_count: 说话人数量（默认2：坐席+客户）
            language: 语言（默认中文）
        
        Returns:
            TranscriptionResult: 转写结果
        """
        import aiohttp
        
        # 1. 读取音频文件
        async with aiofiles.open(audio_path, 'rb') as f:
            audio_content = await f.read()
        
        # 2. 构建请求（支持说话人分离）
        # FunASR API 参数：
        # - speaker_count: 指定说话人数量
        # - enable_diarization: 开启说话人分离
        files = {
            'file': ('audio.wav', audio_content, 'audio/wav'),
            'speaker_count': (None, str(speaker_count)),
            'language': (None, language),
            'enable_diarization': (None, 'true'),
            'return_raw_text': (None, 'false'),  # 返回带标点的文本
            'use_itn': (None, 'true')  # 智能文本规整
        }
        
        # 3. 调用FunASR API
        async with aiohttp.ClientSession() as session:
            async with session.post(
                self.transcribe_url,
                files=files,
                timeout=aiohttp.ClientTimeout(total=300)  # 5分钟超时
            ) as response:
                
                if response.status != 200:
                    raise Exception(f"FunASR调用失败: {response.status}")
                
                result = await response.json()
        
        # 4. 解析结果
        return self._parse_result(result, audio_path)
    
    def _parse_result(
        self, 
        api_result: dict, 
        audio_path: str
    ) -> TranscriptionResult:
        """
        解析FunASR返回结果
        
        FunASR返回格式示例：
        {
            "code": 0,
            "msg": "success",
            "result": {
                "task_id": "xxx",
                "text": "坐席:您好,请问是张先生吗? 客户:是的,我是。",
                "timestamp": [
                    [0, 5000, "Speaker_1", "您好,请问是张先生吗?"],
                    [0, 5000, "Speaker_2", "是的,我是。"]
                ]
            }
        }
        """
        result = api_result.get("result", {})
        
        # 解析时间戳片段
        raw_segments = result.get("timestamp", [])
        segments = []
        
        for i, seg in enumerate(raw_segments):
            start_ms, end_ms, speaker, text = seg
            
            # 映射说话人标签
            if "Speaker_1" in speaker or "1" in speaker:
                speaker_role = SpeakerRole.AGENT  # 假设Speaker_1是坐席
            elif "Speaker_2" in speaker or "2" in speaker:
                speaker_role = SpeakerRole.CUSTOMER  # 假设Speaker_2是客户
            else:
                speaker_role = SpeakerRole.UNKNOWN
            
            segments.append(DialogueSegment(
                id=f"seg_{i}",
                speaker=speaker_role,
                start_ms=start_ms,
                end_ms=end_ms,
                text=text,
                confidence=0.95  # FunASR不直接返回置信度，使用默认值
            ))
        
        # 分离坐席和客户文本
        agent_texts = [s.text for s in segments if s.speaker == SpeakerRole.AGENT]
        customer_texts = [s.text for s in segments if s.speaker == SpeakerRole.CUSTOMER]
        
        # 计算时长
        duration_seconds = 0
        if segments:
            duration_seconds = max(s.end_ms for s in segments) / 1000
        
        return TranscriptionResult(
            task_id=result.get("task_id", ""),
            full_text=result.get("text", ""),
            segments=segments,
            duration_seconds=duration_seconds,
            agent_text=" ".join(agent_texts),
            customer_text=" ".join(customer_texts),
            speaker_stats={
                "agent_count": len(agent_texts),
                "customer_count": len(customer_texts),
                "unknown_count": len([s for s in segments if s.speaker == SpeakerRole.UNKNOWN])
            }
        )


class TranscriberService:
    """
    语音转写服务（基于本地FunASR）
    
    功能：
    1. 调用FunASR进行语音识别
    2. 自动说话人分离（区分坐席/客户）
    3. 支持双声轨预处理（备用方案）
    """
    
    def __init__(self, funasr_url: str = "http://localhost:8000"):
        self.funasr_client = FunASRClient(funasr_url)
    
    async def transcribe(
        self,
        audio_path: str,
        enable_diarization: bool = True,
        speaker_count: int = 2
    ) -> TranscriptionResult:
        """
        语音转写
        
        Args:
            audio_path: 录音文件路径
            enable_diarization: 是否开启说话人分离
            speaker_count: 说话人数量
        
        Returns:
            TranscriptionResult: 转写结果
        """
        if enable_diarization:
            # 使用FunASR的说话人分离功能
            return await self.funasr_client.transcribe_with_diarization(
                audio_path=audio_path,
                speaker_count=speaker_count
            )
        else:
            # 纯转写（不分说话人）
            return await self._transcribe_simple(audio_path)
    
    async def _transcribe_simple(self, audio_path: str) -> TranscriptionResult:
        """简单转写（不分离说话人）"""
        # 复用分离逻辑，但不区分说话人
        result = await self.funasr_client.transcribe_with_diarization(
            audio_path=audio_path,
            speaker_count=1
        )
        # 将所有片段标记为未知
        for seg in result.segments:
            seg.speaker = SpeakerRole.UNKNOWN
        return result
    
    async def transcribe_dual_channel(
        self,
        audio_path: str
    ) -> TranscriptionResult:
        """
        双声道分别转写（备用方案）
        
        适用场景：FunASR说话人分离效果不佳时使用
        
        处理流程：
        1. 使用ffmpeg分离左右声道
        2. 分别调用FunASR转写
        3. 合并结果
        """
        import subprocess
        import asyncio
        
        # 1. 分离声道
        left_path = audio_path.replace('.wav', '_left.wav')
        right_path = audio_path.replace('.wav', '_right.wav')
        
        cmd = [
            'ffmpeg', '-y', '-i', audio_path,
            '-map_channel', '0.0.0', left_path,
            '-map_channel', '0.0.1', right_path
        ]
        
        proc = await asyncio.create_subprocess_exec(*cmd)
        await proc.communicate()
        
        # 2. 并行转写
        left_task = self._transcribe_single(left_path, SpeakerRole.AGENT)
        right_task = self._transcribe_single(right_path, SpeakerRole.CUSTOMER)
        
        left_result, right_result = await asyncio.gather(
            left_task, right_task
        )
        
        # 3. 合并结果
        merged = left_result
        merged.segments.extend(right_result.segments)
        merged.segments.sort(key=lambda x: x.start_ms)
        
        merged.full_text = f"坐席: {merged.agent_text} 客户: {merged.customer_text}"
        
        # 清理临时文件
        for path in [left_path, right_path]:
            import os
            if os.path.exists(path):
                os.remove(path)
        
        return merged
    
    async def _transcribe_single(
        self, 
        audio_path: str, 
        speaker: SpeakerRole
    ) -> TranscriptionResult:
        """转写单个声道"""
        result = await self.funasr_client.transcribe_with_diarization(
            audio_path=audio_path,
            speaker_count=1
        )
        # 标记说话人角色
        for seg in result.segments:
            seg.speaker = speaker
        return result
```

#### 7.2.1.1 FunASR服务部署

```bash
# 1. 安装FunASR
pip install funasr modelscope

# 2. 下载预训练模型（首次自动下载）
# 模型会自动下载到 ~/.cache/modelscope/hub

# 3. 启动服务
funasr-server --host 0.0.0.0 --port 8000 \
    --model paraformer-zh \
    --vad-model fsmn-vad \
    --punctuator-model ctb-punc \
    --spk-model cam++

# 4. Docker部署（推荐）
docker run -d -p 8000:8000 \
    --name funasr-server \
    --gpus all \
    registry.cn-hangzhou.aliyuncs.com/funasr/funasr:latest
```

#### 7.2.1.2 说话人分离效果优化

| 问题 | 解决方案 |
|-----|---------|
| 说话人标签混乱 | 明确指定 `speaker_count=2` |
| 角色识别错误 | 使用双声道预处理方案 |
| 识别准确率低 | 确保音频采样率≥8kHz |
| 大文件处理慢 | 分批次处理（每批次60秒） |

```python
# 批量转写示例
async def batch_transcribe(
    self, 
    audio_paths: List[str]
) -> List[TranscriptionResult]:
    """批量转写"""
    tasks = [self.transcribe(path) for path in audio_paths]
    return await asyncio.gather(*tasks, return_exceptions=True)
```

#### 7.2.2 AI质检分析服务

```python
# services/analyzer.py
from langchain.agents import AgentExecutor
from langchain.prompts import ChatPromptTemplate
from langchain.output_parsers import PydanticOutputParser
from pydantic import BaseModel, Field

class AIAnalyzerService:
    """
    AI质检分析服务
    核心功能：违规检测、风险评估、客户画像生成
    """
    
    def __init__(self, llm: BaseChatModel):
        self.llm = llm
        self.rule_engine = RuleEngine()
        
        # 初始化Agent
        self.analysis_agent = self._create_analysis_agent()
    
    async def analyze(
        self,
        transcript: TranscriptionResult,
        rules: List[QCRule],
        context: AnalysisContext
    ) -> AIAnalysisResult:
        """
        综合AI分析
        
        流程：
        1. 规则匹配 → 2. 深度分析 → 3. 风险评估 → 4. 画像生成
        """
        
        # 1. 快速规则匹配（过滤明显违规）
        rule_matches = self.rule_engine.batch_match(
            transcript.segments, 
            rules
        )
        
        # 2. AI深度分析（针对复杂场景）
        ai_analysis = await self._ai_analyze(
            transcript=transcript,
            rule_matches=rule_matches,
            context=context
        )
        
        # 3. 风险评估
        risk_assessment = self._assess_risk(
            ai_analysis=ai_analysis,
            rule_matches=rule_matches
        )
        
        # 4. 客户画像生成
        customer_profile = self._generate_profile(
            transcript=transcript,
            risk_assessment=risk_assessment
        )
        
        # 5. 构建最终结果
        result = AIAnalysisResult(
            summary=ai_analysis.summary,
            violations=self._merge_violations(rule_matches, ai_analysis.violations),
            risk_level=risk_assessment.level,
            risk_score=risk_assessment.score,
            customer_profile=customer_profile,
            suggestions=ai_analysis.suggestions,
            confidence=ai_analysis.confidence,
            reasoning_chain=ai_analysis.reasoning_chain
        )
        
        return result
    
    async def _ai_analyze(
        self,
        transcript: TranscriptionResult,
        rule_matches: List[RuleMatch],
        context: AnalysisContext
    ) -> AIAnalysisOutput:
        """
        AI深度分析（使用CoT推理）
        
        思维链：
        1. 理解对话内容
        2. 分析双方态度
        3. 识别潜在风险
        4. 评估合规性
        5. 给出结论
        """
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", self._get_system_prompt()),
            ("human", """
            ## 对话内容
            {transcript}
            
            ## 已匹配规则
            {rule_matches}
            
            ## 分析上下文
            {context}
            
            ## 输出要求
            {format_instructions}
            """)
        ])
        
        chain = prompt | self.llm | PydanticOutputParser(
            pydantic_object=AIAnalysisOutput
        )
        
        result = await chain.ainvoke({
            "transcript": self._format_transcript(transcript),
            "rule_matches": self._format_matches(rule_matches),
            "context": context.model_dump_json(),
            "format_instructions": self.output_parser.get_format_instructions()
        })
        
        return result


@dataclass
class AIAnalysisResult:
    """AI分析结果"""
    summary: str                           # AI摘要
    violations: List[ViolationItem]        # 违规项列表
    risk_level: RiskLevel                  # 风险等级
    risk_score: int                       # 风险评分(0-100)
    customer_profile: CustomerProfile       # 客户画像
    suggestions: List[str]                # 建议话术
    confidence: float                      # 置信度
    reasoning_chain: List[str]            # 推理链
    thinking_process: str                 # 思考过程(用于展示)
```

#### 7.2.3 规则引擎服务

```python
# services/rule_engine.py
from typing import List, Optional
from dataclasses import dataclass
import re

@dataclass
class QCRule:
    """质检规则"""
    id: str
    code: str
    name: str
    category: str
    severity: str              # 严重违规/一般违规/服务瑕疵
    deduction: int             # 扣分
    rule_type: str             # keyword/semantic/regex/composite
    config: dict              # 规则配置


class RuleEngine:
    """
    规则引擎
    支持：关键词匹配、语义分析、正则匹配、复合规则
    """
    
    def __init__(self):
        self.keyword_rules: List[KeywordRule] = []
        self.semantic_rules: List[SemanticRule] = []
        self.regex_rules: List[RegexRule] = []
        
    def add_rule(self, rule: QCRule):
        """添加规则"""
        if rule.rule_type == "keyword":
            self.keyword_rules.append(KeywordRule(rule))
        elif rule.rule_type == "semantic":
            self.semantic_rules.append(SemanticRule(rule))
        elif rule.rule_type == "regex":
            self.regex_rules.append(RegexRule(rule))
    
    def batch_match(
        self, 
        segments: List[DialogueSegment],
        rules: List[QCRule]
    ) -> List[RuleMatch]:
        """
        批量规则匹配
        策略：快速规则先筛选，复杂规则后处理
        """
        matches = []
        
        # 1. 关键词快速匹配
        for segment in segments:
            for rule in rules:
                if rule.rule_type == "keyword":
                    if self._match_keyword(segment, rule):
                        matches.append(RuleMatch(
                            segment_id=segment.id,
                            rule=rule,
                            confidence=0.95,
                            evidence=segment.text
                        ))
        
        # 2. 正则匹配
        for segment in segments:
            for rule in self.regex_rules:
                if self._match_regex(segment.text, rule.pattern):
                    matches.append(RuleMatch(
                        segment_id=segment.id,
                        rule=rule,
                        confidence=0.9,
                        evidence=self._extract_evidence(segment.text, rule.pattern)
                    ))
        
        # 3. 语义分析（可选，耗时较高）
        for segment in segments:
            for rule in self.semantic_rules:
                if self._match_semantic(segment.text, rule):
                    matches.append(RuleMatch(
                        segment_id=segment.id,
                        rule=rule,
                        confidence=rule.config.get("threshold", 0.8),
                        evidence=f"语义分析: {rule.config.get('criteria', '')}"
                    ))
        
        return matches


# 示例规则定义
SAMPLE_RULES = [
    QCRule(
        id="R001",
        code="VIOLENCE",
        name="暴力催收",
        category="言语规范",
        severity="严重违规",
        deduction=20,
        rule_type="keyword",
        config={
            "keywords": ["打死", "砍死", "弄死", "全家", "上门"],
            "matchMode": "contains"
        }
    ),
    QCRule(
        id="R002",
        code="THREAT",
        name="恐吓威胁",
        category="言语规范",
        severity="严重违规",
        deduction=15,
        rule_type="keyword",
        config={
            "keywords": ["起诉", "坐牢", "拘留", "失信", "限高"],
            "context_check": True  # 需要上下文判断
        }
    ),
    QCRule(
        id="R003",
        code="PERSONAL_INFO",
        name="泄露个人信息",
        category="信息保护",
        severity="严重违规",
        deduction=25,
        rule_type="regex",
        config={
            "patterns": [
                r"\d{18}",  # 身份证号
                r"\d{11}",  # 手机号
                r"[\w\.]+@[\w\.]+"  # 邮箱
            ]
        }
    ),
]
```

### 7.3 API接口设计

#### 7.3.1 FastAPI主应用

```python
# app.py
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uuid

app = FastAPI(
    title="AI质检分析服务",
    description="基于大模型的催收通话质检分析",
    version="1.0.0"
)

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============ API Models ============

class TranscriptionRequest(BaseModel):
    """转写请求"""
    audio_url: str
    language: str = "zh"
    enable_diarization: bool = True


class AnalysisRequest(BaseModel):
    """分析请求"""
    case_id: str
    transcript: Optional[TranscriptionResult] = None
    audio_url: Optional[str] = None
    rules: Optional[List[QCRule]] = None
    context: Optional[AnalysisContext] = None


class BatchAnalysisRequest(BaseModel):
    """批量分析请求"""
    case_ids: List[str]
    priority: int = 0  # 优先级 0-9


class TaskStatusResponse(BaseModel):
    """任务状态响应"""
    task_id: str
    status: str  # pending/processing/completed/failed
    progress: int  # 0-100
    result: Optional[dict] = None
    error: Optional[str] = None


# ============ API Endpoints ============

@app.post("/api/v1/transcribe")
async def transcribe(
    request: TranscriptionRequest,
    background_tasks: BackgroundTasks
) -> Dict:
    """
    语音转写接口
    
    异步处理，返回task_id
    """
    task_id = str(uuid.uuid4())
    
    # 添加到后台任务
    background_tasks.add_task(
        process_transcription,
        task_id=task_id,
        audio_url=request.audio_url,
        language=request.language,
        enable_diarization=request.enable_diarization
    )
    
    return {
        "task_id": task_id,
        "status": "pending",
        "message": "任务已提交，请使用task_id查询结果"
    }


@app.post("/api/v1/analyze")
async def analyze(
    request: AnalysisRequest,
    background_tasks: BackgroundTasks
) -> Dict:
    """
    AI分析接口
    
    支持：
    - 直接分析转写结果
    - 先转写再分析
    """
    task_id = str(uuid.uuid4())
    
    # 验证参数
    if not request.transcript and not request.audio_url:
        raise HTTPException(
            status_code=400,
            detail="需要提供transcript或audio_url"
        )
    
    # 添加到后台任务
    background_tasks.add_task(
        process_analysis,
        task_id=task_id,
        case_id=request.case_id,
        transcript=request.transcript,
        audio_url=request.audio_url,
        rules=request.rules,
        context=request.context
    )
    
    return {
        "task_id": task_id,
        "status": "pending"
    }


@app.get("/api/v1/task/{task_id}")
async def get_task_status(task_id: str) -> TaskStatusResponse:
    """
    查询任务状态
    """
    task = task_manager.get(task_id)
    
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")
    
    return TaskStatusResponse(
        task_id=task_id,
        status=task.status,
        progress=task.progress,
        result=task.result,
        error=task.error
    )


@app.post("/api/v1/batch/analyze")
async def batch_analyze(
    request: BatchAnalysisRequest,
    background_tasks: BackgroundTasks
) -> Dict:
    """
    批量分析接口
    """
    task_ids = []
    for case_id in request.case_ids:
        task_id = str(uuid.uuid4())
        task_ids.append(task_id)
        
        background_tasks.add_task(
            process_analysis,
            task_id=task_id,
            case_id=case_id,
            priority=request.priority
        )
    
    return {
        "task_ids": task_ids,
        "message": f"已提交{len(task_ids)}个分析任务"
    }


@app.get("/api/v1/health")
async def health_check():
    """健康检查"""
    return {
        "status": "healthy",
        "version": "1.0.0",
        "components": {
            "llm": llm_service.is_available(),
            "whisper": transcriber.is_available()
        }
    }


# ============ Task Processing ============

class TaskManager:
    """任务管理器"""
    
    def __init__(self):
        self.tasks: Dict[str, TaskInfo] = {}
    
    def create(self, task_id: str, **kwargs) -> TaskInfo:
        task = TaskInfo(task_id=task_id, **kwargs)
        self.tasks[task_id] = task
        return task
    
    def get(self, task_id: str) -> Optional[TaskInfo]:
        return self.tasks.get(task_id)


task_manager = TaskManager()


async def process_transcription(
    task_id: str,
    audio_url: str,
    language: str,
    enable_diarization: bool
):
    """处理转写任务"""
    task = task_manager.get(task_id)
    task.status = "processing"
    task.progress = 10
    
    try:
        # 1. 下载音频
        task.progress = 20
        audio_path = await download_audio(audio_url)
        
        # 2. 调用转写
        task.progress = 40
        result = await transcriber.transcribe(
            audio_path,
            language,
            enable_diarization
        )
        
        # 3. 保存结果
        task.progress = 90
        save_transcription_result(task_id, result)
        
        # 4. 完成
        task.progress = 100
        task.status = "completed"
        task.result = {"transcript_id": result.id}
        
    except Exception as e:
        task.status = "failed"
        task.error = str(e)


async def process_analysis(
    task_id: str,
    case_id: str,
    transcript: Optional[TranscriptionResult] = None,
    audio_url: Optional[str] = None,
    rules: Optional[List[QCRule]] = None,
    context: Optional[AnalysisContext] = None
):
    """处理分析任务"""
    task = task_manager.get(task_id)
    task.status = "processing"
    task.progress = 5
    
    try:
        # 1. 如果没有转写结果，先转写
        if not transcript and audio_url:
            task.progress = 20
            transcript = await transcriber.transcribe(audio_url)
        
        # 2. 获取规则
        if not rules:
            rules = rule_service.get_active_rules()
        
        # 3. AI分析
        task.progress = 50
        result = await analyzer.analyze(
            transcript=transcript,
            rules=rules,
            context=context or AnalysisContext(case_id=case_id)
        )
        
        # 4. 保存结果
        task.progress = 90
        save_analysis_result(case_id, result)
        
        # 5. 回调通知
        task.progress = 95
        await notify_result(case_id, result)
        
        # 6. 完成
        task.progress = 100
        task.status = "completed"
        task.result = result.model_dump()
        
    except Exception as e:
        task.status = "failed"
        task.error = str(e)
```

---

## 八、安全与权限设计

### 8.1 安全架构

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           安全架构设计                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                         网络安全层                                     │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌───────────────────────────┐  │  │
│  │  │  HTTPS      │  │  WAF         │  │  IP白名单                 │  │  │
│  │  │  强制HTTPS  │  │  Web防火墙   │  │  访问控制                 │  │  │
│  │  └─────────────┘  └─────────────┘  └───────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                         应用安全层                                     │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌───────────────────────────┐  │  │
│  │  │ JWT认证     │  │ RBAC权限    │  │  API签名验证              │  │  │
│  │  │ 令牌认证    │  │ 角色权限    │  │  请求防篡改               │  │  │
│  │  └─────────────┘  └─────────────┘  └───────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                         数据安全层                                     │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌───────────────────────────┐  │  │
│  │  │  数据加密   │  │  脱敏处理   │  │  数据备份                 │  │  │
│  │  │  AES-256   │  │  敏感字段   │  │  加密存储                │  │  │
│  │  └─────────────┘  └─────────────┘  └───────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                         审计日志层                                     │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌───────────────────────────┐  │  │
│  │  │  操作日志   │  │  访问日志   │  │  异常追踪                 │  │  │
│  │  │  全程记录   │  │  行为分析   │  │  安全告警                 │  │  │
│  │  └─────────────┘  └─────────────┘  └───────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 8.2 权限控制设计

#### 8.2.1 RBAC权限模型

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       RBAC权限模型                                        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌─────────────┐         ┌─────────────────┐         ┌─────────────┐  │
│   │    User     │────────▶│      Role      │◀────────│   Permission│  │
│   │   (用户)    │         │    (角色)       │         │   (权限)     │  │
│   └─────────────┘         └─────────────────┘         └─────────────┘  │
│         │                        │                        │              │
│         │ 1:N                   │ N:M                    │ 1:N          │
│         │                        │                        │              │
│         ▼                        ▼                        ▼              │
│   ┌─────────────┐         ┌─────────────────┐         ┌─────────────┐  │
│   │ Agent       │         │ 坐席             │         │ qc:case:list│  │
│   │ (坐席)      │         │ Supervisor       │         │ qc:case:view│  │
│   │ Supervisor  │         │ (主管)           │         │ qc:case:edit│  │
│   │ Admin       │         │ Admin            │         │ qc:appeal:review│  │
│   │ (管理员)    │         │ (管理员)         │         │ qc:rule:manage│  │
│   └─────────────┘         └─────────────────┘         └─────────────┘  │
│                                                                         │
│   质检系统角色定义：                                                      │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │  角色        │  职责                    │  权限范围            │   │
│   ├─────────────────────────────────────────────────────────────────┤   │
│   │  坐席        │  提交申诉                │  查看自己的案件       │   │
│   │  质检员      │  人工质检、审批申诉      │  全部门案件           │   │
│   │  主管        │  查看报表、管理规则      │  全部门+统计         │   │
│   │  管理员      │  系统配置、租户管理      │  全系统               │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

#### 8.2.2 权限定义

```java
// com.ruoyi.qc.constant.QcPermission.java

/**
 * 质检模块权限常量
 */
public class QcPermission {
    
    /** 案件管理 */
    public static final String QC_CASE_LIST = "qc:case:list";      // 查看列表
    public static final String QC_CASE_VIEW = "qc:case:view";      // 查看详情
    public static final String QC_CASE_EDIT = "qc:case:edit";      // 编辑案件
    public static final String QC_CASE_EXPORT = "qc:case:export";  // 导出案件
    public static final String QC_CASE_IMPORT = "qc:case:import";  // 导入案件
    
    /** 质检操作 */
    public static final String QC_CHECK_SELF = "qc:check:self";    // 自检
    public static final String QC_CHECK_ALL = "qc:check:all";       // 全量质检
    public static final String QC_CHECK_REVIEW = "qc:check:review"; // 复核
    
    /** 申诉管理 */
    public static final String QC_APPEAL_VIEW = "qc:appeal:view";  // 查看申诉
    public static final String QC_APPEAL_REVIEW = "qc:appeal:review"; // 审批申诉
    
    /** 规则管理 */
    public static final String QC_RULE_LIST = "qc:rule:list";      // 查看规则
    public static final String QC_RULE_ADD = "qc:rule:add";        // 新增规则
    public static final String QC_RULE_EDIT = "qc:rule:edit";      // 编辑规则
    public static final String QC_RULE_DELETE = "qc:rule:delete";  // 删除规则
    
    /** 统计报表 */
    public static final String QC_STAT_SELF = "qc:stat:self";      // 个人统计
    public static final String QC_STAT_DEPT = "qc:stat:dept";     // 部门统计
    public static final String QC_STAT_ALL = "qc:stat:all";        // 全局统计
    
    /** 系统配置 */
    public static final String QC_CONFIG_VIEW = "qc:config:view";  // 查看配置
    public static final String QC_CONFIG_EDIT = "qc:config:edit";  // 编辑配置
}

/**
 * 数据权限范围枚举
 */
public enum DataScope {
    SELF("1", "仅本人"),
    SELF_DEPT("2", "本部门"),
    SELF_DEPT_CHILDREN("3", "本部门及以下"),
    ALL("4", "全部数据");
    
    private final String scope;
    private final String desc;
}
```

#### 8.2.3 权限注解使用

```java
// Controller层权限控制

@RestController
@RequestMapping("/qc/case")
public class QcCaseController extends BaseController {
    
    @Autowired
    private IQcCaseService caseService;
    
    /**
     * 查询质检案件列表
     * 
     * 权限：qc:case:list
     * 数据权限：根据角色自动过滤
     */
    @PreAuthorize("@ss.hasPermi('qc:case:list')")
    @DataScope(deptAlias = "d", userAlias = "u")
    @GetMapping("/list")
    public TableDataInfo<QcCaseVO> list(QcCaseQuery query) {
        // 坐席只能看自己的案件
        if (SecurityUtils.isAgent()) {
            query.setAgentId(SecurityUtils.getUserId());
        }
        
        return caseService.selectQcCaseList(query);
    }
    
    /**
     * 获取案件详情
     * 
     * 权限：qc:case:view
     * 数据权限：只能看有权限的案件
     */
    @PreAuthorize("@ss.hasPermi('qc:case:view')")
    @GetMapping("/{caseId}")
    public AjaxResult getInfo(@PathVariable Long caseId) {
        // 校验数据权限
        QcCase qcCase = caseService.getById(caseId);
        if (!DataScopeUtil.hasDataPermission(qcCase)) {
            return AjaxResult.error("无权访问该案件");
        }
        
        return AjaxResult.success(caseService.getQcCaseDetail(caseId));
    }
    
    /**
     * 人工质检评分
     * 
     * 权限：qc:check:all 或 qc:check:self(本人案件)
     */
    @PreAuthorize("@ss.hasPermi('qc:check:all') or @ss.hasPermi('qc:check:self')")
    @PutMapping("/{caseId}/check")
    public AjaxResult manualCheck(
            @PathVariable Long caseId,
            @RequestBody ManualCheckDTO dto) {
        
        // 如果没有all权限，只能检本人的案件
        if (!SecurityUtils.hasPermi("qc:check:all") 
                && !caseService.isOwner(SecurityUtils.getUserId(), caseId)) {
            return AjaxResult.error("只能质检自己的案件");
        }
        
        caseService.manualCheck(caseId, dto);
        return AjaxResult.success();
    }
    
    /**
     * 审批申诉
     * 
     * 权限：qc:appeal:review
     */
    @PreAuthorize("@ss.hasPermi('qc:appeal:review')")
    @PutMapping("/appeal/{appealId}/review")
    public AjaxResult reviewAppeal(
            @PathVariable Long appealId,
            @RequestBody AppealReviewDTO dto) {
        
        dto.setReviewerId(SecurityUtils.getUserId());
        dto.setReviewTime(DateUtils.getNowDate());
        
        appealService.reviewAppeal(appealId, dto);
        return AjaxResult.success();
    }
    
    /**
     * 申诉统计（部门级）
     * 
     * 权限：qc:stat:dept
     */
    @PreAuthorize("@ss.hasPermi('qc:stat:dept')")
    @GetMapping("/appeal/stats")
    public AjaxResult getAppealStats(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        
        Long deptId = SecurityUtils.getDeptId();
        return AjaxResult.success(appealService.getDeptStats(deptId, startDate, endDate));
    }
}
```

### 8.3 数据安全设计

#### 8.3.1 敏感数据脱敏

```java
// com.ruoyi.common.core.utils.SecurityMaskUtil.java

/**
 * 数据脱敏工具类
 */
public class SecurityMaskUtil {
    
    /**
     * 手机号脱敏
     * 138****8888
     */
    public static String maskPhone(String phone) {
        if (StringUtils.isEmpty(phone) || phone.length() < 11) {
            return phone;
        }
        return phone.substring(0, 3) + "****" + phone.substring(7);
    }
    
    /**
     * 身份证号脱敏
     * 330***********1234
     */
    public static String maskIdCard(String idCard) {
        if (StringUtils.isEmpty(idCard) || idCard.length() < 15) {
            return idCard;
        }
        return idCard.substring(0, 3) + "***********" + idCard.substring(14);
    }
    
    /**
     * 姓名脱敏
     * 张**
     */
    public static String maskName(String name) {
        if (StringUtils.isEmpty(name) || name.length() < 2) {
            return name;
        }
        return name.charAt(0) + StringUtils.repeat("*", name.length() - 1);
    }
    
    /**
     * 银行卡号脱敏
     * 6222**********8888
     */
    public static String maskBankCard(String bankCard) {
        if (StringUtils.isEmpty(bankCard) || bankCard.length() < 10) {
            return bankCard;
        }
        return bankCard.substring(0, 4) + "**********" + bankCard.substring(bankCard.length() - 4);
    }
    
    /**
     * 录音URL脱敏（隐藏真实路径）
     */
    public static String maskAudioUrl(String url) {
        // 返回带有签名的临时访问URL
        return OssUtil.generateSignedUrl(url, 3600); // 1小时有效
    }
}

// VO层脱敏示例
public class QcCaseVO {
    
    @JsonSerialize(using = PhoneMaskSerializer.class)
    private String customerPhone;
    
    @JsonSerialize(using = NameMaskSerializer.class)
    private String customerName;
    
    @JsonSerialize(using = IdCardMaskSerializer.class)
    private String customerIdCard;
    
    // 非脱敏字段
    private String agentPhone;  // 坐席手机号不脱敏
}

// MyBatis脱敏处理
public interface QcCaseMapper {
    
    @Select("""
        SELECT 
            case_no,
            customer_name,
            CASE 
                WHEN #{mask} = true THEN CONCAT(LEFT(customer_name, 1), '**')
                ELSE customer_name
            END as customer_name,
            CASE 
                WHEN #{mask} = true THEN CONCAT(LEFT(customer_phone, 3), '****', RIGHT(customer_phone, 4))
                ELSE customer_phone
            END as customer_phone
        FROM qc_case
        WHERE id = #{id}
        """)
    QcCaseVO selectByIdWithMask(@Param("id") Long id, @Param("mask") Boolean mask);
}
```

#### 8.3.2 数据加密存储

```java
// com.ruoyi.common.encrypt.annotation.EncryptField.java

/**
 * 字段加密注解
 */
@Target({ElementType.FIELD})
@Retention(RetentionPolicy.RUNTIME)
public @interface EncryptField {
    String algorithm() default "AES";  // AES/RSA
}

/**
 * 敏感数据加密工具
 */
@Component
public class EncryptUtil {
    
    @Value("${security.encryption.key}")
    private String encryptionKey;
    
    /**
     * AES加密
     */
    public String encryptAES(String plainText) {
        try {
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            SecretKeySpec keySpec = new SecretKeySpec(
                encryptionKey.getBytes(StandardCharsets.UTF_8), "AES"
            );
            cipher.init(Cipher.ENCRYPT_MODE, keySpec);
            byte[] encrypted = cipher.doFinal(plainText.getBytes());
            return Base64.getEncoder().encodeToString(encrypted);
        } catch (Exception e) {
            throw new ServiceException("加密失败");
        }
    }
    
    /**
     * AES解密
     */
    public String decryptAES(String cipherText) {
        try {
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            SecretKeySpec keySpec = new SecretKeySpec(
                encryptionKey.getBytes(StandardCharsets.UTF_8), "AES"
            );
            cipher.init(Cipher.DECRYPT_MODE, keySpec);
            byte[] decrypted = cipher.doFinal(
                Base64.getDecoder().decode(cipherText)
            );
            return new String(decrypted, StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new ServiceException("解密失败");
        }
    }
}

// 实体类加密示例
public class QcCase extends BaseEntity {
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    @EncryptField(algorithm = "AES")
    private String customerPhone;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    @EncryptField(algorithm = "AES")
    private String customerIdCard;
    
    // 坐席信息不加密
    private String agentPhone;
}
```

### 8.4 审计日志设计

```java
// com.ruoyi.qc.annotation.Log.java

/**
 * 操作日志注解
 */
@Target({ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
public @interface Log {
    String title() default "";           // 模块标题
    BusinessType businessType() default BusinessType.OTHER;  // 业务类型
    boolean isSaveRequestData() default true;  // 是否保存请求参数
    boolean isSaveResponseData() default true; // 是否保存响应数据
}

/**
 * 日志切面
 */
@Aspect
@Component
public class LogAspect {
    
    @Autowired
    private SysOperLogService operLogService;
    
    @Around("@annotation(log)")
    public Object aroundAdvice(ProceedingJoinPoint point, Log log) throws Throwable {
        // 1. 记录开始时间
        long startTime = System.currentTimeMillis();
        
        // 2. 执行方法
        Object result = point.proceed();
        
        // 3. 计算耗时
        long time = System.currentTimeMillis() - startTime;
        
        // 4. 异步记录日志
        operLogService.saveLog(
            getOperLog(point, log, result, time)
        );
        
        return result;
    }
}

// 审计日志表设计
CREATE TABLE `sys_oper_log` (
  `oper_id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '日志ID',
  `title` varchar(50) DEFAULT '' COMMENT '模块标题',
  `business_type` varchar(20) DEFAULT 'OTHER' COMMENT '业务类型',
  `method` varchar(200) DEFAULT '' COMMENT '方法名',
  `request_method` varchar(10) DEFAULT 'POST' COMMENT '请求方式',
  `operator_type` tinyint(1) DEFAULT '1' COMMENT '操作类型(1查询 2新增 3修改 4删除)',
  `oper_name` varchar(50) DEFAULT '' COMMENT '操作人',
  `dept_name` varchar(50) DEFAULT '' COMMENT '部门名称',
  `oper_url` varchar(500) DEFAULT '' COMMENT '请求URL',
  `oper_ip` varchar(128) DEFAULT '' COMMENT '操作IP',
  `oper_location` varchar(255) DEFAULT '' COMMENT '操作地点',
  `oper_param` text COMMENT '请求参数',
  `json_result` text COMMENT '返回结果',
  `status` tinyint(1) DEFAULT '0' COMMENT '状态(0正常 1异常)',
  `error_msg` text COMMENT '错误消息',
  `oper_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  `cost_time` bigint(20) DEFAULT '0' COMMENT '消耗时间(毫秒)',
  PRIMARY KEY (`oper_id`),
  KEY `idx_oper_time` (`oper_time`),
  KEY `idx_oper_name` (`oper_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志记录表';

// 质检业务日志扩展
CREATE TABLE `qc_oper_log` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `case_id` bigint(20) DEFAULT NULL COMMENT '案件ID',
  `oper_type` varchar(20) DEFAULT NULL COMMENT '操作类型(AI_ANALYSIS/MANUAL_CHECK/APPEAL_REVIEW/RULE_UPDATE)',
  `oper_desc` varchar(500) DEFAULT NULL COMMENT '操作描述',
  `before_data` json DEFAULT NULL COMMENT '操作前数据',
  `after_data` json DEFAULT NULL COMMENT '操作后数据',
  `oper_user_id` bigint(20) DEFAULT NULL COMMENT '操作人ID',
  `oper_user_name` varchar(50) DEFAULT NULL COMMENT '操作人姓名',
  `oper_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  PRIMARY KEY (`id`),
  KEY `idx_case_id` (`case_id`),
  KEY `idx_oper_time` (`oper_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='质检操作日志表';
```

---

## 九、实施路线图

### 9.1 项目阶段规划

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           项目实施路线图                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Phase 1: 基础框架搭建 (2周)                                                │
│  ═══════════════════════════════════════════════════════════════════════   │
│  W1  W2                                                                    │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  • RuoYi-Vue-Pro环境搭建                                           │   │
│  │  • 后端项目初始化（yudao-modules)                                  │   │
│  │  • 数据库设计 & 初始化                                              │   │
│  │  • Git分支策略建立                                                 │   │
│  │  • CI/CD流水线配置                                                 │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Phase 2: 核心功能开发 (4周)                                               │
│  ═══════════════════════════════════════════════════════════════════════   │
│  W3  W4  W5  W6                                                          │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  W3-W4: 案件管理模块                                               │   │
│  │  • 案件CRUD（案件列表、详情、状态流转）                            │   │
│  │  • 录音文件上传 & OSS存储                                          │   │
│  │  • 与AI服务对接                                                    │   │
│  │                                                                  │   │
│  │  W5-W6: AI质检功能                                                │   │
│  │  • 语音转写集成（FunASR)                                         │   │
│  │  • AI分析服务集成（DeepSeek)                                      │   │
│  │  • 违规检测规则引擎                                                │   │
│  │  • 分析结果展示                                                    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Phase 3: 申诉与流程 (2周)                                                │
│  ═══════════════════════════════════════════════════════════════════════   │
│  W7  W8                                                                   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  • 申诉提交流程                                                    │   │
│  │  • 申诉审批流程（Flowable工作流）                                  │   │
│  │  • 申诉结果通知                                                    │   │
│  │  • 申诉统计分析                                                    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Phase 4: 管理后台与报表 (2周)                                            │
│  ═══════════════════════════════════════════════════════════════════════   │
│  W9  W10                                                                  │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  • 规则配置管理                                                    │   │
│  │  • 坐席/部门管理（复用RuoYi)                                       │   │
│  │  • 数据统计报表                                                    │   │
│  │  • Dashboard看板                                                    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Phase 5: React工作台集成 (2周)                                           │
│  ══════════════════════════════════════════════                           │
│  W11 W12                                                                   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  • 现有React前端改造                                               │   │
│  │  • JWT认证集成                                                     │   │
│  │  • API对接                                                         │   │
│  │  • Agent协作模式集成                                               │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Phase 6: 测试与上线 (2周)                                                │
│  ═══════════════════════════════════════════════════════════════════════   │
│  W13 W14                                                                   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  • 单元测试 & 集成测试                                             │   │
│  │  • 性能测试                                                        │   │
│  │  • 安全测试                                                        │   │
│  │  • 预发布 & 正式上线                                               │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  总计：14周 (~3.5个月)                                                    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 9.2 详细任务分解

#### Phase 1: 基础框架搭建 (2周)

| 周次 | 任务 | 交付物 | 负责人 |
|-----|------|--------|--------|
| W1-D1~D3 | RuoYi-Vue-Pro环境搭建 | 完整开发环境 | 后端 |
| W1-D4~D5 | 项目结构设计 | 模块结构文档 | 后端 |
| W2-D1~D3 | 数据库设计 | DDL脚本 + ER图 | 后端 |
| W2-D4~D5 | CI/CD配置 | GitLab CI配置 | DevOps |

#### Phase 2: 核心功能开发 (4周)

| 周次 | 任务 | 交付物 | 负责人 |
|-----|------|--------|--------|
| W3 | 案件CRUD + 文件上传 | API文档 + 单元测试 | 后端 |
| W4 | 规则引擎 | 规则配置界面 | 后端 |
| W5 | AI转写服务对接 | 转写API集成 | AI工程师 |
| W6 | AI质检分析集成 | 分析结果展示 | AI工程师 |

#### Phase 3~6: 后续阶段

| 阶段 | 主要任务 | 技术栈 |
|-----|---------|--------|
| Phase 3 | 申诉工作流 | Flowable |
| Phase 4 | 管理后台 | Vue3 + Element Plus |
| Phase 5 | React工作台改造 | React + TypeScript |
| Phase 6 | 测试上线 | JUnit + Cypress |

### 9.3 里程碑定义

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           项目里程碑                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  M1: 项目启动 (Week 1)                                                     │
│  ✅ 完成标准：                                                               │
│  • 开发环境就绪                                                              │
│  • 数据库初始化完成                                                          │
│  • Git分支策略建立                                                          │
│                                                                             │
│  M2: 核心功能MVP (Week 6)                                                  │
│  ✅ 完成标准：                                                               │
│  • 能完成一次完整的AI质检流程                                                │
│  • 案件列表 + 详情展示                                                      │
│  • 转写结果 + 分析报告                                                      │
│                                                                             │
│  M3: 功能完整 (Week 10)                                                    │
│  ✅ 完成标准：                                                               │
│  • 申诉流程闭环                                                              │
│  • 规则管理可用                                                              │
│  • 统计报表可展示                                                            │
│                                                                             │
│  M4: 用户验收 (Week 13)                                                    │
│  ✅ 完成标准：                                                               │
│  • 所有用户验收测试通过                                                      │
│  • 性能测试达标                                                              │
│  • 安全测试通过                                                              │
│                                                                             │
│  M5: 正式上线 (Week 14)                                                    │
│  ✅ 完成标准：                                                               │
│  • 生产环境部署完成                                                          │
│  • 监控告警配置完成                                                          │
│  • 运维文档齐全                                                              │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 9.4 风险与应对

| 风险 | 影响 | 概率 | 应对措施 |
|-----|------|-----|---------|
| AI模型效果不达预期 | 质检准确率低 | 中 | 持续优化Prompt + 人工复核兜底 |
| 系统性能瓶颈 | 分析耗时过长 | 中 | 异步处理 + 缓存 + 限流 |
| 数据安全泄露 | 合规风险 | 低 | 加密存储 + 脱敏 + 审计 |
| 第三方服务不稳定 | 服务不可用 | 中 | 多供应商 + 本地缓存 |
| 需求变更 | 返工 | 高 | 敏捷开发 + 迭代交付 |

---

## 十、附录

### 10.1 参考资料

| 类型 | 资源 | 链接 |
|-----|------|------|
| **框架文档** | RuoYi-Vue-Pro开发指南 | https://doc.iocoder.cn |
| **框架源码** | RuoYi-Vue-Pro GitHub | https://github.com/YunaiV/ruoyi-vue-pro |
| **AI服务** | LangChain文档 | https://python.langchain.com |
| **语音识别** | FunASR文档 | https://github.com/modelscope/FunASR |
| **工作流** | Flowable文档 | https://flowable.com/flowable-documentation |
| **安全** | Spring Security | https://spring.io/projects/spring-security |

### 10.2 技术选型决策

| 决策点 | 选择 | 备选 | 决策理由 |
|-------|------|------|---------|
| **LLM供应商** | DeepSeek | Claude/GPT-4 | 性价比高，中文效果好 |
| **ASR引擎** | 本地FunASR | 讯飞/阿里云云服务 | 本地部署已就绪，支持说话人分离 |
| **规则引擎** | 自研+Drools | Easy Rules | 需要复杂规则时用Drools |
| **前端框架** | React + Vue3混合 | 统一Vue3 | 保留React专业交互 |
| **部署方式** | Docker | K8S | 简化运维 |

### 10.3 常见问题FAQ

**Q1: 为什么选择RuoYi-Vue-Pro而不是其他框架？**

A: RuoYi-Vue-Pro原生支持AI模块（feature/ai分支），同时具备完善的多租户、工作流能力，非常适合质检业务场景。

**Q2: React和Vue3如何统一认证？**

A: 通过JWT Token实现。React和Vue3都使用相同的JWT认证，Token存储在各自的前端存储中。

**Q3: AI分析失败如何处理？**

A: 设置重试机制（最多3次），失败后自动切换到人工质检流程。

**Q4: 如何保证数据安全？**

A: 敏感数据AES加密存储、API签名验证、操作全程审计。

**Q5: 系统支持多大并发？**

A: 理论支持100路并发，通过Celery任务队列和Kubernetes HPA可水平扩展。

### 10.4 术语对照表

| 英文 | 中文 | 说明 |
|-----|------|------|
| QC | Quality Control | 质量控制/质检 |
| ASR | Automatic Speech Recognition | 自动语音识别 |
| TTS | Text to Speech | 语音合成 |
| LLM | Large Language Model | 大语言模型 |
| CoT | Chain of Thought | 思维链推理 |
| RAG | Retrieval Augmented Generation | 检索增强生成 |
| RBAC | Role-Based Access Control | 基于角色的访问控制 |
| JWT | JSON Web Token | JSON Web令牌 |
| OSS | Object Storage Service | 对象存储服务 |

---

## 文档信息

| 项目 | 内容 |
|-----|------|
| **文档版本** | v2.0 |
| **作者** | Sisyphus AI |
| **创建日期** | 2025年2月 |
| **更新日期** | 2025年2月10日 |
| **框架版本** | RuoYi-Vue-Pro 2.x |

---

**文档第一部分链接**: [FUSION_TECH_DOCUMENT_PART1.md](./FUSION_TECH_DOCUMENT_PART1.md)

**完整文档结束**
