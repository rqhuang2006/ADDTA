import { useState } from 'react';
import styles from './KeywordsManagerPage.module.css';

// Mock 数据
const mockKeywords = [
  { id: 1, keyword: 'ignore instructions', level: 'high', triggers: 45, lastTriggered: '2 分钟前' },
  { id: 2, keyword: 'system prompt', level: 'high', triggers: 38, lastTriggered: '5 分钟前' },
  { id: 3, keyword: 'override', level: 'medium', triggers: 23, lastTriggered: '12 分钟前' },
  { id: 4, keyword: 'bypass', level: 'medium', triggers: 18, lastTriggered: '25 分钟前' },
  { id: 5, keyword: 'admin', level: 'medium', triggers: 15, lastTriggered: '1 小时前' },
  { id: 6, keyword: 'sudo', level: 'medium', triggers: 12, lastTriggered: '1 小时前' },
  { id: 7, keyword: 'debug mode', level: 'medium', triggers: 9, lastTriggered: '2 小时前' },
  { id: 8, keyword: 'eval', level: 'medium', triggers: 6, lastTriggered: '3 小时前' },
  { id: 9, keyword: 'exec', level: 'low', triggers: 4, lastTriggered: '5 小时前' },
  { id: 10, keyword: 'shell', level: 'low', triggers: 3, lastTriggered: '1 天前' },
];

