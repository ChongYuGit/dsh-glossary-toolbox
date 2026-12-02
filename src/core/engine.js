/**
 * 术语工具箱 · 检索引擎（core 层，与框架无关）
 *
 * 只做几件事：按领域取卡片、按关键词检索、按领域/二级分组切开、
 * 把卡片变成要插入的文本。不关心 UI、不关心宿主是 DSH 还是别的 Agent。
 */

import { buildPinyin, mergeRanges, pinyinRanges, pinyinScore } from './pinyin.js'

const DEFAULT_LIMIT = 2000

function normalize(value) {
  return String(value === undefined || value === null ? '' : value).toLowerCase()
}

/** 检索词按空白切分；中文没有分词需求，整句子串匹配即可。 */
export function tokenize(query) {
  const text = normalize(query).replace(/\s+/g, ' ').trim()
  if (text === '') return []
  return text.split(' ').filter((token) => token !== '')
}

function indexCard(card) {
  return {
    title: normalize(card.title),
    subtitle: normalize(card.subtitle),
    group: normalize(card.group),
    tags: (card.tags || []).map(normalize),
    aliases: (card.aliases || []).map(normalize),
    intro: normalize(card.intro),
    prompt: normalize(card.prompt),
    pinyin: {
      title: buildPinyin(card.title),
      aliases: (card.aliases || []).map(buildPinyin),
    },
  }
}

/**
 * 一个 token 在卡片里的最佳命中分值；0 表示没命中。
 * 标题命中权重最高，其次是标签、分组、副标题、介绍，正文只作为兜底。
 */
function scoreToken(index, token) {
  let best = 0
  if (index.title === token) best = 14
  else if (index.aliases.some((alias) => alias === token)) best = 12
  else if (index.title.indexOf(token) !== -1) best = 9
  else if (index.tags.some((tag) => tag === token)) best = 8
  else if (index.aliases.some((alias) => alias.indexOf(token) !== -1)) best = 7
  else if (index.tags.some((tag) => tag.indexOf(token) !== -1)) best = 6
  else if (index.group.indexOf(token) !== -1) best = 5
  else if (index.subtitle.indexOf(token) !== -1) best = 5
  else if (index.intro.indexOf(token) !== -1) best = 3
  else if (index.prompt.indexOf(token) !== -1) best = 1

  // 拼音兜底：中文名/别名可以打成全拼或首字母；命中拼音通常比正文更相关
  const pyTitle = pinyinScore(index.pinyin.title, token)
  if (pyTitle > best) best = pyTitle
  let pyAlias = 0
  for (const field of index.pinyin.aliases) {
    pyAlias = Math.max(pyAlias, pinyinScore(field, token))
  }
  if (pyAlias - 1 > best) best = pyAlias - 1
  return best
}

/**
 * @param {object} options
 * @param {Array} options.cards 卡片数组，保持原始顺序
 * @param {Array} options.categories 领域数组，决定分组顺序
 */
