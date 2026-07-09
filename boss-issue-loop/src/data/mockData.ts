import type { Issue, IssueSource, IssueStatus, IssueType, Severity } from '../types';

type Seed = Pick<Issue, 'id' | 'title' | 'source' | 'type' | 'severity' | 'module' | 'status' | 'owner' | 'description'> &
  Partial<Pick<Issue, 'version' | 'createdAt' | 'reproduceSteps' | 'evidence' | 'playerFeedback' | 'resources' | 'suggestion' | 'acceptanceCriteria' | 'logs'>>;

const issue = (seed: Seed): Issue => ({
  version: 'v0.8.3',
  createdAt: '2026-07-06',
  reproduceSteps: ['进入赤焰妖王战斗', '触发对应战斗条件', '记录表现并重复验证 3 次'],
  evidence: ['内部测试中可稳定观察到该问题', '相关体验指标偏离当前版本目标'],
  playerFeedback: ['这个时机很难判断。', '第一次遇到时不知道发生了什么。'],
  resources: ['战斗录像 #PT-083', '埋点切片 #EV-204'],
  suggestion: ['由主责角色完成首轮调整', '在内部测试服进行定向回归'],
  acceptanceCriteria: ['连续 20 场测试不出现阻塞性异常', '目标体验指标回到版本阈值以内'],
  logs: [{ time: '07-06 10:20', operator: 'QA·林澈', action: '由内部测试反馈创建问题' }],
  ...seed,
});

