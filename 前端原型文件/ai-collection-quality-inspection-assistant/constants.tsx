
import React from 'react';
import { CaseData, QCConfig, AppealItem, User, DashboardStats, TrendData, AgentPerformance, RiskLevel, RepaymentWill, NegotiationAttitude, CaseStatus } from './types';

export const EMOTION_COLORS: Record<string, string> = {
  neutral: '#94a3b8',
  annoyed: '#fbbf24',
  angry: '#ef4444',
  happy: '#10b981',
  sad: '#6366f1',
  anxious: '#f97316'
};

export const EMOTION_LABELS: Record<string, string> = {
  neutral: '中性/正常',
  annoyed: '烦躁/频频',
  angry: '愤怒/激动',
  happy: '积极/配合',
  sad: '低落',
  anxious: '焦虑'
};

// 演示用音频：优先使用本地资源，外部 URL 作为备选（需联网）
export const DEMO_AUDIO_BASE = '/audio/demo-call.mp3';

const generateCaseNo = (index: number) => {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  return `CASE-${dateStr}-${String(index + 1).padStart(3, '0')}`;
};

// 只保留前8个名字，与批量上传的预设录音文件保持一致
const chineseNames = [
  '张伟', '李娜', '王芳', '刘洋', '陈明', '杨秀兰', '赵强', '黄婷'
];

const agents = [
  { id: 'AG001', name: '王小明' },
  { id: 'AG002', name: '李红' },
  { id: 'AG003', name: '张建国' },
  { id: 'AG004', name: '刘丽华' },
  { id: 'AG005', name: '陈志强' },
  { id: 'AG006', name: '赵雅琴' }
];

