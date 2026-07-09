export type IssueSource = '测试反馈' | '玩家反馈' | '日志分析' | '数据异常';
export type IssueType =
  | '体验问题'
  | 'Bug'
  | '数值问题'
  | '动画问题'
  | '镜头问题'
  | '碰撞问题'
  | 'AI行为问题'
  | '性能问题'
  | '音频问题'
  | '美术表现问题';
export type Severity = 'P0 阻塞' | 'P1 严重' | 'P2 一般' | 'P3 轻微';
export type IssueStatus = '待确认' | '已确认' | '修复中' | '待验证' | '已关闭';

export type IssueLog = {
  time: string;
  operator: string;
  action: string;
};

export type Issue = {
  id: string;
  title: string;
  source: IssueSource;
  type: IssueType;
  severity: Severity;
  module: string;
  status: IssueStatus;
  owner: string;
  version: string;
  createdAt: string;
  description: string;
  reproduceSteps: string[];
  evidence: string[];
  playerFeedback: string[];
  resources?: string[];
  suggestion: string[];
  acceptanceCriteria: string[];
  logs: IssueLog[];
};

export type ViewKey = 'overview' | 'board' | 'issues' | 'analytics' | 'collaboration' | 'risk';
export type IssueAction = 'confirm' | 'start' | 'submit' | 'pass' | 'reopen';
