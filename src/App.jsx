import { useState, useCallback, useEffect } from 'react'
import ANCIENT_DATA from './data/ancient'
import MODERN_DATA from './data/modern'
import { dataToConfig, saveConfig, loadConfig, clearConfig, loadApiConfig, saveApiConfig } from './utils/storage'
import ConfigPanel from './components/ConfigPanel'
import ApiConfigPanel from './components/ApiConfigPanel'
import Generator from './components/Generator'

function buildDefaultConfig() {
  return {
    ancient: dataToConfig(ANCIENT_DATA),
    modern: dataToConfig(MODERN_DATA),
    ancientCount: 2,
    modernCount: 2,
  }
}

export default function App() {
  const [config, setConfig] = useState(() => {
    const saved = loadConfig()
    return saved || buildDefaultConfig()
  })
  const [apiConfig, setApiConfig] = useState(() => loadApiConfig())
  const [showConfig, setShowConfig] = useState(false)

  // Auto-save
  useEffect(() => {
    saveConfig(config)
  }, [config])

  const handleApiUpdate = useCallback((newApiConfig) => {
    setApiConfig(newApiConfig)
    saveApiConfig(newApiConfig)
  }, [])

  const handleUpdate = useCallback((partial) => {
    setConfig(prev => ({ ...prev, ...partial }))
  }, [])

  const handleReset = useCallback(() => {
    if (confirm('恢复默认会清除所有自定义配置，确定吗？')) {
      const def = buildDefaultConfig()
      setConfig(def)
      clearConfig()
    }
  }, [])

  return (
    <div className="app-root">
      <div className="app-container">
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            fontSize: 11, letterSpacing: 6, color: '#666', marginBottom: 12,
          }}>
            解构主义段子引擎 V2
          </div>
          <h1 className="app-title">传说 × 现代</h1>
          <p style={{
            color: '#777', fontSize: 13, marginTop: 8,
            maxWidth: 500, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.7,
          }}>
            基于深度文化调研与 2025-2026 全球/中国时事热点
            <br />随机排列组合 × AI 一本正经地推演
          </p>
        </div>

        {/* Config toggle */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <button
            onClick={() => setShowConfig(!showConfig)}
            style={{
              background: showConfig ? '#1a1a1a' : 'none',
              border: '1px solid #333', color: showConfig ? '#aaa' : '#666',
              borderRadius: 8, padding: '8px 20px', fontSize: 12,
              cursor: 'pointer', fontFamily: 'inherit',
              letterSpacing: 1, transition: 'all 0.2s',
            }}
          >
            {showConfig ? '▲ 收起配置' : '⚙ 素材配置与管理'}
          </button>
        </div>

        {/* Config Panel */}
        {showConfig && (
          <>
            <ApiConfigPanel apiConfig={apiConfig} onUpdate={handleApiUpdate} />
            <ConfigPanel
              ancient={config.ancient}
              modern={config.modern}
              ancientCount={config.ancientCount}
              modernCount={config.modernCount}
              onUpdate={handleUpdate}
              onReset={handleReset}
            />
          </>
        )}

        {/* Generator */}
        <Generator config={config} apiConfig={apiConfig} />

        {/* Footer */}
        <div style={{
          textAlign: 'center', marginTop: 60, paddingTop: 20,
          borderTop: '1px solid #1a1a1a', color: '#333',
          fontSize: 11, letterSpacing: 1,
        }}>
          经典传说 × 时事热点 × 强制排列组合 × AI推演 = 解构幽默
        </div>
      </div>
    </div>
  )
}
