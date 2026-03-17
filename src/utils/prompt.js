/**
 * 构建发送给 Claude API 的 Prompt
 */
export function buildPrompt(combo) {
  const { ancientPicks, modernPicks } = combo

  const aDesc = ancientPicks.map(p => `【${p.category}】${p.item}`).join("\n")
  const mDesc = modernPicks.map(p => `【${p.category}】${p.item}`).join("\n")

  return `你是一个黑色幽默/解构主义段子手。你的任务是把以下随机抽取的古代传说元素和现代元素强行组合，写出一个出人意料的幽默场景或段子。

核心要求：
1. 必须同时用到所有给定元素，不能忽略任何一个
2. 幽默的关键：认真对待古代法则的"内在逻辑"，然后将其推演到现代语境中产生的荒谬结论。不是简单的"古人用手机"
3. 要有具体的场景、对话、细节，不要只是概念描述
4. 风格：冷幽默、一本正经地胡说八道、制度性荒诞、卡夫卡式官僚主义
5. 长度：200-350字左右的一个完整段子
6. 可以用到的技巧：
   - 把神话体系当成政府机构/企业组织来写
   - 把法术/仙术当成技术产品来分析其合规性
   - 让古代角色面对现代制度时的无奈反应
   - 现代问题用神话逻辑来"解决"产生的荒谬

===== 古代元素 =====
${aDesc}

===== 现代元素 =====
${mDesc}

请直接输出段子，不要输出任何前言、解释或标签。`
}

/**
 * 调用 LLM API 生成段子，支持 Anthropic 原生格式和 OpenAI Compatible 格式
 * @param {Object} combo - generateCombo 的返回值
 * @param {Object} apiConfig - { provider, endpoint, apiKey, model }
 * @returns {Promise<string>}
 */
export async function generate(combo, apiConfig = {}) {
  const prompt = buildPrompt(combo)
  const { provider, endpoint, apiKey, model } = apiConfig

  if (provider === 'openai-compatible') {
    return generateOpenAI(prompt, { endpoint, apiKey, model })
  }
  return generateAnthropic(prompt, { endpoint, apiKey, model })
}

async function generateAnthropic(prompt, { endpoint, apiKey, model }) {
  const headers = { 'Content-Type': 'application/json' }
  if (apiKey) {
    headers['x-api-key'] = apiKey
    headers['anthropic-version'] = '2023-06-01'
  }

  const url = endpoint || 'https://api.anthropic.com/v1/messages'
  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: model || 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  const data = await response.json()
  if (data.content?.[0]?.text) return data.content[0].text
  throw new Error(data.error?.message || '生成失败')
}

async function generateOpenAI(prompt, { endpoint, apiKey, model }) {
  const url = endpoint || 'https://api.openai.com/v1/chat/completions'
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || 'gpt-4o',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  const data = await response.json()
  if (data.choices?.[0]?.message?.content) return data.choices[0].message.content
  throw new Error(data.error?.message || '生成失败')
}
