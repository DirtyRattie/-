/**
 * 标签展示组件
 */

export function Tag({ category, item, color }) {
  const d = item.length > 36 ? item.slice(0, 34) + '…' : item
  return (
    <span title={item} style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '5px 12px', borderRadius: 6,
      background: color.bg, border: `1px solid ${color.border}`, color: color.text,
      fontSize: 12, fontWeight: 500,
    }}>
      <span style={{ opacity: 0.6, fontSize: 10, flexShrink: 0 }}>{category}</span>
      <span style={{ opacity: 0.3 }}>|</span>
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d}</span>
    </span>
  )
}

export function FullTag({ category, item, color }) {
  return (
    <div style={{
      padding: '8px 14px', borderRadius: 8,
      background: color.bg, border: `1px solid ${color.border}`, color: color.text,
      fontSize: 13, lineHeight: 1.5,
    }}>
      <span style={{ opacity: 0.5, fontSize: 10 }}>{category}</span>
      <div style={{ marginTop: 2 }}>{item}</div>
    </div>
  )
}