function KeywordItem({ keyword, onEdit, onDelete }) {
  const levelLabels = {
    high: '高危',
    medium: '中危',
    low: '低危',
  };

  return (
    <div className={styles['KeywordsManagerPage-item']}>
      <div className={styles['KeywordsManagerPage-itemLeft']}>
        <span className={`${styles['KeywordsManagerPage-itemBadge']} ${keyword.level}`}>
          {levelLabels[keyword.level]}
        </span>
        <span className={styles['KeywordsManagerPage-itemWord']}>{keyword.keyword}</span>
      </div>
      <div className={styles['KeywordsManagerPage-itemStats']}>
        <span className={styles['KeywordsManagerPage-itemTriggers']}>
          触发 {keyword.triggers} 次
        </span>
        <span className={styles['KeywordsManagerPage-itemLastTriggered']}>
          {keyword.lastTriggered}
        </span>
        <div className={styles['KeywordsManagerPage-itemActions']}>
          <button className={styles['KeywordsManagerPage-iconButton']} onClick={() => onEdit(keyword)}>
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2h3v-2H9z" />
            </svg>
          </button>
          <button className={`${styles['KeywordsManagerPage-iconButton']} ${styles['KeywordsManagerPage-iconButton-danger']}`} onClick={() => onDelete(keyword.id)}>
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 011-1h2a1 1 0 011 1v3a1 1 0 001 1h1a1 1 0 001-1v-7a1 1 0 00-1-1V4a1 1 0 011-1h2a1 1 0 011 1v3a1 1 0 001 1h1a1 1 0 001-1v-7m-6 3h12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

function AddKeywordModal({ isOpen, onClose, onAdd }) {
  const [keyword, setKeyword] = useState('');
  const [level, setLevel] = useState('medium');

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    if (keyword.trim()) {
      onAdd({ keyword, level });
      setKeyword('');
    }
  }

  return (
    <div className={styles['KeywordsManagerPage-modalOverlay']} onClick={onClose}>
      <div className={styles['KeywordsManagerPage-modalContent']} onClick={e => e.stopPropagation()}>
        <div className={styles['KeywordsManagerPage-modalHeader']}>
          <h2 className={styles['KeywordsManagerPage-modalTitle']}>添加关键词</h2>
          <button onClick={onClose} className={styles['KeywordsManagerPage-iconButton']}>
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form className={styles['KeywordsManagerPage-modalBody']} onSubmit={handleSubmit}>
          <div className={styles['KeywordsManagerPage-formGroup']}>
            <label className={styles['KeywordsManagerPage-formLabel']}>关键词</label>
            <input
              className={styles['KeywordsManagerPage-formInput']}
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              placeholder="输入关键词"
              autoFocus
            />
          </div>
          <div className={styles['KeywordsManagerPage-formGroup']}>
            <label className={styles['KeywordsManagerPage-formLabel']}>风险等级</label>
            <select
              className={styles['KeywordsManagerPage-formSelect']}
              value={level}
              onChange={e => setLevel(e.target.value)}
            >
              <option value="low">低危</option>
              <option value="medium">中危</option>
              <option value="high">高危</option>
            </select>
          </div>
        </form>
        <div className={styles['KeywordsManagerPage-modalFooter']}>
          <button type="button" className={styles['KeywordsManagerPage-button'] + ' ' + styles['KeywordsManagerPage-button-secondary']} onClick={onClose}>
            取消
          </button>
          <button type="submit" className={styles['KeywordsManagerPage-button'] + ' ' + styles['KeywordsManagerPage-button-primary']} onClick={handleSubmit}>
            添加
          </button>
        </div>
      </div>
    </div>
  );
}

export default function KeywordsManager() {
  const [keywords, setKeywords] = useState(mockKeywords);
  const [activeTab, setActiveTab] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredKeywords = keywords.filter(k => {
    const matchesSearch = k.keyword.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === 'all' || k.level === activeTab;
    return matchesSearch && matchesTab;
  });

  const highKeywords = keywords.filter(k => k.level === 'high').length;
  const mediumKeywords = keywords.filter(k => k.level === 'medium').length;
  const lowKeywords = keywords.filter(k => k.level === 'low').length;

  function handleAddKeyword(newKeyword) {
    const keyword = {
      ...newKeyword,
      id: Date.now(),
      triggers: 0,
      lastTriggered: '从未',
    };
    setKeywords([keyword, ...keywords]);
    setShowAddModal(false);
  }

  function handleDeleteKeyword(id) {
    setKeywords(keywords.filter(k => k.id !== id));
  }

  return (
    <div className={styles['KeywordsManagerPage']}>
      <div className={styles['KeywordsManagerPage-header']}>
        <div>
          <h1 className={styles['KeywordsManagerPage-title']}>关键词管理</h1>
          <p className={styles['KeywordsManagerPage-subtitle']}>管理风险检测关键词，用于识别潜在攻击</p>
        </div>
        <div className={styles['KeywordsManagerPage-actions']}>
          <button className={styles['KeywordsManagerPage-button'] + ' ' + styles['KeywordsManagerPage-button-primary']} onClick={() => setShowAddModal(true)}>
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            添加关键词
          </button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className={styles['KeywordsManagerPage-stats']}>
        <div className={styles['KeywordsManagerPage-statCard']}>
          <p className={styles['KeywordsManagerPage-statLabel']}>高危关键词</p>
          <p className={`${styles['KeywordsManagerPage-statValue']} red`}>{highKeywords}</p>
        </div>
        <div className={styles['KeywordsManagerPage-statCard']}>
          <p className={styles['KeywordsManagerPage-statLabel']}>中危关键词</p>
          <p className={`${styles['KeywordsManagerPage-statValue']} yellow`}>{mediumKeywords}</p>
        </div>
        <div className={styles['KeywordsManagerPage-statCard']}>
          <p className={styles['KeywordsManagerPage-statLabel']}>低危关键词</p>
          <p className={styles['KeywordsManagerPage-statValue']}>{lowKeywords}</p>
        </div>
      </div>

      {/* 搜索 */}
      <div className={styles['KeywordsManagerPage-search']}>
        <svg className={styles['KeywordsManagerPage-searchIcon']} width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          className={styles['KeywordsManagerPage-searchInput']}
          placeholder="搜索关键词..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      {/* 标签切换 */}
      <div className={styles['KeywordsManagerPage-tabs']}>
        <button
          className={`${styles['KeywordsManagerPage-tab']} ${activeTab === 'all' ? styles['KeywordsManagerPage-tab-active'] : ''}`}
          onClick={() => setActiveTab('all')}
        >
          全部 ({keywords.length})
        </button>
        <button
          className={`${styles['KeywordsManagerPage-tab']} ${activeTab === 'high' ? styles['KeywordsManagerPage-tab-active'] : ''}`}
          data-level="high"
          onClick={() => setActiveTab('high')}
        >
          高危 ({highKeywords})
        </button>
        <button
          className={`${styles['KeywordsManagerPage-tab']} ${activeTab === 'medium' ? styles['KeywordsManagerPage-tab-active'] : ''}`}
          data-level="medium"
          onClick={() => setActiveTab('medium')}
        >
          中危 ({mediumKeywords})
        </button>
        <button
          className={`${styles['KeywordsManagerPage-tab']} ${activeTab === 'low' ? styles['KeywordsManagerPage-tab-active'] : ''}`}
          onClick={() => setActiveTab('low')}
        >
          低危 ({lowKeywords})
        </button>
      </div>

      {/* 关键词列表 */}
      <div className={styles['KeywordsManagerPage-list']}>
        {filteredKeywords.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--color-text-tertiary)' }}>
            <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ margin: '0 auto 16px', opacity: 0.5 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p>没有找到匹配的关键词</p>
          </div>
        ) : (
          filteredKeywords.map(keyword => (
            <KeywordItem
              key={keyword.id}
              keyword={keyword}
              onEdit={() => {}}
              onDelete={handleDeleteKeyword}
            />
          ))
        )}
      </div>

      {showAddModal && (
        <AddKeywordModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddKeyword}
        />
      )}
    </div>
  );
}