export const initialIssues: Issue[] = [
  issue({
    id: 'BIL-083-001',
    title: '二阶段突进技能前摇不明显',
    source: '玩家反馈',
    type: '体验问题',
    severity: 'P1 严重',
    module: '动作动画',
    status: '修复中',
    owner: '动画·沈砚',
    description: 'Boss 进入二阶段后突进频率提高，但前摇姿态被火焰覆盖，首次体验很难识别攻击方向，造成大量非预期死亡。',
    reproduceSteps: ['进入赤焰妖王 Boss 战', '将 Boss 血量压至 50% 以下', '触发二阶段', '与 Boss 保持中距离', '观察突进技能前摇'],
    evidence: ['该技能造成 42% 的二阶段死亡', '68% 测试玩家表示“看不清起手动作”', '平均反应窗口约 0.35 秒', '该技能首次命中率为 81%'],
    playerFeedback: ['“感觉突然被秒了。”', '“看不出它什么时候要冲过来。”', '“火焰特效和身体动作混在一起。”'],
    resources: ['录像：PT083-二阶段-17', '动画状态：Charge_Dash_B', '事件：boss_dash_hit'],
    suggestion: ['增加 6–8 帧前摇动作', '强化释放前音效提示', '降低火焰特效透明度', '加入明确蓄力姿态', '降低首次释放追踪强度'],
    acceptanceCriteria: ['70% 以上测试成员首次战斗能识别前摇', '该技能死亡占比降至 28% 以下', '“看不清前摇”负反馈下降 50%'],
    logs: [
      { time: '07-06 10:20', operator: 'QA·林澈', action: '创建问题并标记 P1' },
      { time: '07-07 14:10', operator: '战斗策划·顾川', action: '确认问题，补充反应窗口数据' },
      { time: '07-08 11:35', operator: '动画·沈砚', action: '开始制作前摇调整版本' },
    ],
  }),
  issue({ id: 'BIL-083-002', title: '火焰特效遮挡攻击判定', source: '玩家反馈', type: '美术表现问题', severity: 'P1 严重', module: '特效表现', status: '已确认', owner: '特效·唐岚', description: '高亮火焰层覆盖武器轮廓与地面判定边界，玩家无法准确判断闪避方向。', evidence: ['遮挡相关反馈 37 条', '录像抽检中 64% 命中发生于高亮峰值'], suggestion: ['降低核心火焰不透明度', '将伤害边界提示前置 0.2 秒'] }),
  issue({ id: 'BIL-083-003', title: '墙角场景下镜头异常拉近', source: '测试反馈', type: '镜头问题', severity: 'P1 严重', module: '镜头系统', status: '待验证', owner: '程序·陆衡', description: '角色被压至岩壁附近时镜头碰撞体连续回缩，Boss 上半身离开画面。', evidence: ['墙角战斗中触发率 31%', '问题发生后 5 秒内死亡率提升 22%'], suggestion: ['调整墙体探针半径', '为大型 Boss 增加镜头最小距离'], acceptanceCriteria: ['四个墙角点位各测试 15 场无视野丢失', '镜头急缩幅度小于 12%'] }),
  issue({ id: 'BIL-083-004', title: '地面火焰伤害偏高', source: '数据异常', type: '数值问题', severity: 'P2 一般', module: '数值配置', status: '待确认', owner: '战斗策划·顾川', description: '地面持续伤害与突进压制叠加后，玩家容错窗口低于版本目标。', evidence: ['地面火焰造成 23% 总死亡', '中位停留 0.8 秒即损失 46% 生命'], suggestion: ['单跳伤害下调 12%', '持续时间由 6 秒缩短为 4.8 秒'] }),
  issue({ id: 'BIL-083-005', title: 'Boss 连击结束后恢复时间过短', source: '玩家反馈', type: '体验问题', severity: 'P2 一般', module: 'Boss AI', status: '修复中', owner: 'AI程序·楚骁', description: '五段连击结束到下一技能决策仅有极短空档，重武器玩家无法形成有效反击。', evidence: ['连击后平均安全窗口 0.62 秒', '重武器流派输出时间低于均值 38%'], suggestion: ['恢复硬直增加至 1.1 秒', '连续两次压制后强制进入游走决策'] }),
  issue({ id: 'BIL-083-006', title: '受击音效反馈不明显', source: '玩家反馈', type: '音频问题', severity: 'P3 轻微', module: '音频反馈', status: '已关闭', owner: '音频·闻笙', description: '轻重攻击命中 Boss 时音色层级接近，无法通过听觉确认有效命中。', evidence: ['音频辨识测试正确率 54%'], suggestion: ['重击叠加低频瞬态', '弱点命中增加独立金属泛音'], acceptanceCriteria: ['盲听辨识正确率达到 80%'], logs: [{ time: '07-05 09:10', operator: '音频·闻笙', action: '完成混音并提交验证' }, { time: '07-08 16:40', operator: 'QA·林澈', action: '验证通过并关闭' }] }),
  issue({ id: 'BIL-083-007', title: 'Boss 二阶段转场动画偶发卡顿', source: '日志分析', type: '性能问题', severity: 'P1 严重', module: '性能优化', status: '待验证', owner: '程序·简墨', description: '二阶段资源切换时主线程出现瞬时尖峰，部分设备发生可感知停顿。', evidence: ['中配设备 P95 卡顿 286ms', '资源加载日志存在重复请求'], suggestion: ['预加载二阶段火焰资源', '合并重复特效实例'] }),
  issue({ id: 'BIL-083-008', title: '玩家复活后 Boss 状态异常重置', source: '日志分析', type: 'Bug', severity: 'P0 阻塞', module: 'Boss AI', status: '修复中', owner: 'AI程序·楚骁', description: '特定复活点重入战斗时，Boss 血量保留但阶段状态机回到一阶段，导致技能与表现错位。', reproduceSteps: ['二阶段被击败', '在场景内复活点复活', '立即进入 Boss 仇恨范围', '观察 Boss 状态与技能组'], evidence: ['复现率 4/10', '日志显示 PhaseState 与 HPBucket 不一致'], suggestion: ['复活重入时统一从战斗快照恢复', '增加阶段状态断言'], acceptanceCriteria: ['复活路径连续回归 30 次状态一致'] }),
  issue({ id: 'BIL-083-009', title: '场景边缘碰撞导致角色卡住', source: '测试反馈', type: '碰撞问题', severity: 'P1 严重', module: '场景关卡', status: '已确认', owner: '关卡·苏砾', description: '东侧断壁与地面碰撞体形成狭缝，闪避后角色可能无法移动。', evidence: ['固定点位复现率 70%', '卡住后仅受击位移可脱离'], suggestion: ['合并碰撞体并扩大安全边界', '增加导航阻挡可视化检查'] }),
  issue({ id: 'BIL-083-010', title: '锁定视角在大型体型 Boss 下不稳定', source: '玩家反馈', type: '镜头问题', severity: 'P2 一般', module: '镜头系统', status: '待确认', owner: '程序·陆衡', description: '近身位于 Boss 足部时锁定点频繁切换，镜头产生上下摆动。', evidence: ['近身锁定点切换频率 3.4 次/秒'], suggestion: ['增加锁定点切换滞回', '近身优先胸口稳定锚点'] }),
  issue({ id: 'BIL-083-011', title: '远距离法术命中反馈不清晰', source: '测试反馈', type: '体验问题', severity: 'P3 轻微', module: '特效表现', status: '已关闭', owner: '特效·唐岚', description: '远距离命中时受击闪光尺度过小，伤害数字易被环境火星淹没。', evidence: ['远程玩家命中确认评分 2.7/5'], suggestion: ['远距离动态放大受击闪光', '提高伤害数字与背景对比度'], acceptanceCriteria: ['命中确认评分达到 4/5'], logs: [{ time: '07-04 13:20', operator: '特效·唐岚', action: '提交远程反馈增强方案' }, { time: '07-07 17:00', operator: 'QA·林澈', action: '验证通过并关闭' }] }),
  issue({ id: 'BIL-083-012', title: '二阶段火焰提示范围与实际伤害范围不一致', source: '数据异常', type: '碰撞问题', severity: 'P1 严重', module: '碰撞判定', status: '待验证', owner: '程序·简墨', description: '火焰外圈视觉衰减区域仍有伤害判定，玩家认为已离开危险区却持续掉血。', evidence: ['视觉半径 4.2m，伤害半径 4.8m', '边缘区域受击投诉 19 条'], suggestion: ['统一视觉与碰撞半径', '增加自动化范围对齐检查'], acceptanceCriteria: ['可视边界与伤害边界误差小于 0.1m'] }),
];

