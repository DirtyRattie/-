/**
 * 随机抽取工具函数
 */

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function pickN(arr, n) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(n, shuffled.length))
}

/**
 * 根据配置生成一次随机组合
 * @param {Object} config - { ancient: {...}, modern: {...}, ancientCount, modernCount }
 * @returns {{ ancientPicks: Array, modernPicks: Array }}
 */
export function generateCombo(config) {
  const { ancient, modern, ancientCount, modernCount } = config

  // 收集所有启用的类别及其启用的条目
  const getEnabledPool = (pool) => {
    const result = []
    for (const [cat, data] of Object.entries(pool)) {
      if (!data.enabled) continue
      const enabledItems = data.items.filter(it => it.enabled).map(it => it.text)
      if (enabledItems.length > 0) {
        result.push({ category: cat, items: enabledItems, color: data.color })
      }
    }
    return result
  }

  const ancientPool = getEnabledPool(ancient)
  const modernPool = getEnabledPool(modern)

  if (ancientPool.length === 0 || modernPool.length === 0) {
    return null // 素材不足
  }

  // 从不同类别中随机抽取
  const ancientCats = pickN(ancientPool, ancientCount)
  const modernCats = pickN(modernPool, modernCount)

  return {
    ancientPicks: ancientCats.map(c => ({
      category: c.category,
      item: pick(c.items),
      color: c.color,
    })),
    modernPicks: modernCats.map(c => ({
      category: c.category,
      item: pick(c.items),
      color: c.color,
    })),
  }
}
