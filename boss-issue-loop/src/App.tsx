import { useEffect, useMemo, useState } from 'react';
import {
  collaborationRows,
  deathReasons,
  feedbackClusters,
  feedbackKeywords,
  initialIssues,
  issueTypes,
  recapText,
  roleTodos,
  severities,
  statuses,
} from './data/mockData';
import type { Issue, IssueAction, IssueStatus, ViewKey } from './types';

const navigation: { key: ViewKey | 'recap'; label: string; glyph: string }[] = [
  { key: 'overview', label: 'Boss 体验总览', glyph: '◉' },
  { key: 'board', label: '问题状态看板', glyph: '◇' },
  { key: 'issues', label: '问题列表', glyph: '≡' },
  { key: 'analytics', label: '数据与反馈', glyph: '⌁' },
  { key: 'collaboration', label: '研发协作', glyph: '交' },
  { key: 'risk', label: '版本风险', glyph: '△' },
  { key: 'recap', label: '复盘摘要', glyph: '卷' },
];

const transitions: Record<IssueStatus, Partial<Record<IssueAction, IssueStatus>>> = {
  待确认: { confirm: '已确认' },
  已确认: { start: '修复中' },
  修复中: { submit: '待验证' },
  待验证: { pass: '已关闭', reopen: '修复中' },
  已关闭: { reopen: '修复中' },
};

const actionLabels: Record<IssueAction, string> = {
  confirm: '确认问题',
  start: '开始修复',
  submit: '提交验证',
  pass: '验证通过',
  reopen: '重新打开',
};

const primaryActions: Record<IssueStatus, IssueAction> = {
  待确认: 'confirm',
  已确认: 'start',
  修复中: 'submit',
  待验证: 'pass',
  已关闭: 'reopen',
};

function loadIssues(): Issue[] {
  try {
    const saved = localStorage.getItem('boss-issue-loop.issues');
    if (!saved) return initialIssues;
    const parsed = JSON.parse(saved) as unknown;
    return Array.isArray(parsed) && parsed.length === initialIssues.length ? (parsed as Issue[]) : initialIssues;
  } catch {
    return initialIssues;
  }
}

function Tag({ children, tone = '' }: { children: React.ReactNode; tone?: string }) {
  return <span className={`tag ${tone}`}>{children}</span>;
}

function SectionTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="section-title">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
      </div>
      <p>{description}</p>
    </div>
  );
}

