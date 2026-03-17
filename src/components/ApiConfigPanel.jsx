import { useState } from 'react'

const PROVIDER_PRESETS = {
  anthropic: {
    label: 'Anthropic (Claude)',
    endpoint: 'https://api.anthropic.com/v1/messages',
    model: 'claude-sonnet-4-20250514',
  },
  'openai-compatible': {
    label: 'OpenAI Compatible',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o',
  },
}

export default function ApiConfigPanel({ apiConfig, onUpdate }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ ...apiConfig })
  const [showKey, setShowKey] = useState(false)

  const startEdit = () => {
    setDraft({ ...apiConfig })
    setEditing(true)
  }

  const save = () => {
    onUpdate({ ...draft, endpoint: draft.endpoint.trim(), apiKey: draft.apiKey.trim() })
    setEditing(false)
  }

  const cancel = () => {
    setDraft({ ...apiConfig })
    setEditing(false)
  }

  const switchProvider = (provider) => {
    const preset = PROVIDER_PRESETS[provider]
    setDraft(prev => ({
      ...prev,
      provider,
      endpoint: preset.endpoint,
      model: prev.model === PROVIDER_PRESETS[prev.provider]?.model ? preset.model : prev.model,
    }))
  }

  const maskedKey = apiConfig.apiKey
    ? apiConfig.apiKey.slice(0, 8) + '...' + apiConfig.apiKey.slice(-4)
    : '(未配置)'

  const inputStyle = {
    width: '100%', background: '#1a1a1a', border: '1px solid #333',
    borderRadius: 6, padding: '8px 12px', color: '#ddd',
    fontSize: 12, outline: 'none', fontFamily: 'inherit',
  }

  const labelStyle = { fontSize: 11, color: '#666', marginBottom: 4 }

  if (!editing) {
    return (
      <div style={{
        background: '#0a0a0a', borderRadius: 10, border: '1px solid #1a1a1a',
        padding: '14px 16px', marginBottom: 20,
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div style={{ fontSize: 12, color: '#888' }}>
            <span style={{ color: '#64b5f6', fontWeight: 600 }}>
              {PROVIDER_PRESETS[apiConfig.provider]?.label || apiConfig.provider}
            </span>
            <span style={{ margin: '0 8px', color: '#333' }}>|</span>
            <span style={{ color: '#777' }}>{apiConfig.model}</span>
            <span style={{ margin: '0 8px', color: '#333' }}>|</span>
            <span style={{ color: apiConfig.apiKey ? '#4caf50' : '#ff6b6b' }}>
              Key: {maskedKey}
            </span>
          </div>
          <button onClick={startEdit} style={{
            background: 'none', border: '1px solid #333', color: '#888',
            borderRadius: 6, padding: '4px 12px', fontSize: 11, cursor: 'pointer',
          }}>
            编辑
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      background: '#0a0a0a', borderRadius: 10, border: '1px solid #2a4a6a',
      padding: 16, marginBottom: 20,
    }}>
      <div style={{ fontSize: 12, color: '#64b5f6', fontWeight: 600, marginBottom: 14 }}>
        API 配置
      </div>

      {/* Provider selector */}
      <div style={{ marginBottom: 12 }}>
        <div style={labelStyle}>接口协议</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {Object.entries(PROVIDER_PRESETS).map(([key, preset]) => (
            <button
              key={key}
              onClick={() => switchProvider(key)}
              style={{
                flex: 1, padding: '8px 12px', fontSize: 12,
                background: draft.provider === key ? '#1a2a3a' : '#111',
                border: `1px solid ${draft.provider === key ? '#2a4a6a' : '#222'}`,
                color: draft.provider === key ? '#64b5f6' : '#666',
                borderRadius: 6, cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Endpoint */}
      <div style={{ marginBottom: 12 }}>
        <div style={labelStyle}>API Endpoint</div>
        <input
          value={draft.endpoint}
          onChange={e => setDraft(d => ({ ...d, endpoint: e.target.value }))}
          placeholder={PROVIDER_PRESETS[draft.provider].endpoint}
          style={inputStyle}
        />
      </div>

      {/* API Key */}
      <div style={{ marginBottom: 12 }}>
        <div style={labelStyle}>API Key</div>
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            type={showKey ? 'text' : 'password'}
            value={draft.apiKey}
            onChange={e => setDraft(d => ({ ...d, apiKey: e.target.value }))}
            placeholder="sk-..."
            style={{ ...inputStyle, flex: 1 }}
          />
          <button onClick={() => setShowKey(!showKey)} style={{
            background: '#1a1a1a', border: '1px solid #333', color: '#888',
            borderRadius: 6, padding: '0 10px', fontSize: 11, cursor: 'pointer',
            flexShrink: 0,
          }}>
            {showKey ? '隐藏' : '显示'}
          </button>
        </div>
      </div>

      {/* Model */}
      <div style={{ marginBottom: 16 }}>
        <div style={labelStyle}>Model</div>
        <input
          value={draft.model}
          onChange={e => setDraft(d => ({ ...d, model: e.target.value }))}
          placeholder={PROVIDER_PRESETS[draft.provider].model}
          style={inputStyle}
        />
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={save} style={{
          background: '#1a3a5a', color: '#64b5f6', border: 'none',
          borderRadius: 6, padding: '8px 24px', fontSize: 12,
          cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600,
        }}>
          保存
        </button>
        <button onClick={cancel} style={{
          background: 'none', border: '1px solid #333', color: '#888',
          borderRadius: 6, padding: '8px 16px', fontSize: 12, cursor: 'pointer',
        }}>
          取消
        </button>
      </div>
    </div>
  )
}
