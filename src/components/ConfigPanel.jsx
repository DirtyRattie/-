import { useState } from 'react'
import { COLOR_PRESETS } from '../utils/storage'

/**
 * 可视化配置面板
 * - 浏览/启用禁用 类别和条目
 * - 新增类别（选择归属：古代/现代）
 * - 新增条目
 * - 调整抽取数量
 */
export default function ConfigPanel({
  ancient,
  modern,
  ancientCount,
  modernCount,
  onUpdate,
  onReset,
}) {
  const [expandedCat, setExpandedCat] = useState(null)
  const [addingTo, setAddingTo] = useState(null) // { pool: 'ancient'|'modern', cat: string }
  const [newItemText, setNewItemText] = useState('')
  const [showNewCat, setShowNewCat] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [newCatPool, setNewCatPool] = useState('ancient')
  const [newCatColorIdx, setNewCatColorIdx] = useState(0)

  const toggleCategory = (pool, cat) => {
    const data = pool === 'ancient' ? { ...ancient } : { ...modern }
    data[cat] = { ...data[cat], enabled: !data[cat].enabled }
    onUpdate(pool === 'ancient' ? { ancient: data } : { modern: data })
  }

  const toggleItem = (pool, cat, idx) => {
    const data = pool === 'ancient' ? { ...ancient } : { ...modern }
    const items = [...data[cat].items]
    items[idx] = { ...items[idx], enabled: !items[idx].enabled }
    data[cat] = { ...data[cat], items }
    onUpdate(pool === 'ancient' ? { ancient: data } : { modern: data })
  }

  const addItem = () => {
    if (!addingTo || !newItemText.trim()) return
    const { pool, cat } = addingTo
    const data = pool === 'ancient' ? { ...ancient } : { ...modern }
    const items = [...data[cat].items, { text: newItemText.trim(), enabled: true }]
    data[cat] = { ...data[cat], items }
    onUpdate(pool === 'ancient' ? { ancient: data } : { modern: data })
    setNewItemText('')
  }

  const removeItem = (pool, cat, idx) => {
    const data = pool === 'ancient' ? { ...ancient } : { ...modern }
    const items = data[cat].items.filter((_, i) => i !== idx)
    data[cat] = { ...data[cat], items }
    onUpdate(pool === 'ancient' ? { ancient: data } : { modern: data })
  }

  const addCategory = () => {
    if (!newCatName.trim()) return
    const data = newCatPool === 'ancient' ? { ...ancient } : { ...modern }
    if (data[newCatName.trim()]) {
      alert('类别已存在')
      return
    }
    data[newCatName.trim()] = {
      enabled: true,
      color: COLOR_PRESETS[newCatColorIdx % COLOR_PRESETS.length],
      items: [],
    }
    onUpdate(newCatPool === 'ancient' ? { ancient: data } : { modern: data })
    setNewCatName('')
    setShowNewCat(false)
  }

  const removeCategory = (pool, cat) => {
    if (!confirm(`确定删除类别「${cat}」及其所有条目？`)) return
    const data = pool === 'ancient' ? { ...ancient } : { ...modern }
    delete data[cat]
    onUpdate(pool === 'ancient' ? { ancient: data } : { modern: data })
    if (expandedCat === `${pool}:${cat}`) setExpandedCat(null)
  }

  const renderPool = (pool, data, label) => {
    const cats = Object.entries(data)
    const totalEnabled = cats.reduce(
      (s, [, d]) => s + (d.enabled ? d.items.filter(i => i.enabled).length : 0), 0
    )

    return (
      <div style={{ marginBottom: 24 }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: 12,
        }}>
          <span style={{
            fontSize: 13, fontWeight: 700, letterSpacing: 2,
            color: pool === 'ancient' ? '#f4a460' : '#64ffda',
          }}>
            {label}
            <span style={{ fontSize: 11, opacity: 0.5, marginLeft: 8 }}>
              {totalEnabled} 条可用
            </span>
          </span>
        </div>

        {cats.map(([cat, catData]) => {
          const key = `${pool}:${cat}`
          const isExpanded = expandedCat === key
          const enabledCount = catData.items.filter(i => i.enabled).length

          return (
            <div key={key} style={{
              marginBottom: 8,
              border: `1px solid ${catData.color.border}33`,
              borderRadius: 10,
              overflow: 'hidden',
            }}>
              {/* Category header */}
              <div
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '10px 14px',
                  background: catData.color.bg,
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
                onClick={() => setExpandedCat(isExpanded ? null : key)}
              >
                {/* Enable toggle */}
                <div
                  onClick={(e) => { e.stopPropagation(); toggleCategory(pool, cat) }}
                  style={{
                    width: 18, height: 18, borderRadius: 4, flexShrink: 0,
                    border: `2px solid ${catData.color.border}`,
                    background: catData.enabled ? catData.color.border : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', fontSize: 11, color: '#fff',
                  }}
                >
                  {catData.enabled ? '✓' : ''}
                </div>

                <span style={{ color: catData.color.text, fontSize: 13, fontWeight: 600, flex: 1 }}>
                  {cat}
                </span>
                <span style={{ color: catData.color.text, opacity: 0.4, fontSize: 11 }}>
                  {enabledCount}/{catData.items.length}
                </span>
                <span style={{
                  color: catData.color.text, opacity: 0.4, fontSize: 11,
                  transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s',
                }}>▼</span>
              </div>

              {/* Expanded items */}
              {isExpanded && (
                <div style={{ padding: '8px 14px 12px', background: '#0e0e0e' }}>
                  {catData.items.map((item, idx) => (
                    <div key={idx} style={{
                      display: 'flex', alignItems: 'flex-start', gap: 8,
                      padding: '6px 0',
                      borderBottom: idx < catData.items.length - 1 ? '1px solid #1a1a1a' : 'none',
                    }}>
                      <div
                        onClick={() => toggleItem(pool, cat, idx)}
                        style={{
                          width: 16, height: 16, borderRadius: 3, flexShrink: 0, marginTop: 2,
                          border: `1.5px solid ${item.enabled ? catData.color.border : '#444'}`,
                          background: item.enabled ? catData.color.border + '44' : 'transparent',
                          cursor: 'pointer', display: 'flex', alignItems: 'center',
                          justifyContent: 'center', fontSize: 9, color: catData.color.text,
                        }}
                      >
                        {item.enabled ? '✓' : ''}
                      </div>
                      <span style={{
                        fontSize: 12, lineHeight: 1.5, flex: 1,
                        color: item.enabled ? '#ccc' : '#555',
                        textDecoration: item.enabled ? 'none' : 'line-through',
                      }}>
                        {item.text}
                      </span>
                      <button
                        onClick={() => removeItem(pool, cat, idx)}
                        style={{
                          background: 'none', border: 'none', color: '#555',
                          cursor: 'pointer', fontSize: 12, padding: '0 4px',
                          flexShrink: 0,
                        }}
                        title="删除"
                      >✕</button>
                    </div>
                  ))}

                  {/* Add item input */}
                  {addingTo?.pool === pool && addingTo?.cat === cat ? (
                    <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                      <input
                        value={newItemText}
                        onChange={e => setNewItemText(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addItem()}
                        placeholder="输入新条目..."
                        autoFocus
                        style={{
                          flex: 1, background: '#1a1a1a', border: '1px solid #333',
                          borderRadius: 6, padding: '6px 10px', color: '#ddd',
                          fontSize: 12, outline: 'none', fontFamily: 'inherit',
                        }}
                      />
                      <button onClick={addItem} style={{
                        background: catData.color.border, color: '#fff', border: 'none',
                        borderRadius: 6, padding: '6px 12px', fontSize: 12, cursor: 'pointer',
                      }}>添加</button>
                      <button onClick={() => { setAddingTo(null); setNewItemText('') }} style={{
                        background: 'none', border: '1px solid #333', color: '#888',
                        borderRadius: 6, padding: '6px 10px', fontSize: 12, cursor: 'pointer',
                      }}>取消</button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      <button
                        onClick={() => setAddingTo({ pool, cat })}
                        style={{
                          background: 'none', border: `1px dashed ${catData.color.border}44`,
                          color: catData.color.text, opacity: 0.5,
                          borderRadius: 6, padding: '4px 12px', fontSize: 11,
                          cursor: 'pointer', flex: 1,
                        }}
                      >
                        + 添加条目
                      </button>
                      <button
                        onClick={() => removeCategory(pool, cat)}
                        style={{
                          background: 'none', border: '1px solid #331111',
                          color: '#663333', borderRadius: 6, padding: '4px 10px',
                          fontSize: 11, cursor: 'pointer',
                        }}
                      >
                        删除类别
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div style={{
      background: '#111', borderRadius: 16, border: '1px solid #222',
      padding: 20, marginBottom: 24,
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 20,
      }}>
        <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: 2, color: '#aaa' }}>
          ⚙ 素材配置
        </span>
        <button onClick={onReset} style={{
          background: 'none', border: '1px solid #333', color: '#666',
          borderRadius: 6, padding: '4px 12px', fontSize: 11, cursor: 'pointer',
        }}>
          恢复默认
        </button>
      </div>

      {/* Count controls */}
      <div style={{
        display: 'flex', gap: 24, marginBottom: 24, flexWrap: 'wrap',
        padding: '14px 16px', background: '#0a0a0a', borderRadius: 10,
        border: '1px solid #1a1a1a',
      }}>
        <CountSlider
          label="古代元素抽取数"
          value={ancientCount}
          max={Object.keys(ancient).length}
          color="#f4a460"
          onChange={v => onUpdate({ ancientCount: v })}
        />
        <CountSlider
          label="现代元素抽取数"
          value={modernCount}
          max={Object.keys(modern).length}
          color="#64ffda"
          onChange={v => onUpdate({ modernCount: v })}
        />
      </div>

      {/* Pools */}
      {renderPool('ancient', ancient, '古代传说素材')}
      {renderPool('modern', modern, '现代社会素材')}

      {/* Add new category */}
      {showNewCat ? (
        <div style={{
          padding: 16, background: '#0a0a0a', borderRadius: 10,
          border: '1px dashed #333',
        }}>
          <div style={{ fontSize: 12, color: '#888', marginBottom: 10 }}>新建类别</div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
            <input
              value={newCatName}
              onChange={e => setNewCatName(e.target.value)}
              placeholder="类别名称"
              autoFocus
              style={{
                flex: 1, minWidth: 150, background: '#1a1a1a',
                border: '1px solid #333', borderRadius: 6,
                padding: '8px 12px', color: '#ddd', fontSize: 13,
                outline: 'none', fontFamily: 'inherit',
              }}
            />
            <select
              value={newCatPool}
              onChange={e => setNewCatPool(e.target.value)}
              style={{
                background: '#1a1a1a', border: '1px solid #333',
                borderRadius: 6, padding: '8px 12px', color: '#ddd',
                fontSize: 12, outline: 'none',
              }}
            >
              <option value="ancient">归属：古代</option>
              <option value="modern">归属：现代</option>
            </select>
          </div>
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 11, color: '#666', marginBottom: 6 }}>选择配色</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {COLOR_PRESETS.map((c, i) => (
                <div
                  key={i}
                  onClick={() => setNewCatColorIdx(i)}
                  style={{
                    width: 28, height: 28, borderRadius: 6, cursor: 'pointer',
                    background: c.bg, border: `2px solid ${newCatColorIdx === i ? c.text : c.border + '44'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 10, color: c.text,
                  }}
                >
                  {newCatColorIdx === i ? '✓' : 'A'}
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={addCategory} style={{
              background: '#2a2a2a', color: '#ddd', border: 'none',
              borderRadius: 6, padding: '8px 20px', fontSize: 12,
              cursor: 'pointer', fontFamily: 'inherit',
            }}>创建</button>
            <button onClick={() => setShowNewCat(false)} style={{
              background: 'none', border: '1px solid #333', color: '#888',
              borderRadius: 6, padding: '8px 16px', fontSize: 12, cursor: 'pointer',
            }}>取消</button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowNewCat(true)}
          style={{
            width: '100%', padding: '10px', background: 'none',
            border: '1px dashed #333', borderRadius: 10,
            color: '#555', fontSize: 12, cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          + 新建元素类别（支持自定义古代/现代分类）
        </button>
      )}
    </div>
  )
}

function CountSlider({ label, value, max, color, onChange }) {
  return (
    <div style={{ flex: 1, minWidth: 200 }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', marginBottom: 6,
      }}>
        <span style={{ fontSize: 12, color: '#888' }}>{label}</span>
        <span style={{ fontSize: 14, fontWeight: 700, color }}>{value}</span>
      </div>
      <input
        type="range"
        min={1}
        max={Math.max(max, 1)}
        value={value}
        onChange={e => onChange(parseInt(e.target.value))}
        style={{
          width: '100%', accentColor: color,
          height: 4, cursor: 'pointer',
        }}
      />
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        fontSize: 10, color: '#444',
      }}>
        <span>1</span>
        <span>{max}</span>
      </div>
    </div>
  )
}