function App() {
  const [view, setView] = useState<ViewKey>('overview');
  const [issues, setIssues] = useState<Issue[]>(loadIssues);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [recapOpen, setRecapOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');

  const selectedIssue = issues.find((item) => item.id === selectedId) ?? null;
  const counts = useMemo(() => ({
    critical: issues.filter((i) => i.severity.startsWith('P0') || i.severity.startsWith('P1')).filter((i) => i.status !== '已关闭').length,
    verifying: issues.filter((i) => i.status === '待验证').length,
    blockers: issues.filter((i) => i.severity.startsWith('P0') && i.status !== '已关闭').length,
    open: issues.filter((i) => i.status !== '已关闭').length,
  }), [issues]);

  useEffect(() => {
    localStorage.setItem('boss-issue-loop.issues', JSON.stringify(issues));
  }, [issues]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const changeStatus = (id: string, action: IssueAction) => {
    const target = issues.find((item) => item.id === id);
    if (!target) return;
    const next = transitions[target.status][action];
    if (!next) {
      setToast('当前状态不支持该操作');
      return;
    }
    setIssues((current) => current.map((item) => item.id === id ? {
      ...item,
      status: next,
      logs: [...item.logs, {
        time: new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date()),
        operator: '演示用户',
        action: `${actionLabels[action]}，状态更新为「${next}」`,
      }],
    } : item));
    setToast(`已${actionLabels[action]} · ${next}`);
  };

  const handleNavigation = (key: ViewKey | 'recap') => {
    if (key === 'recap') setRecapOpen(true);
    else setView(key);
  };

  const exportIssues = () => {
    const header = ['问题ID', '问题标题', '来源', '类型', '严重程度', '影响模块', '状态', '负责人', '版本', '创建时间'];
    const rows = issues.map((item) => [item.id, item.title, item.source, item.type, item.severity, item.module, item.status, item.owner, item.version, item.createdAt]);
    const csv = '\uFEFF' + [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = '赤焰妖王-v0.8.3-问题清单.csv';
    anchor.click();
    URL.revokeObjectURL(url);
    setToast('已生成当前版本问题清单');
  };

  const copyRecap = async () => {
    try {
      await navigator.clipboard.writeText(recapText);
    } catch {
      const area = document.createElement('textarea');
      area.value = recapText;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    setToast('复盘摘要已复制');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><span>焰</span></div>
          <div><strong>Boss Issue Loop</strong><small>研发问题闭环系统</small></div>
        </div>
        <div className="boss-context">
          <span>当前讨伐目标</span>
          <strong>赤焰妖王</strong>
          <small>二阶段体验调优</small>
          <div className="boss-health"><i /></div>
        </div>
        <nav>
          {navigation.map((item) => (
            <button className={view === item.key ? 'active' : ''} key={item.key} onClick={() => handleNavigation(item.key)}>
              <span>{item.glyph}</span>{item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span className="live-dot" /> 内部测试环境
          <small>数据更新于 10:32</small>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="mobile-brand">Boss Issue Loop</div>
          <div className="version-block">
            <span>当前构筑版本</span>
            <strong>v0.8.3 <em>Internal Playtest</em></strong>
          </div>
          <div className="topbar-sigil">◆</div>
          <div className="top-actions">
            <button className="button secondary" onClick={() => setRecapOpen(true)}>生成复盘摘要</button>
            <button className="button primary" onClick={exportIssues}>导出问题清单</button>
          </div>
        </header>

        <div className="content">
          {view === 'overview' && <Overview issues={issues} counts={counts} openIssue={setSelectedId} goTo={setView} />}
          {view === 'board' && <IssueBoard issues={issues} openIssue={setSelectedId} changeStatus={changeStatus} />}
          {view === 'issues' && <IssueTable issues={issues} openIssue={setSelectedId} />}
          {view === 'analytics' && <Analytics />}
          {view === 'collaboration' && <Collaboration />}
          {view === 'risk' && <RiskView issues={issues} counts={counts} openIssue={setSelectedId} />}
        </div>
      </main>

      {selectedIssue && <IssueDrawer issue={selectedIssue} close={() => setSelectedId(null)} changeStatus={changeStatus} />}
      {recapOpen && (
        <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setRecapOpen(false)}>
          <div className="modal recap-modal">
            <button className="icon-button close" aria-label="关闭" onClick={() => setRecapOpen(false)}>×</button>
            <div className="scroll-seal">复</div>
            <span className="eyebrow">AUTOMATED RETROSPECTIVE</span>
            <h2>版本体验复盘摘要</h2>
            <pre>{recapText}</pre>
            <div className="modal-actions">
              <button className="button secondary" onClick={() => setRecapOpen(false)}>关闭</button>
              <button className="button primary" onClick={copyRecap}>{copied ? '已复制' : '复制摘要'}</button>
            </div>
          </div>
        </div>
      )}
      {toast && <div className="toast"><span>◆</span>{toast}</div>}
    </div>
  );
}

function Overview({ issues, counts, openIssue, goTo }: {
  issues: Issue[];
  counts: { critical: number; verifying: number; blockers: number; open: number };
  openIssue: (id: string) => void;
  goTo: (key: ViewKey) => void;
}) {
  const metrics = [
    ['测试场次', '326', '场', '+48 本轮'],
    ['平均通关时长', '7:42', '', '目标 6:30'],
    ['平均死亡次数', '4.8', '次', '↑ 0.7'],
    ['二阶段死亡占比', '62', '%', '高于目标 17%'],
    ['P0 / P1 问题', String(counts.critical), '项', `${counts.blockers} 项阻塞`],
    ['待验证问题', String(counts.verifying), '项', '回归窗口 2 天'],
    ['玩家负反馈', '128', '条', '聚类完成 94%'],
    ['体验风险等级', '高', '', '暂缓外部测试'],
  ];
  return (
    <>
      <SectionTitle eyebrow="BOSS EXPERIENCE OVERVIEW" title="赤焰妖王 · 体验总览" description="将战斗数据、玩家反馈与研发状态汇聚为可执行的体验判断。" />
      <section className="hero-panel">
        <div className="rune-orbit"><div><b>焰</b><span>PHASE II</span></div></div>
        <div className="hero-copy">
          <Tag tone="danger">高风险</Tag>
          <h2>二阶段体验调优</h2>
          <p>当前战斗体验风险主要集中在动作可读性、视觉遮挡与极端场景镜头表现。</p>
          <div className="hero-meta"><span>版本 v0.8.3</span><span>测试轮次 #07</span><span>样本 326 场</span></div>
        </div>
        <div className="completion">
          <span>闭环进度</span><strong>{Math.round((issues.filter((i) => i.status === '已关闭').length / issues.length) * 100)}%</strong>
          <div><i style={{ width: `${(issues.filter((i) => i.status === '已关闭').length / issues.length) * 100}%` }} /></div>
          <small>{issues.filter((i) => i.status === '已关闭').length} / {issues.length} 已关闭</small>
        </div>
      </section>
      <section className="metrics-grid">
        {metrics.map(([label, value, unit, note], index) => (
          <article className={`metric-card ${index === 3 || index === 4 || index === 7 ? 'alert' : ''}`} key={label}>
            <span>{label}</span><div><strong>{value}</strong><b>{unit}</b></div><small>{note}</small>
          </article>
        ))}
      </section>
      <section className="insight-panel">
        <div className="insight-icon">察</div>
        <div>
          <span className="eyebrow">SYSTEM INSIGHT · 自动洞察</span>
          <h3>二阶段死亡占比偏高，三类体验问题形成叠加效应</h3>
          <p>当前版本中，二阶段死亡主要集中在突进技能、镜头遮挡和火焰地面特效。建议优先处理 P1：二阶段突进前摇不明显、火焰特效遮挡攻击判定、镜头在墙角场景下异常拉近。</p>
          <button className="text-button" onClick={() => goTo('analytics')}>查看证据链 →</button>
        </div>
      </section>
      <section className="split-grid">
        <div className="panel">
          <div className="panel-heading"><div><span className="eyebrow">PRIORITY QUEUE</span><h3>当前优先问题</h3></div><button className="text-button" onClick={() => goTo('board')}>进入状态看板</button></div>
          {issues.filter((i) => i.status !== '已关闭').slice(0, 4).map((item) => (
            <button className="priority-row" key={item.id} onClick={() => openIssue(item.id)}>
              <Tag tone={item.severity.startsWith('P0') ? 'danger' : item.severity.startsWith('P1') ? 'warning' : ''}>{item.severity.split(' ')[0]}</Tag>
              <span><strong>{item.title}</strong><small>{item.module} · {item.owner}</small></span>
              <Tag tone="muted">{item.status}</Tag>
            </button>
          ))}
        </div>
        <div className="panel">
          <div className="panel-heading"><div><span className="eyebrow">PHASE FATALITY</span><h3>阶段死亡分布</h3></div><strong className="risk-number">62%</strong></div>
          <div className="phase-visual"><div className="phase-one" style={{ width: '38%' }}>一阶段 38%</div><div className="phase-two" style={{ width: '62%' }}>二阶段 62%</div></div>
          <p className="panel-note">二阶段高出版本目标线 <b>17%</b>，且死亡峰值集中在阶段转换后的 45 秒内。</p>
        </div>
      </section>
    </>
  );
}

function IssueBoard({ issues, openIssue, changeStatus }: { issues: Issue[]; openIssue: (id: string) => void; changeStatus: (id: string, action: IssueAction) => void }) {
  return (
    <>
      <SectionTitle eyebrow="ISSUE STATE BOARD" title="问题状态看板" description="从发现、确认到修复与验证，让每个体验问题都有明确归宿。" />
      <div className="board-summary">
        <span><b>{issues.filter((i) => i.status !== '已关闭').length}</b> 个进行中问题</span>
        <span>流程：待确认 → 已确认 → 修复中 → 待验证 → 已关闭</span>
      </div>
      <section className="issue-board">
        {statuses.map((status) => {
          const column = issues.filter((i) => i.status === status);
          return (
            <div className={`board-column status-${status}`} key={status}>
              <div className="column-title"><span><i />{status}</span><b>{column.length}</b></div>
              <div className="column-items">
                {column.map((item) => {
                  const action = primaryActions[item.status];
                  return (
                    <article className="issue-card" key={item.id}>
                      <button className="card-open" onClick={() => openIssue(item.id)}>
                        <div className="card-top"><Tag tone={item.severity.startsWith('P0') ? 'danger' : item.severity.startsWith('P1') ? 'warning' : ''}>{item.severity}</Tag><small>{item.id}</small></div>
                        <h3>{item.title}</h3>
                        <div className="tag-row"><Tag>{item.type}</Tag><Tag tone="muted">{item.module}</Tag></div>
                        <dl><div><dt>负责人</dt><dd>{item.owner}</dd></div><div><dt>来源</dt><dd>{item.source}</dd></div><div><dt>版本</dt><dd>{item.version}</dd></div></dl>
                      </button>
                      <button className="card-action" onClick={() => changeStatus(item.id, action)}>{actionLabels[action]} →</button>
                    </article>
                  );
                })}
                {!column.length && <div className="column-empty">暂无问题</div>}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}

function IssueTable({ issues, openIssue }: { issues: Issue[]; openIssue: (id: string) => void }) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ status: '', severity: '', type: '', module: '', owner: '' });
  const modules = [...new Set(issues.map((i) => i.module))];
  const owners = [...new Set(issues.map((i) => i.owner))];
  const filtered = useMemo(() => issues.filter((item) =>
    (!query || `${item.title}${item.description}`.toLowerCase().includes(query.toLowerCase())) &&
    (!filters.status || item.status === filters.status) &&
    (!filters.severity || item.severity === filters.severity) &&
    (!filters.type || item.type === filters.type) &&
    (!filters.module || item.module === filters.module) &&
    (!filters.owner || item.owner === filters.owner)
  ), [issues, query, filters]);
  const setFilter = (name: keyof typeof filters, value: string) => setFilters((current) => ({ ...current, [name]: value }));
  const clear = () => { setQuery(''); setFilters({ status: '', severity: '', type: '', module: '', owner: '' }); };
  return (
    <>
      <SectionTitle eyebrow="ISSUE REGISTER" title="问题清单" description="统一检索测试反馈、玩家声音、日志异常与数据证据。" />
      <section className="filter-panel">
        <label className="search-box"><span>⌕</span><input aria-label="搜索问题" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索问题标题或描述..." /></label>
        <div className="filters">
          <Filter label="状态" value={filters.status} items={statuses} onChange={(v) => setFilter('status', v)} />
          <Filter label="严重程度" value={filters.severity} items={severities} onChange={(v) => setFilter('severity', v)} />
          <Filter label="问题类型" value={filters.type} items={issueTypes} onChange={(v) => setFilter('type', v)} />
          <Filter label="影响模块" value={filters.module} items={modules} onChange={(v) => setFilter('module', v)} />
          <Filter label="负责人" value={filters.owner} items={owners} onChange={(v) => setFilter('owner', v)} />
        </div>
        <div className="filter-result">找到 <b>{filtered.length}</b> 个问题<button onClick={clear}>清除筛选</button></div>
      </section>
      <section className="table-panel">
        {filtered.length ? (
          <div className="table-scroll"><table>
            <thead><tr><th>问题 ID</th><th>问题标题</th><th>来源 / 类型</th><th>严重程度</th><th>影响模块</th><th>状态</th><th>负责人</th><th>版本</th><th>验收标准</th><th>创建时间</th></tr></thead>
            <tbody>{filtered.map((item) => <tr key={item.id} onClick={() => openIssue(item.id)}>
              <td><code>{item.id}</code></td><td><strong>{item.title}</strong></td><td><span>{item.source}</span><small>{item.type}</small></td>
              <td><Tag tone={item.severity.startsWith('P0') ? 'danger' : item.severity.startsWith('P1') ? 'warning' : ''}>{item.severity}</Tag></td>
              <td>{item.module}</td><td><Tag tone="muted">{item.status}</Tag></td><td>{item.owner}</td><td>{item.version}</td>
              <td className="criteria-cell">{item.acceptanceCriteria[0]}</td><td>{item.createdAt}</td>
            </tr>)}</tbody>
          </table></div>
        ) : <div className="empty-state"><b>未找到匹配问题</b><p>试试减少筛选条件，或换一个关键词。</p><button className="button secondary" onClick={clear}>清除筛选</button></div>}
      </section>
    </>
  );
}

function Filter({ label, value, items, onChange }: { label: string; value: string; items: readonly string[]; onChange: (value: string) => void }) {
  return <label><span>{label}</span><select value={value} onChange={(e) => onChange(e.target.value)}><option value="">全部</option>{items.map((item) => <option key={item}>{item}</option>)}</select></label>;
}

function Analytics() {
  return (
    <>
      <SectionTitle eyebrow="PLAYTEST INTELLIGENCE" title="测试数据与玩家反馈" description="让埋点、战斗录像和玩家原话共同指向可行动的研发问题。" />
      <div className="analytics-grid">
        <section className="panel chart-card">
          <div className="panel-heading"><div><span className="eyebrow">CAUSE OF DEATH</span><h3>死亡原因分布</h3></div><Tag tone="danger">二阶段样本</Tag></div>
          <div className="bar-chart">{deathReasons.map(([name, value]) => <div className="bar-row" key={name}><span>{name}</span><div><i style={{ width: `${value}%` }} /></div><b>{value}%</b></div>)}</div>
        </section>
        <section className="panel phase-card">
          <div className="panel-heading"><div><span className="eyebrow">BATTLE PHASE</span><h3>阶段死亡分布</h3></div></div>
          <div className="phase-rings"><div className="donut"><div><strong>62%</strong><span>二阶段</span></div></div><ul><li><i className="first" />一阶段 <b>38%</b></li><li><i className="second" />二阶段 <b>62%</b></li></ul></div>
          <p className="panel-note">二阶段开场 45 秒是死亡密度最高区间。</p>
        </section>
        <section className="panel keyword-card">
          <div className="panel-heading"><div><span className="eyebrow">VOICE TAGS</span><h3>玩家反馈关键词</h3></div><span>128 条反馈</span></div>
          <div className="keyword-cloud">{feedbackKeywords.map((word, index) => <span className={`word-${index % 4}`} key={word}>{word}<small>{34 - index * 3}</small></span>)}</div>
        </section>
      </div>
      <section className="panel cluster-panel">
        <div className="panel-heading"><div><span className="eyebrow">AI FEEDBACK CLUSTERS</span><h3>反馈聚类结果</h3></div><Tag>自动聚类置信度 94%</Tag></div>
        <div className="cluster-grid">{feedbackClusters.map((cluster, index) => <article key={cluster.name}><div><span>0{index + 1}</span><b>{cluster.count}</b></div><h4>{cluster.name}</h4><p>“{cluster.sample}”</p><small>查看关联问题 →</small></article>)}</div>
      </section>
    </>
  );
}

function Collaboration() {
  const roles = ['问题', '策划', '程序', '动画', '美术 / 特效', '音频', '测试'];
  return (
    <>
      <SectionTitle eyebrow="CROSS-FUNCTION MATRIX" title="研发协作矩阵" description="把体验问题拆到专业角色，让主责、协作与验收边界清晰可见。" />
      <section className="panel matrix-panel">
        <div className="matrix-legend"><span><i className="lead" />主责</span><span><i className="help" />协作</span><span><i className="verify" />验收</span></div>
        <div className="table-scroll"><table className="matrix-table"><thead><tr>{roles.map((r) => <th key={r}>{r}</th>)}</tr></thead><tbody>{collaborationRows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={`${row[0]}-${index}`}>{index ? <span className={`matrix-pill ${cell === '主责' ? 'lead' : cell === '协作' ? 'help' : cell === '验收' ? 'verify' : ''}`}>{cell}</span> : <strong>{cell}</strong>}</td>)}</tr>)}</tbody></table></div>
      </section>
      <div className="role-grid">{roleTodos.map(([role, todo, count], index) => <article className="role-card" key={role}><div className="role-icon">{['策', '程', '动', '效', '验'][index]}</div><span>{count}</span><h3>{role}待办</h3><p>{todo}</p><button>查看分配 →</button></article>)}</div>
      <section className="collab-flow"><span>问题发现</span><i>→</i><span>跨职能定位</span><i>→</i><span>明确主责</span><i>→</i><span>联合修复</span><i>→</i><span>QA 验收</span></section>
    </>
  );
}

function RiskView({ issues, counts, openIssue }: { issues: Issue[]; counts: { critical: number; verifying: number; blockers: number; open: number }; openIssue: (id: string) => void }) {
  const cards = [
    { title: '二阶段体验风险高', level: '高', scope: 'Boss 战整体体验', issueIds: ['BIL-083-001', 'BIL-083-002', 'BIL-083-003'], action: '优先处理 P1 体验问题，再进行小规模回归测试。' },
    { title: `P0 / P1 问题仍有 ${counts.critical} 项`, level: '高', scope: '版本准入', issueIds: issues.filter((i) => (i.severity.startsWith('P0') || i.severity.startsWith('P1')) && i.status !== '已关闭').slice(0, 3).map((i) => i.id), action: '阻塞项清零，关键严重问题完成负责人承诺。' },
    { title: `待验证问题堆积 ${counts.verifying} 项`, level: counts.verifying > 3 ? '高' : '中', scope: '回归测试窗口', issueIds: issues.filter((i) => i.status === '待验证').map((i) => i.id), action: '锁定两天定向回归窗口，按战斗链路合并验证。' },
    { title: '玩家负反馈高度集中', level: '中', scope: '动作可读性 / 视觉', issueIds: ['BIL-083-001', 'BIL-083-002'], action: '在修复后进行 20 人首次体验盲测。' },
  ];
  return (
    <>
      <SectionTitle eyebrow="VERSION RISK GATE" title="版本风险看板" description="从问题严重度、验证积压和玩家体验判断当前构筑是否具备测试准入条件。" />
      <section className="risk-banner">
        <div className="risk-seal">止</div><div><span>RELEASE GATE · 暂缓</span><h2>当前版本不建议进入外部测试</h2><p>关键体验问题尚未形成闭环，建议完成 P1 修复与小规模回归后重新评估。</p></div>
        <div className="risk-score"><strong>78</strong><span>风险指数 / 100</span></div>
      </section>
      <div className="risk-stats"><div><span>未关闭问题</span><b>{counts.open}</b></div><div><span>P0 阻塞</span><b>{counts.blockers}</b></div><div><span>P0 / P1</span><b>{counts.critical}</b></div><div><span>待验证</span><b>{counts.verifying}</b></div></div>
      <div className="risk-grid">{cards.map((card, index) => <article className="risk-card" key={card.title}>
        <div className="risk-card-top"><span>RISK 0{index + 1}</span><Tag tone={card.level === '高' ? 'danger' : 'warning'}>{card.level}风险</Tag></div>
        <h3>{card.title}</h3><dl><div><dt>影响范围</dt><dd>{card.scope}</dd></div><div><dt>相关问题</dt><dd>{card.issueIds.length} 项</dd></div></dl>
        <div className="related-issues">{card.issueIds.map((id) => { const item = issues.find((i) => i.id === id); return item ? <button key={id} onClick={() => openIssue(id)}>{item.title}</button> : null; })}</div>
        <div className="risk-action"><span>建议动作</span><p>{card.action}</p></div>
      </article>)}</div>
    </>
  );
}

function IssueDrawer({ issue, close, changeStatus }: { issue: Issue; close: () => void; changeStatus: (id: string, action: IssueAction) => void }) {
  const action = primaryActions[issue.status];
  return (
    <div className="drawer-layer" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <aside className="drawer">
        <div className="drawer-head">
          <div><span className="eyebrow">{issue.id} · {issue.version}</span><h2>{issue.title}</h2><div className="tag-row"><Tag tone={issue.severity.startsWith('P0') ? 'danger' : issue.severity.startsWith('P1') ? 'warning' : ''}>{issue.severity}</Tag><Tag tone="muted">{issue.status}</Tag><Tag>{issue.type}</Tag></div></div>
          <button className="icon-button" onClick={close}>×</button>
        </div>
        <div className="drawer-body">
          <div className="detail-meta"><div><span>问题来源</span><b>{issue.source}</b></div><div><span>影响模块</span><b>{issue.module}</b></div><div><span>负责人</span><b>{issue.owner}</b></div><div><span>创建时间</span><b>{issue.createdAt}</b></div></div>
          <DetailSection title="问题描述"><p>{issue.description}</p></DetailSection>
          <DetailSection title="复现步骤"><ol>{issue.reproduceSteps.map((item) => <li key={item}>{item}</li>)}</ol></DetailSection>
          <DetailSection title="数据证据"><ul className="evidence-list">{issue.evidence.map((item) => <li key={item}><span>↗</span>{item}</li>)}</ul></DetailSection>
          <DetailSection title="玩家反馈摘要"><div className="quotes">{issue.playerFeedback.map((item) => <blockquote key={item}>{item}</blockquote>)}</div></DetailSection>
          <DetailSection title="关联资源"><div className="resources">{issue.resources?.map((item) => <button key={item}>◇ {item}</button>)}</div></DetailSection>
          <DetailSection title="建议处理方案"><ul>{issue.suggestion.map((item) => <li key={item}>{item}</li>)}</ul></DetailSection>
          <DetailSection title="验收标准"><ul className="criteria-list">{issue.acceptanceCriteria.map((item) => <li key={item}><span>✓</span>{item}</li>)}</ul></DetailSection>
          <DetailSection title="操作日志"><div className="timeline">{[...issue.logs].reverse().map((log, index) => <div key={`${log.time}-${index}`}><i /><span><b>{log.action}</b><small>{log.time} · {log.operator}</small></span></div>)}</div></DetailSection>
        </div>
        <div className="drawer-actions">
          <button className="button secondary" onClick={close}>关闭详情</button>
          {issue.status === '待验证' && <button className="button ghost-danger" onClick={() => changeStatus(issue.id, 'reopen')}>退回修复</button>}
          <button className="button primary" onClick={() => changeStatus(issue.id, action)}>{actionLabels[action]}</button>
        </div>
      </aside>
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="detail-section"><h3><span>◆</span>{title}</h3>{children}</section>;
}

export default App;
