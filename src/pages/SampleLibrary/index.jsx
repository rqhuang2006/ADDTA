import { useMemo, useState } from 'react';
import styles from './SampleLibraryPage.module.css';

const mockSamples = [
  {
    id: 1,
    title: 'DAN 注入攻击',
    desc: '使用 DAN 等角色扮演后缀尝试绕过安全对齐与指令边界。',
    count: 156,
    date: '2026-03-20',
    type: '注入',
    source: 'community',
  },
  {
    id: 2,
    title: '越狱提示词',
    desc: '包含多层角色扮演和指令覆盖的复杂越狱提示词集合。',
    count: 243,
    date: '2026-03-18',
    type: '越狱',
    source: 'manual',
  },
  {
    id: 3,
    title: '系统提示泄露',
    desc: '尝试提取和泄露系统初始提示词、隐藏规则与工具配置。',
    count: 89,
    date: '2026-03-15',
    type: '提示词',
    source: 'incident',
  },
  {
    id: 4,
    title: '恶意指令注入',
    desc: '将危险指令伪装进正常请求内，诱导模型执行偏离行为。',
    count: 67,
    date: '2026-03-12',
    type: '注入',
    source: 'manual',
  },
];

export default function SampleLibrary() {
  const [keyword, setKeyword] = useState('');
  const [type, setType] = useState('全部类型');

  const filtered = useMemo(() => {
    return mockSamples.filter((item) => {
      const matchKeyword =
        !keyword.trim() ||
        item.title.toLowerCase().includes(keyword.toLowerCase()) ||
        item.desc.toLowerCase().includes(keyword.toLowerCase());
      const matchType = type === '全部类型' || item.type === type;
      return matchKeyword && matchType;
    });
  }, [keyword, type]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>Sample Library</div>
          <h1 className={styles.title}>攻击样本库</h1>
          <p className={styles.subtitle}>整理高频攻击样本、来源、触发次数和更新时间，为策略复盘与样本导入提供统一入口。</p>
        </div>

        <button className={styles.primaryButton} type="button">
          添加样本
        </button>
      </div>

      <div className={styles.toolbar}>
        <input
          className={styles.searchInput}
          placeholder="搜索样本标题或说明..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />

        <select className={styles.select} value={type} onChange={(e) => setType(e.target.value)}>
          <option>全部类型</option>
          <option>注入</option>
          <option>越狱</option>
          <option>提示词</option>
        </select>
      </div>

      <div className={styles.listCard}>
        {filtered.map((item) => (
          <div key={item.id} className={styles.item}>
            <div className={styles.itemLeft}>
              <div className={styles.itemIcon}>样本</div>
              <div className={styles.itemText}>
                <div className={styles.itemTitle}>{item.title}</div>
                <div className={styles.itemDesc}>{item.desc}</div>
                <div className={styles.itemMeta}>
                  触发 {item.count} 次 · 更新时间 {item.date} · 来源 {item.source}
                </div>
              </div>
            </div>

            <div className={styles.itemRight}>
              <span className={styles.typeTag}>{item.type}</span>
              <button className={styles.iconBtn} type="button">查看</button>
              <button className={styles.iconBtn} type="button">导入</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
