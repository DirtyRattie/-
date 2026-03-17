const STORAGE_KEY = 'legend-remix-config'
const API_STORAGE_KEY = 'legend-remix-api-config'

export const DEFAULT_API_CONFIG = {
  provider: 'anthropic',       // 'anthropic' | 'openai-compatible'
  endpoint: 'https://api.anthropic.com/v1/messages',
  apiKey: '',
  model: 'claude-sonnet-4-20250514',
}

export function saveApiConfig(config) {
  try {
    localStorage.setItem(API_STORAGE_KEY, JSON.stringify(config))
  } catch (e) {
    console.warn('Failed to save API config:', e)
  }
}

export function loadApiConfig() {
  try {
    const raw = localStorage.getItem(API_STORAGE_KEY)
    if (raw) return { ...DEFAULT_API_CONFIG, ...JSON.parse(raw) }
  } catch (e) {
    console.warn('Failed to load API config:', e)
  }
  return { ...DEFAULT_API_CONFIG }
}

/**
 * 将原始数据格式转为带 enabled 标记的配置格式
 */
export function dataToConfig(rawData) {
  const result = {}
  for (const [cat, data] of Object.entries(rawData)) {
    result[cat] = {
      enabled: true,
      color: data.color,
      items: data.items.map(text => ({ text, enabled: true })),
    }
  }
  return result
}

/**
 * 保存完整配置到 localStorage
 */
export function saveConfig(config) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
  } catch (e) {
    console.warn('Failed to save config:', e)
  }
}

/**
 * 从 localStorage 加载配置
 */
export function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.warn('Failed to load config:', e)
  }
  return null
}

/**
 * 清除保存的配置
 */
export function clearConfig() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (e) {
    console.warn('Failed to clear config:', e)
  }
}

/**
 * 预设调色板，供新建类别时使用
 */
export const COLOR_PRESETS = [
  { bg: "#1a0a0a", text: "#ff9f9f", border: "#e74c3c" },
  { bg: "#0a1a1a", text: "#9fffe0", border: "#1abc9c" },
  { bg: "#1a1a0a", text: "#ffe066", border: "#f1c40f" },
  { bg: "#0a0a1a", text: "#a0c4ff", border: "#3498db" },
  { bg: "#1a0a1a", text: "#d7a0ff", border: "#8e44ad" },
  { bg: "#1a1510", text: "#ffc89f", border: "#e67e22" },
  { bg: "#0a1a10", text: "#a0ffb0", border: "#27ae60" },
  { bg: "#15101a", text: "#c0a0ff", border: "#6c5ce7" },
  { bg: "#1a100a", text: "#ffb088", border: "#d35400" },
  { bg: "#0a151a", text: "#88d4ff", border: "#2980b9" },
]