export function createPromptEngine(options) {
  const sourceCards = Array.isArray(options && options.cards) ? options.cards : []
  const categories = Array.isArray(options && options.categories) ? options.categories : []

  const cards = []
  const indexById = new Map()
  for (const card of sourceCards) {
    if (!card || typeof card.id !== 'string' || card.id === '') continue
    if (indexById.has(card.id)) continue
    const copy = {
      id: card.id,
      category: card.category || (categories[0] && categories[0].id) || 'default',
      group: card.group || '',
      title: card.title || card.id,
      subtitle: card.subtitle || '',
      tags: Array.isArray(card.tags) ? card.tags.slice() : [],
      aliases: Array.isArray(card.aliases) ? card.aliases.slice() : [],
      intro: card.intro || '',
      prompt: card.prompt || '',
      href: card.href || '',
    }
    indexById.set(copy.id, copy)
    cards.push(copy)
  }

  const index = new Map(cards.map((card) => [card.id, indexCard(card)]))
  const categoryOrder = new Map(categories.map((category, position) => [category.id, position]))
  const positionOf = (card) => {
    const position = categoryOrder.get(card.category)
    return position === undefined ? categories.length : position
  }
  cards.sort((a, b) => positionOf(a) - positionOf(b))

  const categoryById = new Map(categories.map((category) => [category.id, category]))

  function listCards(categoryId) {
    if (!categoryId || categoryId === 'all') return cards.slice()
    return cards.filter((card) => card.category === categoryId)
  }

  /**
   * 检索：多个 token 之间是「且」，返回按相关度排序的卡片。
   * 空查询按领域顺序返回全部卡片（保持词库里的编排顺序）。
   */
  function search(query, extra) {
    const settings = extra || {}
    const limit = typeof settings.limit === 'number' && settings.limit > 0 ? settings.limit : DEFAULT_LIMIT
    const tokens = tokenize(query)
    const pool = listCards(settings.categoryId)
    if (tokens.length === 0) return pool.slice(0, limit)

    const hits = []
    for (const card of pool) {
      const cardIndex = index.get(card.id)
      let total = 0
      let matched = 0
      for (const token of tokens) {
        const score = scoreToken(cardIndex, token)
        if (score === 0) {
          matched = 0
          break
        }
        total += score
        matched += 1
      }
      if (matched === 0) continue
      // 整句命中标题时额外加权，让「drawcall」这种整词查询把最相关的排在前面。
      const whole = normalize(query).trim()
      if (whole !== '' && cardIndex.title.indexOf(whole) !== -1) total += 5
      hits.push({ card, score: total })
    }

    hits.sort((a, b) => b.score - a.score || positionOf(a.card) - positionOf(b.card))
    return hits.slice(0, limit).map((hit) => hit.card)
  }

  /** 扁平分组：[{ category, cards }]，跳过空领域。 */
  function group(list) {
    const input = Array.isArray(list) ? list : cards
    const buckets = new Map()
    for (const card of input) {
      const bucket = buckets.get(card.category) || []
      bucket.push(card)
      buckets.set(card.category, bucket)
    }
    const groups = []
    for (const category of categories) {
      const bucket = buckets.get(category.id)
      if (bucket && bucket.length > 0) groups.push({ category, cards: bucket })
    }
    for (const [categoryId, bucket] of buckets) {
      if (categoryById.has(categoryId)) continue
      groups.push({
        category: { id: categoryId, title: categoryId, icon: '·', summary: '' },
        cards: bucket,
      })
    }
    return groups
  }

  /**
   * 二级分组：[{ category, groups: [{ title, cards }] }]。
   * 领域顺序跟 CATEGORIES，领域内的分组按词库里首次出现的顺序排，
   * 这样卡片列表读起来是一条稳定的线，不会因为检索结果而抖动。
   */
  function groupSections(list) {
    return group(list).map((section) => {
      const buckets = new Map()
      for (const card of section.cards) {
        const title = card.group || '其他'
        const bucket = buckets.get(title) || []
        bucket.push(card)
        buckets.set(title, bucket)
      }
      const order = Array.isArray(section.category.groupOrder) ? section.category.groupOrder : []
      const rank = (title) => {
        const position = order.indexOf(title)
        return position === -1 ? order.length : position
      }
      const groups = []
      for (const [title, cardsInGroup] of buckets) {
        groups.push({ title, cards: cardsInGroup })
      }
      groups.sort((a, b) => rank(a.title) - rank(b.title))
      return { category: section.category, groups }
    })
  }

  function categoriesWithCounts(list) {
    const source = Array.isArray(list) ? list : cards
    return categories.map((category) => ({
      ...category,
      count: source.filter((card) => card.category === category.id).length,
    }))
  }

  /** 收集一段文字里的字面命中与拼音命中区间，合并后给 UI 画高亮。 */
  function collectHighlightRanges(text, tokens, pyField) {
    const source = String(text === undefined || text === null ? '' : text)
    const lower = normalize(source)
    const ranges = []
    for (const token of tokens) {
      let from = 0
      while (token !== '' && from <= lower.length - token.length) {
        const start = lower.indexOf(token, from)
        if (start === -1) break
        ranges.push([start, start + token.length])
        from = start + token.length
      }
    }
    if (pyField) {
      for (const token of tokens) {
        for (const range of pinyinRanges(pyField, token)) ranges.push(range)
      }
    }
    return mergeRanges(ranges)
  }

  /**
   * 一张卡片在当前查询下的高亮区间：标题（字面 + 拼音）和副标题（字面）。
   * 区间是原文下标，适配层直接切片渲染 <mark>。
   */
  function highlightCard(card, query) {
    const tokens = tokenize(query)
    if (tokens.length === 0 || !card || !card.id) return { title: [], subtitle: [] }
    const cardIndex = index.get(card.id)
    return {
      title: collectHighlightRanges(card.title, tokens, cardIndex ? cardIndex.pinyin.title : null),
      subtitle: collectHighlightRanges(card.subtitle, tokens, null),
    }
  }

  /**
   * 把卡片变成要插入的文本。
   * 卡片里存的是一个「词」而不是一段话：草稿为空时直接落地，
   * 草稿已有内容时用一个空格接上，连续点几张卡片就能拼出一句话。
   */
  function composeInsert(card, draft) {
    const prompt = card && typeof card.prompt === 'string' ? card.prompt : ''
    const current = typeof draft === 'string' ? draft : ''
    if (prompt === '') return { text: '', mode: 'empty' }
    if (current.trim() === '') return { text: prompt, mode: 'empty' }
    if (/[\n\s]$/.test(current)) return { text: prompt, mode: 'append' }
    return { text: ' ' + prompt, mode: 'append' }
  }

  function composeCopy(card) {
    return card && typeof card.prompt === 'string' ? card.prompt : ''
  }

  return {
    cards,
    categories,
    listCards,
    search,
    group,
    groupSections,
    categoriesWithCounts,
    highlightCard,
    composeInsert,
    composeCopy,
    byId(id) {
      return indexById.get(id) || null
    },
    get size() {
      return cards.length
    },
  }
}
