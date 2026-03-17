import { useState, useCallback, useRef, useEffect } from 'react'
import { generateCombo } from '../utils/random'
import { generate } from '../utils/prompt'
import { Tag, FullTag } from './Tags'

export default function Generator({ config, apiConfig }) {
  const [combo, setCombo] = useState(null)
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [rolling, setRolling] = useState(false)
  const [history, setHistory] = useState([])
  const [error, setError] = useState('')
  const [showFull, setShowFull] = useState(false)
  const resultRef = useRef(null)

  const rollDice = useCallback(() => {
    setRolling(true)
    setResult('')
    setError('')
    setShowFull(false)

    let n = 0
    const iv = setInterval(() => {
      const c = generateCombo(config)
      if (c) setCombo(c)
      n++
      if (n > 8) {
        clearInterval(iv)
        const final = generateCombo(config)
        if (final) setCombo(final)
        else setError('可用素材不足，请在配置中启用更多条目')
        setRolling(false)
      }
    }, 70)
  }, [config])

  const doGenerate = useCallback(async () => {
    if (!combo) return
    setLoading(true)
    setResult('')
    setError('')

    try {
      const text = await generate(combo, apiConfig)
      setResult(text)
      setHistory(prev =>
        [{ combo: { ...combo }, text, ts: Date.now() }, ...prev].slice(0, 30)
      )
    } catch (e) {
      setError(e.message || '生成失败')
    }

    setLoading(false)
  }, [combo, apiConfig])

  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [result])

  // Stats
  const totalAncient = Object.values(config.ancient).reduce(
    (s, d) => s + (d.enabled ? d.items.filter(i => i.enabled).length : 0), 0
  )
  const totalModern = Object.values(config.modern).reduce(
    (s, d) => s + (d.enabled ? d.items.filter(i => i.enabled).length : 0), 0
  )

  return (
    <div>
      {/* Stats bar */}
      <div style={{
        display: 'flex', justifyContent: 'center', gap: 12,
        marginBottom: 28, flexWrap: 'wrap',
        fontSize: 11, color: '#555',
      }}>
        <span>古代 {totalAncient} 条</span>
        <span>×</span>
        <span>现代 {totalModern} 条</span>
        <span>→</span>
        <span>每次抽 {config.ancientCount} 古代 + {config.modernCount} 现代</span>
      </div>

      {/* Roll button */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <button
          className="roll-btn"
          onClick={rollDice}
          disabled={loading}
          style={{
            padding: '14px 40px', fontSize: 18, fontWeight: 700,
            fontFamily: 'inherit',
            background: 'linear-gradient(135deg, #8b4513, #6a0dad)',
            color: '#fff', border: 'none', borderRadius: 12,
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
            opacity: loading ? 0.5 : 1, letterSpacing: 2,
          }}
        >
          {rolling ? '🎲 抽取中...' : '🎲 摇骰子'}
        </button>
      </div>

      {/* Combo display */}
      {combo && (
        <div className="fade-up" style={{
          background: '#141414', borderRadius: 16,
          padding: 24, marginBottom: 24, border: '1px solid #2a2a2a',
        }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: 12,
          }}>
            <span style={{
              fontSize: 11, color: '#f4a460', letterSpacing: 3, fontWeight: 700,
            }}>古代元素</span>
            <button onClick={() => setShowFull(!showFull)} style={{
              background: 'none', border: '1px solid #333', color: '#666',
              fontSize: 10, padding: '2px 8px', borderRadius: 4, cursor: 'pointer',
            }}>{showFull ? '紧凑' : '展开全文'}</button>
          </div>

          <div style={{
            display: 'flex',
            flexDirection: showFull ? 'column' : 'row',
            flexWrap: 'wrap', gap: 8,
          }}>
            {combo.ancientPicks.map((p, i) => showFull
              ? <FullTag key={i} {...p} />
              : <Tag key={i} {...p} />
            )}
          </div>

          <div style={{
            height: 1,
            background: 'linear-gradient(to right, transparent, #333, transparent)',
            margin: '16px 0',
          }} />

          <div style={{
            fontSize: 11, color: '#64ffda', letterSpacing: 3,
            marginBottom: 10, fontWeight: 700,
          }}>现代元素</div>

          <div style={{
            display: 'flex',
            flexDirection: showFull ? 'column' : 'row',
            flexWrap: 'wrap', gap: 8,
          }}>
            {combo.modernPicks.map((p, i) => showFull
              ? <FullTag key={i} {...p} />
              : <Tag key={i} {...p} />
            )}
          </div>

          {/* Generate button */}
          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <button
              className="gen-btn"
              onClick={doGenerate}
              disabled={loading || rolling}
              style={{
                padding: '12px 32px', fontSize: 15, fontWeight: 700,
                fontFamily: 'inherit',
                background: loading
                  ? 'linear-gradient(90deg, #333, #555, #333)'
                  : 'linear-gradient(135deg, #00bcd4, #6a0dad)',
                backgroundSize: loading ? '200% auto' : 'auto',
                animation: loading ? 'shimmer 1.5s infinite' : 'none',
                color: '#fff', border: 'none', borderRadius: 10,
                cursor: loading ? 'wait' : 'pointer',
                transition: 'all 0.2s', letterSpacing: 1,
              }}
            >
              {loading ? '一本正经地胡说八道中...' : '✨ 生成段子'}
            </button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          background: '#2a0a0a', border: '1px solid #c0392b',
          borderRadius: 10, padding: 16, color: '#ff6b6b',
          fontSize: 14, marginBottom: 20,
        }}>{error}</div>
      )}

      {/* Result */}
      {result && (
        <div ref={resultRef} className="fade-up" style={{
          background: '#1a1510', border: '1px solid #3d2b1f',
          borderRadius: 16, padding: 28, marginBottom: 32,
          fontSize: 16, lineHeight: 1.9, color: '#e8dcc8',
          whiteSpace: 'pre-wrap', position: 'relative',
        }}>
          <div style={{
            position: 'absolute', top: -12, left: 24,
            background: '#1a1510', padding: '2px 12px',
            fontSize: 11, color: '#8b7355', letterSpacing: 2,
            border: '1px solid #3d2b1f', borderRadius: 6,
          }}>生成结果</div>
          {result}
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div style={{ marginTop: 40 }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: 16,
          }}>
            <span style={{
              fontSize: 11, color: '#555', letterSpacing: 3, fontWeight: 700,
            }}>
              历史记录 ({history.length})
            </span>
            {history.length > 1 && (
              <button
                onClick={() => setHistory([])}
                style={{
                  background: 'none', border: '1px solid #222', color: '#444',
                  borderRadius: 4, padding: '2px 8px', fontSize: 10,
                  cursor: 'pointer',
                }}
              >清空</button>
            )}
          </div>
          {history.map(h => (
            <div key={h.ts} className="hist" style={{
              background: '#111', border: '1px solid #222',
              borderRadius: 12, padding: 16, marginBottom: 12,
              transition: 'border-color 0.2s',
            }}>
              <div style={{
                display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10,
              }}>
                {h.combo.ancientPicks.map((p, j) => <Tag key={`a${j}`} {...p} />)}
                {h.combo.modernPicks.map((p, j) => <Tag key={`m${j}`} {...p} />)}
              </div>
              <div style={{
                fontSize: 14, lineHeight: 1.7, color: '#999', whiteSpace: 'pre-wrap',
              }}>
                {h.text.length > 300 ? h.text.slice(0, 300) + '...' : h.text}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