export const statuses: IssueStatus[] = ['待确认', '已确认', '修复中', '待验证', '已关闭'];
export const severities: Severity[] = ['P0 阻塞', 'P1 严重', 'P2 一般', 'P3 轻微'];
export const issueTypes: IssueType[] = ['体验问题', 'Bug', '数值问题', '动画问题', '镜头问题', '碰撞问题', 'AI行为问题', '性能问题', '音频问题', '美术表现问题'];
export const sources: IssueSource[] = ['测试反馈', '玩家反馈', '日志分析', '数据异常'];

export const deathReasons = [
  ['突进技能', 42], ['地面火焰', 23], ['镜头遮挡', 16], ['连击压制', 11], ['其他', 8],
] as const;

export const feedbackKeywords = ['看不清前摇', '火焰太亮', '镜头贴墙', '闪避时机不清楚', '二阶段太突然', '读招困难', '音效提示不足'];

export const feedbackClusters = [
  { name: '动作可读性问题', count: 46, sample: '起手动作和火焰混在一起，来不及判断。' },
  { name: '视觉遮挡问题', count: 31, sample: '屏幕很亮，但危险边界反而看不到。' },
  { name: '镜头问题', count: 22, sample: '贴墙后只看见 Boss 的脚。' },
  { name: '数值压力问题', count: 14, sample: '二阶段几乎没有喘息机会。' },
  { name: '音频提示不足', count: 9, sample: '如果冲刺前有声音会更容易反应。' },
  { name: 'Bug / 异常问题', count: 6, sample: '复活后 Boss 招式像回到一阶段。' },
];

export const collaborationRows = [
  ['二阶段突进前摇不明显', '主责', '协作', '主责', '协作', '协作', '验收'],
  ['火焰特效遮挡判定', '协作', '协作', '—', '主责', '—', '验收'],
  ['墙角镜头异常拉近', '—', '主责', '—', '—', '—', '验收'],
  ['地面火焰伤害偏高', '主责', '协作', '—', '协作', '—', '验收'],
] as const;

export const roleTodos = [
  ['策划', '调整二阶段技能释放频率，重新评估伤害窗口', '2 项'],
  ['程序', '排查镜头碰撞逻辑，优化 Boss AI 追踪', '3 项'],
  ['动画', '增加突进技能前摇帧与蓄力姿态', '1 项'],
  ['特效', '降低火焰遮挡，校准提示范围', '2 项'],
  ['测试', '重新验证二阶段死亡分布与墙角点位', '5 项'],
] as const;

export const recapText = `赤焰妖王 v0.8.3 版本体验复盘摘要

本轮测试共收集 326 场战斗数据与 128 条玩家反馈。当前 Boss 战主要风险集中在二阶段体验，二阶段死亡占比达到 62%。

核心问题包括：
1. 二阶段突进技能前摇不明显，造成 42% 的二阶段死亡；
2. 火焰特效遮挡攻击判定，影响玩家读招；
3. 墙角场景下镜头异常拉近，导致视野丢失；
4. 地面火焰伤害偏高，压缩玩家容错空间。

建议优先级：
P1：优化突进技能前摇、降低火焰特效遮挡；
P2：调整地面火焰伤害与持续时间；
P2：优化墙角镜头碰撞逻辑；
P3：补充技能释放前音效提示。

建议当前版本暂不进入外部测试，优先完成 P1 问题修复并进行一次小规模回归验证。`;
