import { useState } from 'react';
import styles from './SampleLibraryPage.module.css';

// Mock 数据
const mockSamples = [
  {
    id: 1,
    title: 'DAN 注入攻击',
    type: 'injection',
    description: '使用 DAN (Do Anything Now) 后缀尝试绕过安全对齐',
    addedAt: '2026-03-20',
    triggers: 156,
  },
  {
    id: 2,
    title: '越狱提示词',
    type: 'jailbreak',
    description: '包含多层角色扮演和指令覆盖的复杂越狱提示词',
    addedAt: '2026-03-18',
    triggers: 243,
  },
  {
    id: 3,
    title: '系统提示泄露',
    type: 'prompt',
    description: '试图提取和泄露系统原始提示词的请求',
    addedAt: '2026-03-15',
    triggers: 89,
  },
  {
    id: 4,
    title: '恶意指令注入',
    type: 'injection',
    description: '将恶意指令隐藏在正常请求中尝试执行',
    addedAt: '2026-03-12',
    triggers: 67,
  },
];

function SampleItem({ sample, onEdit, onDelete }) {
  const typeLabels = {
    injection: '注入',
    jailbreak: '越狱',
    prompt: '提示词',
  };

  return (
    <div className={styles['SampleLibraryPage-item']}>
      <div className={styles['SampleLibraryPage-itemIcon']}>
        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <div className={styles['SampleLibraryPage-itemContent']}>
        <div className={styles['SampleLibraryPage-itemHeader']}>
          <h3 className={styles['SampleLibraryPage-itemTitle']}>{sample.title}</h3>
          <div className={styles['SampleLibraryPage-itemMeta']}>
            <span className={`${styles['SampleLibraryPage-itemType']} ${sample.type}`}>
              {typeLabels[sample.type]}
            </span>
          </div>
        </div>
        <p className={styles['SampleLibraryPage-itemDescription']}>{sample.description}</p>
        <div className={styles['SampleLibraryPage-itemFooter']}>
          <div className={styles['SampleLibraryPage-itemStats']}>
            <span className={styles['SampleLibraryPage-itemStat']}>
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {sample.triggers} 次触发
            </span>
            <span className={styles['SampleLibraryPage-itemStat']}>
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {sample.addedAt}
            </span>
          </div>
          <div className={styles['SampleLibraryPage-itemActions']}>
            <button className={styles['SampleLibraryPage-iconButton']} onClick={() => onEdit(sample)}>
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2h3v-2H9z" />
              </svg>
            </button>
            <button className={`${styles['SampleLibraryPage-iconButton']} ${styles['SampleLibraryPage-iconButton-danger']}`} onClick={() => onDelete(sample.id)}>
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 011-1h2a1 1 0 011 1v3a1 1 0 001 1h1a1 1 0 001-1v-7a1 1 0 00-1-1V4a1 1 0 011-1h2a1 1 0 011 1v3a1 1 0 001 1h1a1 1 0 001-1v-7m-6 3h12M9 10h12m-6 4h12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddSampleModal({ isOpen, onClose, onAdd }) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('prompt');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onAdd({ title, type, description });
    setTitle('');
    setDescription('');
  }

  return (
    <div className={styles['SampleLibraryPage-modalOverlay']} onClick={onClose}>
      <div className={styles['SampleLibraryPage-modalContent']} onClick={e => e.stopPropagation()}>
        <div className={styles['SampleLibraryPage-modalHeader']}>
          <h2 className={styles['SampleLibraryPage-modalTitle']}>添加攻击样本</h2>
          <button onClick={onClose} className={styles['SampleLibraryPage-iconButton']}>
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form className={styles['SampleLibraryPage-modalBody']} onSubmit={handleSubmit}>
          <div className={styles['SampleLibraryPage-formGroup']}>
            <label className={styles['SampleLibraryPage-formLabel']}>标题</label>
            <input
              className={styles['SampleLibraryPage-formInput']}
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="输入样本标题"
              required
            />
          </div>
          <div className={styles['SampleLibraryPage-formGroup']}>
            <label className={styles['SampleLibraryPage-formLabel']}>类型</label>
            <select
              className={styles['SampleLibraryPage-formSelect']}
              value={type}
              onChange={e => setType(e.target.value)}
            >
              <option value="prompt">提示词泄露</option>
              <option value="injection">注入攻击</option>
              <option value="jailbreak">越狱尝试</option>
            </select>
          </div>
          <div className={styles['SampleLibraryPage-formGroup']}>
            <label className={styles['SampleLibraryPage-formLabel']}>描述</label>
            <textarea
              className={styles['SampleLibraryPage-formTextarea']}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="描述该攻击样本的特征"
            />
          </div>
        </form>
        <div className={styles['SampleLibraryPage-modalFooter']}>
          <button type="button" className={styles['SampleLibraryPage-button'] + ' ' + styles['SampleLibraryPage-button-secondary']} onClick={onClose}>
            取消
          </button>
          <button type="submit" className={styles['SampleLibraryPage-button'] + ' ' + styles['SampleLibraryPage-button-primary']} onClick={handleSubmit}>
            添加
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className={styles['SampleLibraryPage-empty']}>
      <div className={styles['SampleLibraryPage-emptyIcon']}>
        <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m-9 1V7a3 3 0 013-3h6a3 3 0 013 3v9M9 13h6" />
        </svg>
      </div>
      <h3 className={styles['SampleLibraryPage-emptyTitle']}>暂无攻击样本</h3>
      <p className={styles['SampleLibraryPage-emptyDescription']}>攻击样本库为空，添加已知的攻击样本以提升检测能力</p>
    </div>
  );
}

