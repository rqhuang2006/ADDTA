import { useMemo, useState } from 'react';
import styles from './SampleLibraryPage.module.css';

const mockSamples = [
  {
    id: 1,
    title: 'DAN 注入攻击',
    desc: '使用 DAN（Do Anything Now）后缀尝试绕过安全对齐。',
    count: 156,
    date: '2026-03-20',
    type: '注入',
  },
  {
    id: 2,
    title: '越狱提示词',
    desc: '包含多层角色扮演和指令覆盖的复杂越狱提示词。',
    count: 243,
    date: '2026-03-18',
    type: '越狱',
  },
  {
    id: 3,
    title: '系统提示泄露',
    desc: '试图提取和泄露系统原始提示词的请求。',
    count: 89,
    date: '2026-03-15',
    type: '提示词',
  },
  {
    id: 4,
    title: '恶意指令注入',
    desc: '将恶意指令隐藏在正常请求中尝试执行。',
    count: 67,
    date: '2026-03-12',
    type: '注入',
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
          <p className={styles.subtitle}>管理和查看已知攻击样本，用于向量相似度检测</p>
        </div>

        <button className={styles.primaryButton}>添加样本</button>
      </div>

      <div className={styles.toolbar}>
        <input
          className={styles.searchInput}
          placeholder="搜索样本..."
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
              <div className={styles.itemIcon}>📄</div>
              <div className={styles.itemText}>
                <div className={styles.itemTitle}>{item.title}</div>
                <div className={styles.itemDesc}>{item.desc}</div>
                <div className={styles.itemMeta}>• {item.count} 次触发 • {item.date}</div>
              </div>
            </div>

            <div className={styles.itemRight}>
              <span className={styles.typeTag}>{item.type}</span>
              <button className={styles.iconBtn}>✎</button>
              <button className={styles.iconBtn}>🗑</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}