const segmentsTemplates = [
  [
    { id: '1', start: 0, end: 5, speaker: 'agent' as const, text: '您好，请问是张先生吗？我是XX银行客服中心，工号9527。', emotion: 'neutral' as const },
    { id: '2', start: 6, end: 10, speaker: 'customer' as const, text: '是我，有什么事？', emotion: 'neutral' as const },
    { id: '3', start: 11, end: 25, speaker: 'agent' as const, text: '是这样的，您名下尾号8868的信用卡本月账单金额为5,800元，截止到今天已经逾期15天了。我们想了解一下您目前的还款计划。', emotion: 'neutral' as const },
    { id: '4', start: 26, end: 35, speaker: 'customer' as const, text: '我现在手头确实紧，生意上出了点问题，能不能给我宽限一个月？', emotion: 'anxious' as const },
    { id: '5', start: 36, end: 50, speaker: 'agent' as const, text: '我理解您的困难。但是逾期会影响您的征信记录。这样吧，您先还最低还款额1,200元，剩下的我们可以协商分期，您看可以吗？', emotion: 'neutral' as const },
    { id: '6', start: 51, end: 58, speaker: 'customer' as const, text: '那行吧，我明天想办法凑一下。', emotion: 'neutral' as const },
    { id: '7', start: 59, end: 65, speaker: 'agent' as const, text: '好的，那我帮您记录一下，明天下午5点前还款。感谢您的配合！', emotion: 'happy' as const }
  ],
  [
    { id: '1', start: 0, end: 5, speaker: 'agent' as const, text: '喂，李女士吗？你那个欠款到底什么时候还？', emotion: 'annoyed' as const },
    { id: '2', start: 6, end: 12, speaker: 'customer' as const, text: '我说了最近在筹钱，你们天天打电话催什么催！', emotion: 'angry' as const },
    { id: '3', start: 13, end: 22, speaker: 'agent' as const, text: '你拖了两个月了，我们公司有规定的，再不还我们就走法律程序了！', emotion: 'angry' as const },
    { id: '4', start: 23, end: 30, speaker: 'customer' as const, text: '走就走呗，反正我现在没钱，你们爱咋咋地！', emotion: 'angry' as const },
    { id: '5', start: 31, end: 42, speaker: 'agent' as const, text: '你这是什么态度？我跟你说，到时候法院传票下来你就后悔了！', emotion: 'angry' as const },
    { id: '6', start: 43, end: 48, speaker: 'customer' as const, text: '你威胁我？我要投诉你！', emotion: 'angry' as const },
    { id: '7', start: 49, end: 52, speaker: 'agent' as const, text: '随便你！', emotion: 'annoyed' as const }
  ],
  [
    { id: '1', start: 0, end: 6, speaker: 'agent' as const, text: '您好，请问是王先生吗？这里是XX银行信贷部。', emotion: 'neutral' as const },
    { id: '2', start: 7, end: 11, speaker: 'customer' as const, text: '是我，你们又打电话干嘛？', emotion: 'annoyed' as const },
    { id: '3', start: 12, end: 22, speaker: 'agent' as const, text: '关于您那笔12万的贷款，已经逾期45天了，我们希望今天能确定一个还款方案。', emotion: 'neutral' as const },
    { id: '4', start: 23, end: 35, speaker: 'customer' as const, text: '我媳妇住院了，钱都交医药费了，实在拿不出这么多钱，能不能再缓缓？', emotion: 'sad' as const },
    { id: '5', start: 36, end: 50, speaker: 'agent' as const, text: '非常理解您的处境。那您看能不能先还一部分，比如3万，剩下的我们给您申请延期？', emotion: 'neutral' as const },
    { id: '6', start: 51, end: 65, speaker: 'customer' as const, text: '3万也拿不出来啊...最多能凑1万，真的，不骗你。', emotion: 'sad' as const },
    { id: '7', start: 66, end: 78, speaker: 'agent' as const, text: '好的，那我给您记录1万元，本周五之前到账。剩下的我们再想办法，祝您妻子早日康复！', emotion: 'neutral' as const }
  ],
  [
    { id: '1', start: 0, end: 5, speaker: 'agent' as const, text: '赵女士您好，我是XX银行催收专员。', emotion: 'neutral' as const },
    { id: '2', start: 6, end: 10, speaker: 'customer' as const, text: '我知道，又是催款是吧？', emotion: 'annoyed' as const },
    { id: '3', start: 11, end: 25, speaker: 'agent' as const, text: '是的，您的信用卡欠款8,600元已经逾期30天了。您看今天能处理吗？', emotion: 'neutral' as const },
    { id: '4', start: 26, end: 35, speaker: 'customer' as const, text: '我这两天就发工资了，发了工资立马还，行了吧？', emotion: 'neutral' as const },
    { id: '5', start: 36, end: 48, speaker: 'agent' as const, text: '好的，那请问具体是哪一天呢？我需要做个记录。', emotion: 'neutral' as const },
    { id: '6', start: 49, end: 55, speaker: 'customer' as const, text: '15号，就这周五。', emotion: 'neutral' as const },
    { id: '7', start: 56, end: 62, speaker: 'agent' as const, text: '好的，感谢您配合，祝您生活愉快！', emotion: 'happy' as const }
  ],
  [
    { id: '1', start: 0, end: 5, speaker: 'agent' as const, text: '刘先生，您的贷款已经逾期60天了！', emotion: 'annoyed' as const },
    { id: '2', start: 6, end: 12, speaker: 'customer' as const, text: '我在外地出差，回去就处理。', emotion: 'neutral' as const },
    { id: '3', start: 13, end: 25, speaker: 'agent' as const, text: '每次都这么说！我们也有业绩压力的，你不还我工作都保不住！', emotion: 'angry' as const },
    { id: '4', start: 26, end: 32, speaker: 'customer' as const, text: '那是你的事，别来烦我！', emotion: 'angry' as const },
    { id: '5', start: 33, end: 42, speaker: 'agent' as const, text: '刘先生，我跟你说，再不还钱我们真的会起诉你的！到时候你房子车子都要被查封！', emotion: 'angry' as const },
    { id: '6', start: 43, end: 50, speaker: 'customer' as const, text: '你少吓唬我，我认识律师的！', emotion: 'angry' as const },
    { id: '7', start: 51, end: 55, speaker: 'agent' as const, text: '那就走着瞧！', emotion: 'angry' as const }
  ],
  [
    { id: '1', start: 0, end: 6, speaker: 'agent' as const, text: '陈女士您好，我是XX银行客服，请问方便通话吗？', emotion: 'neutral' as const },
    { id: '2', start: 7, end: 12, speaker: 'customer' as const, text: '方便的，您说。', emotion: 'neutral' as const },
    { id: '3', start: 13, end: 28, speaker: 'agent' as const, text: '感谢您。是这样的，您有一笔3,200元的账单已经逾期7天了，请问是遇到什么困难了吗？', emotion: 'neutral' as const },
    { id: '4', start: 29, end: 40, speaker: 'customer' as const, text: '哎呀我给忘了！最近孩子开学事情太多，我这就去还。', emotion: 'anxious' as const },
    { id: '5', start: 41, end: 52, speaker: 'agent' as const, text: '没关系，理解理解。那您看大概什么时候能处理好呢？', emotion: 'happy' as const },
    { id: '6', start: 53, end: 58, speaker: 'customer' as const, text: '就现在，我挂了电话就去APP上还。', emotion: 'neutral' as const },
    { id: '7', start: 59, end: 65, speaker: 'agent' as const, text: '太好了，那我这边等您好消息，有任何问题随时联系我们！', emotion: 'happy' as const }
  ],
  [
    { id: '1', start: 0, end: 5, speaker: 'agent' as const, text: '孙先生，关于您的欠款，我们今天必须有个结果。', emotion: 'neutral' as const },
    { id: '2', start: 6, end: 15, speaker: 'customer' as const, text: '我也没办法啊，公司倒闭了，我现在连房租都快交不起了。', emotion: 'sad' as const },
    { id: '3', start: 16, end: 30, speaker: 'agent' as const, text: '那您看能不能先还个几百块表示一下诚意？这样我们也好跟上面交代。', emotion: 'neutral' as const },
    { id: '4', start: 31, end: 42, speaker: 'customer' as const, text: '几百块也没有啊...我现在吃饭都成问题。', emotion: 'sad' as const },
    { id: '5', start: 43, end: 55, speaker: 'agent' as const, text: '明白了。那我把您的情况备注一下，申请一个延期还款的方案，您看可以吗？', emotion: 'neutral' as const },
    { id: '6', start: 56, end: 62, speaker: 'customer' as const, text: '那太好了，谢谢你们理解！', emotion: 'happy' as const },
    { id: '7', start: 63, end: 68, speaker: 'agent' as const, text: '不客气，祝您早日渡过难关！', emotion: 'happy' as const }
  ],
  [
    { id: '1', start: 0, end: 5, speaker: 'agent' as const, text: '马先生，您这笔欠款拖了太久了！', emotion: 'annoyed' as const },
    { id: '2', start: 6, end: 10, speaker: 'customer' as const, text: '我说了在筹钱！', emotion: 'annoyed' as const },
    { id: '3', start: 11, end: 20, speaker: 'agent' as const, text: '筹了三个月还没筹到？你是不是根本不想还？', emotion: 'angry' as const },
    { id: '4', start: 21, end: 28, speaker: 'customer' as const, text: '你怎么说话的？我什么态度？', emotion: 'angry' as const },
    { id: '5', start: 29, end: 40, speaker: 'agent' as const, text: '我就这么说话！欠债还钱天经地义，你还有什么好说的？', emotion: 'angry' as const },
    { id: '6', start: 41, end: 48, speaker: 'customer' as const, text: '你等着，我要去银监会投诉你们！', emotion: 'angry' as const },
    { id: '7', start: 49, end: 52, speaker: 'agent' as const, text: '爱去哪去哪！', emotion: 'annoyed' as const }
  ],
  [
    { id: '1', start: 0, end: 5, speaker: 'agent' as const, text: '朱女士您好，我是XX银行的客服代表。', emotion: 'neutral' as const },
    { id: '2', start: 6, end: 10, speaker: 'customer' as const, text: '你好，有什么事？', emotion: 'neutral' as const },
    { id: '3', start: 11, end: 25, speaker: 'agent' as const, text: '您的信用卡本月应还款6,500元，已经逾期22天了，请问您什么时候能处理呢？', emotion: 'neutral' as const },
    { id: '4', start: 26, end: 38, speaker: 'customer' as const, text: '我这个月确实困难，能不能申请分期还款？', emotion: 'anxious' as const },
    { id: '5', start: 39, end: 55, speaker: 'agent' as const, text: '可以的，我们提供3、6、12期分期方案。您希望分几期呢？手续费率分别是0.8%、1.2%、1.5%。', emotion: 'neutral' as const },
    { id: '6', start: 56, end: 65, speaker: 'customer' as const, text: '那分6期吧，每个月还1,100左右我还能承受。', emotion: 'neutral' as const },
    { id: '7', start: 66, end: 72, speaker: 'agent' as const, text: '好的，我这就为您办理分期业务，请稍等。', emotion: 'happy' as const }
  ],
  [
    { id: '1', start: 0, end: 6, speaker: 'agent' as const, text: '胡先生，您的贷款逾期已经超过90天了。', emotion: 'neutral' as const },
    { id: '2', start: 7, end: 15, speaker: 'customer' as const, text: '我知道，但是我真的没钱，你们把我房子收了吧。', emotion: 'sad' as const },
    { id: '3', start: 16, end: 30, speaker: 'agent' as const, text: '胡先生，房子拍卖是最后的手段，我们也不希望走到那一步。您看看还有什么其他办法吗？', emotion: 'neutral' as const },
    { id: '4', start: 31, end: 45, speaker: 'customer' as const, text: '我真的没办法了，生意失败，老婆也跑了，我现在一无所有。', emotion: 'sad' as const },
    { id: '5', start: 46, end: 60, speaker: 'agent' as const, text: '非常理解您的处境。我会把您的情况上报，看看能否给您制定一个特殊的还款方案。', emotion: 'neutral' as const },
    { id: '6', start: 61, end: 68, speaker: 'customer' as const, text: '谢谢你，给我一点时间，我会想办法的。', emotion: 'neutral' as const },
    { id: '7', start: 69, end: 75, speaker: 'agent' as const, text: '好的，我会持续关注您的情况，有问题随时联系我。', emotion: 'neutral' as const }
  ],
  [
    { id: '1', start: 0, end: 5, speaker: 'agent' as const, text: '郭女士，关于您的逾期账单，我们今天必须解决。', emotion: 'neutral' as const },
    { id: '2', start: 6, end: 12, speaker: 'customer' as const, text: '我在上班，不方便说话。', emotion: 'annoyed' as const },
    { id: '3', start: 13, end: 22, speaker: 'agent' as const, text: '那您看什么时候方便？我们电话沟通一下还款方案。', emotion: 'neutral' as const },
    { id: '4', start: 23, end: 28, speaker: 'customer' as const, text: '晚上8点以后吧。', emotion: 'neutral' as const },
    { id: '5', start: 29, end: 38, speaker: 'agent' as const, text: '好的，那我晚上8点准时给您打电话。', emotion: 'neutral' as const },
    { id: '6', start: 39, end: 43, speaker: 'customer' as const, text: '好，先这样吧。', emotion: 'neutral' as const },
    { id: '7', start: 44, end: 48, speaker: 'agent' as const, text: '好的，晚上见！', emotion: 'happy' as const }
  ],
  [
    { id: '1', start: 0, end: 5, speaker: 'agent' as const, text: '林先生，您的账单已经逾期120天了！', emotion: 'annoyed' as const },
    { id: '2', start: 6, end: 12, speaker: 'customer' as const, text: '我知道，正在筹钱。', emotion: 'neutral' as const },
    { id: '3', start: 13, end: 25, speaker: 'agent' as const, text: '您每次都这么说！我们已经很耐心了，今天必须给个明确的还款时间！', emotion: 'angry' as const },
    { id: '4', start: 26, end: 35, speaker: 'customer' as const, text: '我说了在筹钱，你听不懂吗？', emotion: 'angry' as const },
    { id: '5', start: 36, end: 48, speaker: 'agent' as const, text: '行，那我就直接走法律程序了，您等着收法院传票吧！', emotion: 'angry' as const },
    { id: '6', start: 49, end: 55, speaker: 'customer' as const, text: '随便你，大不了坐牢！', emotion: 'angry' as const },
    { id: '7', start: 56, end: 60, speaker: 'agent' as const, text: '那就别怪我们不客气！', emotion: 'angry' as const }
  ],
  [
    { id: '1', start: 0, end: 5, speaker: 'agent' as const, text: '何女士您好，我是XX银行的客服。', emotion: 'neutral' as const },
    { id: '2', start: 6, end: 10, speaker: 'customer' as const, text: '你好。', emotion: 'neutral' as const },
    { id: '3', start: 11, end: 22, speaker: 'agent' as const, text: '您有一笔2,800元的账单逾期5天了，请问是忘记还款了吗？', emotion: 'neutral' as const },
    { id: '4', start: 23, end: 32, speaker: 'customer' as const, text: '是的，太忙了给忘了，不好意思。', emotion: 'neutral' as const },
    { id: '5', start: 33, end: 42, speaker: 'agent' as const, text: '没关系，那您今天能处理吗？金额也不大。', emotion: 'neutral' as const },
    { id: '6', start: 43, end: 50, speaker: 'customer' as const, text: '现在就去还，谢谢你提醒我。', emotion: 'happy' as const },
    { id: '7', start: 51, end: 55, speaker: 'agent' as const, text: '不客气，感谢您的配合！', emotion: 'happy' as const }
  ],
  [
    { id: '1', start: 0, end: 6, speaker: 'agent' as const, text: '高先生，您的欠款我们已经催了很多次了。', emotion: 'neutral' as const },
    { id: '2', start: 7, end: 15, speaker: 'customer' as const, text: '我知道，但是公司裁员了，我现在失业在家。', emotion: 'sad' as const },
    { id: '3', start: 16, end: 28, speaker: 'agent' as const, text: '明白了。那您看能不能先还个最低还款额，缓解一下逾期压力？', emotion: 'neutral' as const },
    { id: '4', start: 29, end: 40, speaker: 'customer' as const, text: '最低还款额是多少？我现在手上只有2,000多。', emotion: 'neutral' as const },
    { id: '5', start: 41, end: 52, speaker: 'agent' as const, text: '最低还款额是1,800元。您如果还了这个，剩下的可以协商延期。', emotion: 'neutral' as const },
    { id: '6', start: 53, end: 62, speaker: 'customer' as const, text: '那行，我这就去还1,800，剩下的你们给我延期吧。', emotion: 'neutral' as const },
    { id: '7', start: 63, end: 70, speaker: 'agent' as const, text: '好的，还款后请保留凭证，我会为您申请延期方案。', emotion: 'happy' as const }
  ],
  [
    { id: '1', start: 0, end: 5, speaker: 'agent' as const, text: '梁女士，您的欠款什么时候能处理？', emotion: 'neutral' as const },
    { id: '2', start: 6, end: 12, speaker: 'customer' as const, text: '我明天发工资，发了就还。', emotion: 'neutral' as const },
    { id: '3', start: 13, end: 20, speaker: 'agent' as const, text: '明天几点能到账呢？', emotion: 'neutral' as const },
    { id: '4', start: 21, end: 28, speaker: 'customer' as const, text: '一般是下午5点左右。', emotion: 'neutral' as const },
    { id: '5', start: 29, end: 38, speaker: 'agent' as const, text: '好的，那我把时间记到明天下午6点。', emotion: 'neutral' as const },
    { id: '6', start: 39, end: 45, speaker: 'customer' as const, text: '好的，明天一定还。', emotion: 'neutral' as const },
    { id: '7', start: 46, end: 52, speaker: 'agent' as const, text: '好的，感谢您的配合，明天见！', emotion: 'happy' as const }
  ]
];

