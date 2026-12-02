/**
 * 术语工具箱 · 隐藏（core 层，与框架无关）
 *
 * 隐藏只是一串卡片 id：被隐藏的词不进入「全部」、领域、收藏和搜索结果，
 * 只出现在「隐藏」分类里。和收藏一样，持久化交给宿主适配层。
 */
export const HIDDEN_LIMIT = 500

export function normalizeHiddenIds(input) {
  if (!Array.isArray(input)) return []
  const result = []
  const seen = new Set()
  for (const id of input) {
    if (typeof id !== 'string') continue
    const value = id.trim()
    if (value === '' || seen.has(value)) continue
    seen.add(value)
    result.push(value)
    if (result.length >= HIDDEN_LIMIT) break
  }
  return result
}

export function isHiddenId(ids, id) {
  return Array.isArray(ids) && typeof id === 'string' && ids.indexOf(id) !== -1
}

/** 已隐藏则取消，否则放到最前；不修改入参。 */
export function toggleHiddenId(ids, id) {
  const current = normalizeHiddenIds(ids)
  if (typeof id !== 'string' || id.trim() === '') return current
  const value = id.trim()
  const index = current.indexOf(value)
  if (index !== -1) {
    current.splice(index, 1)
    return current
  }
  current.unshift(value)
  return current.slice(0, HIDDEN_LIMIT)
}

/** 按隐藏顺序取卡，词库里不存在的 id 自动跳过。 */
export function hiddenCards(cards, ids) {
  if (!Array.isArray(cards)) return []
  const byId = new Map()
  for (const card of cards) {
    if (card && typeof card.id === 'string') byId.set(card.id, card)
  }
  const result = []
  for (const id of normalizeHiddenIds(ids)) {
    const card = byId.get(id)
    if (card) result.push(card)
  }
  return result
}
