/**
 * 术语工具箱 · 自定义术语（core 层，与框架无关）
 *
 * 内置词库随插件版本发布，改一次要重新构建、发版、等用户升级。
 * 这个模块给用户一条免发版的通道：把自己的术语写成 JSON 导入，
 * 存在本机 localStorage 里，和内置词库合并后一起检索、插入。
 *
 * 输入格式（数组，或者单个对象，或者 { terms: [...] }）：
 *   { "group": "我的项目", "title": "结算弹窗", "subtitle": "Checkout Modal",
 *     "intro": "一句话介绍", "prompt": "可选，默认用 中文名 + 英文名",
 *     "aliases": ["别名1", "别名2"] }
 *
 * 只做校验和归一化，不碰文件、不碰 DOM。
 */

export const CUSTOM_CATEGORY = {
  id: 'custom',
  title: '我的术语',
  icon: '★',
  summary: '本地导入，只存在这台机器',
  groupOrder: [],
}

export const CUSTOM_TERMS_TEMPLATE = JSON.stringify([
  {
    group: '我的项目',
    title: '结算弹窗',
    subtitle: 'Checkout Modal',
    intro: '项目里的支付确认弹窗，导入后方便跟 AI 统一叫法',
  },
  {
    group: '我的项目',
    title: '背包拖拽',
    subtitle: 'Inventory Drag',
    aliases: ['物品拖放'],
    intro: '背包里拖动物品换位的交互',
  },
], null, 2)

const MAX_TERMS = 500
const MAX_PROMPT_LENGTH = 80

function asText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function shortHash(value) {
  let hash = 5381
  for (let index = 0; index < value.length; index += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(index)) | 0
  }
  return (hash >>> 0).toString(36)
}

function slugFor(value) {
  const slug = asText(value)
    .toLowerCase()
    .replace(/[^0-9a-z\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
  return slug === '' ? 'term' : slug
}

function normalizeAliases(value) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const aliases = []
  for (const item of value) {
    const alias = asText(item)
    if (alias === '' || seen.has(alias)) continue
    seen.add(alias)
    aliases.push(alias.slice(0, 40))
  }
  return aliases
}

function normalizeEntry(entry, index, errors) {
  const position = index + 1
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    errors.push('第 ' + position + ' 条不是对象')
    return null
  }
  const title = asText(entry.title || entry.name || entry.zh).slice(0, 40)
  if (title === '') {
    errors.push('第 ' + position + ' 条缺少 title')
    return null
  }
  const subtitle = asText(entry.subtitle || entry.en || entry.english).slice(0, 60)
  const group = asText(entry.group).slice(0, 30) || '我的术语'
  const intro = asText(entry.intro || entry.description).slice(0, 200)
  const aliases = normalizeAliases(entry.aliases)
  const fallbackPrompt = subtitle === '' ? title : title + ' ' + subtitle
  const prompt = asText(entry.prompt || fallbackPrompt).replace(/\s+/g, ' ')
  if (prompt === '') {
    errors.push('第 ' + position + ' 条没有可插入的文本')
    return null
  }
  if (prompt.length > MAX_PROMPT_LENGTH) {
    errors.push('第 ' + position + ' 条的 prompt 太长（最多 ' + MAX_PROMPT_LENGTH + ' 个字符）')
    return null
  }
  const tags = []
  if (subtitle !== '') tags.push(subtitle.toLowerCase())
  tags.push(group)
  for (const alias of aliases) tags.push(alias.toLowerCase())
  return {
    // 同一个 中文名 + 英文名 反复导入得到同一个 id，方便合并去重
    id: 'custom:' + slugFor(title) + '-' + shortHash(title + '|' + subtitle),
    category: CUSTOM_CATEGORY.id,
    group: group,
    title: title,
    subtitle: subtitle,
    tags: tags,
    aliases: aliases,
    intro: intro,
    prompt: prompt,
    href: '',
  }
}

/**
 * 把用户提供的 JSON（字符串或已解析的值）变成卡片。
 * 返回 { cards, errors }：合法条目全部收下，非法条目跳过并给出一条中文原因。
 */
export function parseCustomTerms(input) {
  let data = input
  if (typeof input === 'string') {
    if (input.trim() === '') return { cards: [], errors: [] }
    try {
      data = JSON.parse(input)
    } catch (error) {
      return { cards: [], errors: ['JSON 解析失败：' + (error && error.message ? error.message : '格式不对')] }
    }
  }
  if (data && !Array.isArray(data) && Array.isArray(data.terms)) data = data.terms
  if (data && !Array.isArray(data) && typeof data === 'object') data = [data]
  if (!Array.isArray(data)) return { cards: [], errors: ['需要一个术语数组'] }

  const errors = []
  if (data.length > MAX_TERMS) {
    errors.push('一次最多导入 ' + MAX_TERMS + ' 条，后面的已忽略')
  }
  const cards = []
  const seen = new Set()
  data.slice(0, MAX_TERMS).forEach(function (entry, index) {
    const card = normalizeEntry(entry, index, errors)
    if (!card || seen.has(card.id)) return
    seen.add(card.id)
    cards.push(card)
  })
  return { cards: cards, errors: errors }
}