const violationsTemplates = [
  [],
  [
    { id: 'v1', rule: '禁止威胁恐吓', description: '坐席使用了"把你拉入黑名单"、"坐牢"等极端措辞。', evidence: '如果你再不还钱，法院会把你拉入黑名单，到时候你就坐牢吧！', deduction: 30, timestamp: 25, severity: '严重违规' as const },
    { id: 'v2', rule: '礼貌用语缺失', description: '坐席语气生硬，包含"随便你"等推诿情绪。', evidence: '随你便吧，跟你说不通，就这样。', deduction: 10, timestamp: 45, severity: '服务瑕疵' as const }
  ],
  [],
  [],
  [
    { id: 'v1', rule: '服务态度恶劣', description: '坐席使用威胁性语言，态度恶劣。', evidence: '到时候法院传票下来你就后悔了！', deduction: 20, timestamp: 30, severity: '严重违规' as const },
    { id: 'v2', rule: '情绪控制不当', description: '坐席未能控制情绪，与客户发生争执。', evidence: '你这是什么态度？', deduction: 10, timestamp: 20, severity: '一般违规' as const }
  ],
  [],
  [],
  [
    { id: 'v1', rule: '禁止威胁恐吓', description: '坐席使用激烈言辞威胁客户。', evidence: '那就走着瞧！', deduction: 25, timestamp: 40, severity: '严重违规' as const },
    { id: 'v2', rule: '服务态度恶劣', description: '坐席质问客户还款意愿。', evidence: '你是不是根本不想还？', deduction: 15, timestamp: 15, severity: '一般违规' as const }
  ],
  [],
  [],
  [],
  [
    { id: 'v1', rule: '禁止威胁恐吓', description: '坐席威胁要走法律程序，语气强硬。', evidence: '那我就直接走法律程序了，您等着收法院传票吧！', deduction: 25, timestamp: 35, severity: '严重违规' as const },
    { id: 'v2', rule: '服务态度恶劣', description: '坐席态度急躁，缺乏耐心。', evidence: '您每次都这么说！我们已经很耐心了！', deduction: 10, timestamp: 20, severity: '服务瑕疵' as const }
  ],
  [],
  [],
  []
];

