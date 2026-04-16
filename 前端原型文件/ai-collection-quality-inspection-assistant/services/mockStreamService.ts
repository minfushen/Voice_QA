import { DialogueSegment, AIAnalysisResult, ViolationItem } from "../types";

// 模拟实时流配置
export interface StreamMessage {
  type: 'TRANSCRIPT' | 'VIOLATION' | 'EMOTION_SCORE' | 'SOP_MATCH' | 'COMPLETION';
  payload: any;
}

export class MockStreamService {
  private intervalId: any = null;
  private onMessageCallback: (msg: StreamMessage) => void = () => {};

  constructor(onMessage: (msg: StreamMessage) => void) {
    this.onMessageCallback = onMessage;
  }

  // 开始模拟实时通话流
  startLiveSession(caseId: string) {
    console.log(`Starting live session for case: ${caseId}`);
    let index = 0;
    const mockDialogue = [
      { speaker: 'agent', text: '您好，请问是张三先生吗？', delay: 1000, sop: 'IDENTITY_VERIFIED', score: 80 },
      { speaker: 'customer', text: '是我，哪位？', delay: 1500, score: 75 },
      { speaker: 'agent', text: '我是XX银行的，关于您的欠款，你再不还钱我就去你家！', delay: 2000, violation: true, score: 40 },
      { speaker: 'customer', text: '你们这是威胁！我要投诉你们！', delay: 1500, score: 20 },
      { speaker: 'agent', text: '随便你，反正后果自负。', delay: 2000, violation: true, score: 30 }
    ];

    const run = () => {
      if (index < mockDialogue.length) {
        const item = mockDialogue[index];
        
        // 推送转写
        this.onMessageCallback({
          type: 'TRANSCRIPT',
          payload: { speaker: item.speaker, text: item.text, timestamp: Date.now() }
        });

        // 推送实时情绪分值
        this.onMessageCallback({
          type: 'EMOTION_SCORE',
          payload: { score: item.score }
        });

        // 模拟 SOP 匹配 (Fast Path)
        if (item.sop) {
          this.onMessageCallback({
            type: 'SOP_MATCH',
            payload: { key: item.sop }
          });
        }

        // 模拟实时违规判定
        if (item.violation) {
          setTimeout(() => {
            this.onMessageCallback({
              type: 'VIOLATION',
              payload: {
                severity: 'HIGH',
                rule: item.text.includes('家') ? '禁止线下威胁' : '服务态度恶劣',
                evidence: item.text,
                nba: '请立即调整话术，使用合规催收用语，缓解客户情绪。'
              }
            });
          }, 500);
        }

        index++;
        this.intervalId = setTimeout(run, item.delay);
      } else {
        // 通话结束
        this.onMessageCallback({ type: 'COMPLETION', payload: { duration: 120 } });
        this.generateOfflineData();
      }
    };

    run();
  }

  // 模拟离线深度分析与画像生成 (Deep Path)
  private generateOfflineData() {
    setTimeout(() => {
      this.onMessageCallback({
        type: 'EMOTION',
        payload: { summary: '通话整体情绪对抗严重，存在多处红线违规。' }
      });
      
      // 模拟生成的债务人画像
      const profile = {
        repaymentWill: '低',
        ability: '中',
        tags: [
          { category: '能力', label: '月入5k-8k', color: 'blue' },
          { category: '风险', label: '投诉倾向高', color: 'red' },
          { category: '风险', label: '多头借贷', color: 'orange' },
          { category: '意愿', label: '对抗情绪', color: 'purple' }
        ]
      };
      
      console.log('Offline Deep Analysis Complete.');
    }, 2000);
  }

  stop() {
    if (this.intervalId) clearTimeout(this.intervalId);
  }
}