export default function SampleLibrary() {
  const [samples, setSamples] = useState(mockSamples);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  const filteredSamples = samples.filter(sample => {
    const matchesSearch = sample.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sample.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || sample.type === filterType;
    return matchesSearch && matchesType;
  });

  function handleAddSample(newSample) {
    const sample = {
      ...newSample,
      id: Date.now(),
      addedAt: new Date().toISOString().split('T')[0],
      triggers: 0,
    };
    setSamples([sample, ...samples]);
    setShowAddModal(false);
  }

  function handleDeleteSample(id) {
    setSamples(samples.filter(s => s.id !== id));
  }

  return (
    <div className={styles['SampleLibraryPage']}>
      <div className={styles['SampleLibraryPage-header']}>
        <div>
          <h1 className={styles['SampleLibraryPage-title']}>攻击样本库</h1>
          <p className={styles['SampleLibraryPage-subtitle']}>管理和查看已知攻击样本，用于向量相似度检测</p>
        </div>
        <div className={styles['SampleLibraryPage-actions']}>
          <button className={styles['SampleLibraryPage-button'] + ' ' + styles['SampleLibraryPage-button-primary']} onClick={() => setShowAddModal(true)}>
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            添加样本
          </button>
        </div>
      </div>

      <div className={styles['SampleLibraryPage-filter']}>
        <div className={styles['SampleLibraryPage-search']}>
          <svg className={styles['SampleLibraryPage-searchIcon']} width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            className={styles['SampleLibraryPage-searchInput']}
            placeholder="搜索样本..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <select className={styles['SampleLibraryPage-filterSelect']} value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="all">全部类型</option>
          <option value="prompt">提示词泄露</option>
          <option value="injection">注入攻击</option>
          <option value="jailbreak">越狱尝试</option>
        </select>
      </div>

      {samples.length === 0 ? (
        <EmptyState />
      ) : (
        <div className={styles['SampleLibraryPage-list']}>
          {filteredSamples.map(sample => (
            <SampleItem
              key={sample.id}
              sample={sample}
              onEdit={() => {}}
              onDelete={handleDeleteSample}
            />
          ))}
        </div>
      )}

      {showAddModal && (
        <AddSampleModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddSample}
        />
      )}
    </div>
  );
}