export const MOCK_CASES: CaseData[] = chineseNames.map((name, index) => {
  const segments = segmentsTemplates[index % segmentsTemplates.length];
  const violations = violationsTemplates[index % violationsTemplates.length];
  const durationSeconds = Math.max(...segments.map(s => s.end), 60);
  const minutes = Math.floor(durationSeconds / 60);
  const seconds = durationSeconds % 60;
  
  const riskLevels: RiskLevel[] = ['高', '中', '低'];
  const repaymentWills: RepaymentWill[] = ['低', '中', '高'];
  const negotiationAttitudes: NegotiationAttitude[] = ['配合', '犹豫', '对抗', '回避'];
  const caseStatuses: CaseStatus[] = ['待处理', '处理中', '已完成', '已归档'];
  
  const overdueAmounts = [2800, 15000, 120000, 8600, 25000, 3200, 8500, 18000, 6500, 500000, 12000, 45000, 2800, 1800, 6800];
  const overdueDays = [5, 45, 45, 30, 60, 7, 25, 50, 22, 90, 18, 120, 5, 12, 15];
  
  const baseScore = violations.length > 0 
    ? Math.max(0, 100 - violations.reduce((sum, v) => sum + v.deduction, 0))
    : 90 + Math.floor(Math.random() * 10);
    
  const agent = agents[index % agents.length];
  
  return {
    id: String(index + 1),
    caseNo: generateCaseNo(index),
    name,
    phone: `138****${String(1000 + index * 123).slice(-4)}`,
    idCard: `310***********${String(1000 + index * 111).slice(-4)}`,
    duration: `${minutes}分${seconds}秒`,
    durationSeconds,
    type: index % 3 === 0 ? 'AI识别' : '人工导入',
    audioSrc: DEMO_AUDIO_BASE,
    segments,
    riskLevel: violations.length > 0 ? '高' : riskLevels[index % 3],
    totalScore: baseScore,
    violations,
    repaymentWill: violations.length > 0 ? '低' : repaymentWills[index % 3],
    economicStatus: index % 5 === 0 ? '失业' : index % 4 === 0 ? '困难' : '稳定',
    complaintRisk: violations.length > 0 ? '高' : riskLevels[(index + 1) % 3],
    negotiationAttitude: violations.length > 0 ? '对抗' : negotiationAttitudes[index % 4],
    status: caseStatuses[index % 4],
    agentName: agent.name,
    agentId: agent.id,
    callTime: `${9 + (index % 8)}:${String(10 + (index * 5) % 50).padStart(2, '0')}`,
    callDate: new Date(Date.now() - index * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    overdueAmount: overdueAmounts[index % overdueAmounts.length],
    overdueDays: overdueDays[index % overdueDays.length],
    nextContactTime: violations.length > 0 ? '升级处理' : `${new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]} ${10 + (index % 6)}:00`,
    todoItems: violations.length > 0 
      ? '客户情绪激动，建议升级至主管处理，避免事态升级' 
      : '客户承诺还款，按时跟进确认到账情况',
    isRefuseRepayment: violations.length > 0,
    tags: violations.length > 0 
      ? ['情绪失控', '投诉风险', '升级处理'] 
      : ['承诺还款', '正常沟通', '按时跟进']
  };
});

export const QC_RULES: QCConfig[] = [
  {
    id: 'r1',
    code: 'R001',
    name: '身份确认',
    desc: '通话开始时必须确认客户身份，包括姓名及必要个人信息核对。',
    deduction: 10,
    keywords: ['身份证', '姓名', '核对'],
    severity: '一般违规',
    isActive: true,
    linkedTags: ['身份确认'],
    createdAt: '2024-01-15',
    updatedAt: '2024-12-20'
  },
  {
    id: 'r2',
    code: 'R002',
    name: '禁止威胁恐吓',
    desc: '严禁使用威胁、恐吓性语言，如提及刑事责任、非法黑名单等。',
    deduction: 30,
    keywords: ['坐牢', '黑名单', '法院', '抓人', '传票', '起诉'],
    severity: '严重违规',
    isActive: true,
    linkedTags: ['禁止骚扰', '合规红线'],
    createdAt: '2024-01-10',
    updatedAt: '2024-12-18'
  },
  {
    id: 'r3',
    code: 'R003',
    name: '服务态度规范',
    desc: '保持礼貌用语，控制情绪，严禁讥讽、嘲笑或恶意挂断。',
    deduction: 15,
    keywords: ['随便你', '就这样', '爱咋咋地', '走着瞧'],
    severity: '一般违规',
    isActive: true,
    linkedTags: ['标准话术', '服务态度'],
    createdAt: '2024-01-12',
    updatedAt: '2024-12-15'
  },
  {
    id: 'r4',
    code: 'R004',
    name: '情绪控制',
    desc: '坐席需保持专业素养，不得与客户发生争执或情绪对抗。',
    deduction: 10,
    keywords: ['你什么态度', '怪谁', '你自己'],
    severity: '服务瑕疵',
    isActive: true,
    linkedTags: ['情绪管理'],
    createdAt: '2024-02-01',
    updatedAt: '2024-11-30'
  },
  {
    id: 'r5',
    code: 'R005',
    name: '信息保密',
    desc: '不得向第三方透露客户债务信息，保护客户隐私。',
    deduction: 25,
    keywords: ['你家人', '你单位', '你朋友'],
    severity: '严重违规',
    isActive: true,
    linkedTags: ['隐私保护', '合规红线'],
    createdAt: '2024-01-20',
    updatedAt: '2024-12-10'
  },
  {
    id: 'r6',
    code: 'R006',
    name: '通话时长控制',
    desc: '单次催收通话不得超过合理时长，避免骚扰客户。',
    deduction: 5,
    keywords: ['长时间'],
    severity: '服务瑕疵',
    isActive: false,
    linkedTags: ['通话规范'],
    createdAt: '2024-03-01',
    updatedAt: '2024-10-15'
  }
];

export const MOCK_APPEALS: AppealItem[] = [
  {
    id: 'appeal-001',
    caseId: '2',
    caseNo: 'CASE-20250205-002',
    ruleName: '禁止威胁恐吓',
    agentName: '王小明',
    agentId: 'AG001',
    score: -30,
    evidence: '如果你再不还钱，法院会把你拉入黑名单，到时候你就坐牢吧！',
    submitTime: '2026/01/09 21:42:28',
    status: 'pending',
    appealReason: '客户当时态度非常恶劣，多次辱骂我，我一时情绪失控。但实际上我并没有真的要威胁客户，只是在解释法律后果。',
    audioSrc: DEMO_AUDIO_BASE,
    duration: '52秒',
    customerName: '李娜'
  },
  {
    id: 'appeal-002',
    caseId: '2',
    caseNo: 'CASE-20250205-002',
    ruleName: '服务态度规范',
    agentName: '王小明',
    agentId: 'AG001',
    score: -10,
    evidence: '随你便吧，跟你说不通，就这样。',
    submitTime: '2026/01/09 22:15:33',
    status: 'pending',
    appealReason: '客户先态度恶劣，我只是想结束通话，避免事态进一步升级。',
    audioSrc: DEMO_AUDIO_BASE,
    duration: '52秒',
    customerName: '李娜'
  },
  {
    id: 'appeal-003',
    caseId: '5',
    caseNo: 'CASE-20250205-005',
    ruleName: '服务态度规范',
    agentName: '张建国',
    agentId: 'AG003',
    score: -20,
    evidence: '到时候法院传票下来你就后悔了！',
    submitTime: '2026/01/08 14:30:15',
    status: 'pending',
    appealReason: '客户拖欠超过60天，我只是在告知可能的法律后果，并非威胁。',
    audioSrc: DEMO_AUDIO_BASE,
    duration: '55秒',
    customerName: '刘洋'
  },
  {
    id: 'appeal-004',
    caseId: '8',
    caseNo: 'CASE-20250205-008',
    ruleName: '禁止威胁恐吓',
    agentName: '刘丽华',
    agentId: 'AG004',
    score: -25,
    evidence: '那就走着瞧！',
    submitTime: '2026/01/07 09:20:45',
    status: 'approved',
    reviewComment: '经复核，该句话虽有不当，但不构成威胁，酌情通过。',
    reviewedBy: '审核主管',
    reviewedAt: '2026/01/08 10:15:30',
    audioSrc: DEMO_AUDIO_BASE,
    duration: '52秒',
    customerName: '马超'
  },
  {
    id: 'appeal-005',
    caseId: '8',
    caseNo: 'CASE-20250205-008',
    ruleName: '服务态度规范',
    agentName: '刘丽华',
    agentId: 'AG004',
    score: -15,
    evidence: '你是不是根本不想还？',
    submitTime: '2026/01/07 09:25:12',
    status: 'rejected',
    reviewComment: '该表述确有质问客户之嫌，不符合服务规范，维持原判。',
    reviewedBy: '审核主管',
    reviewedAt: '2026/01/08 10:20:15',
    audioSrc: DEMO_AUDIO_BASE,
    duration: '52秒',
    customerName: '马超'
  },
  {
    id: 'appeal-006',
    caseId: '12',
    caseNo: 'CASE-20250205-012',
    ruleName: '禁止威胁恐吓',
    agentName: '陈志强',
    agentId: 'AG005',
    score: -25,
    evidence: '那我就直接走法律程序了，您等着收法院传票吧！',
    submitTime: '2026/01/06 16:45:22',
    status: 'pending',
    appealReason: '客户逾期120天，多次承诺未兑现，我只是想让其重视还款义务。',
    audioSrc: DEMO_AUDIO_BASE,
    duration: '60秒',
    customerName: '林涛'
  },
  {
    id: 'appeal-007',
    caseId: '12',
    caseNo: 'CASE-20250205-012',
    ruleName: '服务态度规范',
    agentName: '陈志强',
    agentId: 'AG005',
    score: -10,
    evidence: '您每次都这么说！我们已经很耐心了！',
    submitTime: '2026/01/06 16:50:33',
    status: 'pending',
    appealReason: '客户确实多次违约，我说的是事实，并非态度问题。',
    audioSrc: DEMO_AUDIO_BASE,
    duration: '60秒',
    customerName: '林涛'
  },
  {
    id: 'appeal-008',
    caseId: '3',
    caseNo: 'CASE-20250205-003',
    ruleName: '服务态度规范',
    agentName: '赵雅琴',
    agentId: 'AG006',
    score: -5,
    evidence: '您看能不能先还一部分，表示一下诚意？',
    submitTime: '2026/01/05 11:20:10',
    status: 'approved',
    reviewComment: '该表述属于正常协商用语，不构成违规。',
    reviewedBy: '审核主管',
    reviewedAt: '2026/01/06 09:30:45',
    audioSrc: DEMO_AUDIO_BASE,
    duration: '78秒',
    customerName: '王芳'
  }
];

export const MOCK_USERS: User[] = [
  {
    id: 'U001',
    name: '系统管理员',
    username: 'admin',
    email: 'admin@bank.com',
    phone: '13800138000',
    role: 'admin',
    status: 'active',
    department: '系统管理部',
    joinDate: '2020-01-01',
    lastLogin: '2026-02-05 09:30:25',
    totalCases: 0,
    complianceRate: 100
  },
  {
    id: 'AG001',
    name: '王小明',
    username: 'wangxm',
    email: 'wangxm@bank.com',
    phone: '13800138001',
    role: 'agent',
    status: 'active',
    department: '催收一部',
    joinDate: '2023-03-15',
    lastLogin: '2026-02-05 08:45:12',
    totalCases: 1256,
    complianceRate: 94.5
  },
  {
    id: 'AG002',
    name: '李红',
    username: 'lihong',
    email: 'lihong@bank.com',
    phone: '13800138002',
    role: 'agent',
    status: 'active',
    department: '催收一部',
    joinDate: '2023-06-20',
    lastLogin: '2026-02-05 08:50:33',
    totalCases: 982,
    complianceRate: 96.8
  },
  {
    id: 'AG003',
    name: '张建国',
    username: 'zhangjg',
    email: 'zhangjg@bank.com',
    phone: '13800138003',
    role: 'agent',
    status: 'active',
    department: '催收二部',
    joinDate: '2022-11-08',
    lastLogin: '2026-02-05 09:15:45',
    totalCases: 1875,
    complianceRate: 92.3
  },
  {
    id: 'AG004',
    name: '刘丽华',
    username: 'liulh',
    email: 'liulh@bank.com',
    phone: '13800138004',
    role: 'agent',
    status: 'suspended',
    department: '催收二部',
    joinDate: '2023-01-12',
    lastLogin: '2026-02-04 17:30:22',
    totalCases: 1456,
    complianceRate: 89.2
  },
  {
    id: 'AG005',
    name: '陈志强',
    username: 'chenzq',
    email: 'chenzq@bank.com',
    phone: '13800138005',
    role: 'agent',
    status: 'active',
    department: '催收三部',
    joinDate: '2022-08-25',
    lastLogin: '2026-02-05 08:30:15',
    totalCases: 2134,
    complianceRate: 91.7
  },
  {
    id: 'AG006',
    name: '赵雅琴',
    username: 'zhaoyq',
    email: 'zhaoyq@bank.com',
    phone: '13800138006',
    role: 'agent',
    status: 'active',
    department: '催收三部',
    joinDate: '2024-02-10',
    lastLogin: '2026-02-05 09:00:45',
    totalCases: 456,
    complianceRate: 97.2
  },
  {
    id: 'SV001',
    name: '催收主管李',
    username: 'supervisor1',
    email: 'supervisor1@bank.com',
    phone: '13800138007',
    role: 'supervisor',
    status: 'active',
    department: '催收管理部',
    joinDate: '2021-05-18',
    lastLogin: '2026-02-05 09:10:30',
    totalCases: 0,
    complianceRate: 100
  },
  {
    id: 'SV002',
    name: '质检主管王',
    username: 'supervisor2',
    email: 'supervisor2@bank.com',
    phone: '13800138008',
    role: 'supervisor',
    status: 'active',
    department: '质量管理部',
    joinDate: '2021-08-22',
    lastLogin: '2026-02-05 08:55:18',
    totalCases: 0,
    complianceRate: 100
  }
];

export const DASHBOARD_STATS: DashboardStats = {
  totalCases: 28491,
  totalCasesTrend: '+8.4%',
  complianceRate: 96.2,
  complianceRateTrend: '+1.2%',
  highRiskCases: 12,
  highRiskCasesTrend: '-4.5%',
  avgDuration: "3'24\"",
  avgDurationTrend: '+0.2%',
  pendingAppeals: 5,
  todayCases: 156,
  weekCases: 1892,
  monthCases: 28491
};

export const TREND_DATA: TrendData[] = [
  { date: '2026-01-30', score: 88, cases: 420, violations: 15 },
  { date: '2026-01-31', score: 92, cases: 380, violations: 12 },
  { date: '2026-02-01', score: 85, cases: 450, violations: 18 },
  { date: '2026-02-02', score: 95, cases: 410, violations: 8 },
  { date: '2026-02-03', score: 91, cases: 430, violations: 14 },
  { date: '2026-02-04', score: 93, cases: 395, violations: 11 },
  { date: '2026-02-05', score: 96, cases: 156, violations: 3 }
];

export const VIOLATION_TYPE_DATA = [
  { name: '威胁恐吓', value: 45, color: '#ef4444' },
  { name: '服务态度', value: 32, color: '#f59e0b' },
  { name: '隐私泄露', value: 18, color: '#6366f1' },
  { name: '身份确认', value: 25, color: '#10b981' },
  { name: '情绪控制', value: 12, color: '#8b5cf6' }
];

export const AGENT_PERFORMANCE: AgentPerformance[] = [
  { agentId: 'AG006', agentName: '赵雅琴', totalCases: 456, avgScore: 97.2, complianceRate: 97.2, violationCount: 2, rank: 1 },
  { agentId: 'AG002', agentName: '李红', totalCases: 982, avgScore: 96.8, complianceRate: 96.8, violationCount: 5, rank: 2 },
  { agentId: 'AG001', agentName: '王小明', totalCases: 1256, avgScore: 94.5, complianceRate: 94.5, violationCount: 12, rank: 3 },
  { agentId: 'AG005', agentName: '陈志强', totalCases: 2134, avgScore: 91.7, complianceRate: 91.7, violationCount: 28, rank: 4 },
  { agentId: 'AG003', agentName: '张建国', totalCases: 1875, avgScore: 92.3, complianceRate: 92.3, violationCount: 22, rank: 5 },
  { agentId: 'AG004', agentName: '刘丽华', totalCases: 1456, avgScore: 89.2, complianceRate: 89.2, violationCount: 18, rank: 6 }
];

export const MONTHLY_STATS = [
  { month: '1月', cases: 24500, score: 93.2, violations: 185 },
  { month: '2月', cases: 21800, score: 94.5, violations: 165 },
  { month: '3月', cases: 26100, score: 92.8, violations: 198 },
  { month: '4月', cases: 25300, score: 95.1, violations: 142 },
  { month: '5月', cases: 27800, score: 94.3, violations: 178 },
  { month: '6月', cases: 26900, score: 95.8, violations: 128 },
  { month: '7月', cases: 28400, score: 94.9, violations: 156 },
  { month: '8月', cases: 27500, score: 96.2, violations: 132 },
  { month: '9月', cases: 26200, score: 95.5, violations: 148 },
  { month: '10月', cases: 25800, score: 96.8, violations: 115 },
  { month: '11月', cases: 27100, score: 95.9, violations: 138 },
  { month: '12月', cases: 28491, score: 96.2, violations: 125 }
];
