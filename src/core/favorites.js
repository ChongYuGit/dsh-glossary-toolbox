/**
 * 术语工具箱 · 收藏（core 层，与框架无关）
 *
 * 只处理「id 列表」：归一化、切换、按收藏顺序取卡片。
 * 持久化留给适配层（DSH 用 localStorage），别的 Agent 可以存数据库、文件或内存。
 */

export const FAVORITES_LIMIT = 500

/** 去重、去空白、过滤非字符串；超过上限的部分丢掉，避免 localStorage 无限膨胀。 */
export function normalizeFavoriteIds(input) {
  const source = Array.isArray(input) ? input : []
  const seen = new Set()
  const ids = []
  for (const item of source) {
    if (typeof item !== 'string') continue
    const id = item.trim()
    if (id === '' || seen.has(id)) continue
    seen.add(id)
    ids.push(id)
    if (ids.length >= FAVORITES_LIMIT) break
  }
  return ids
}

export function isFavoriteId(ids, id) {
  return normalizeFavoriteIds(ids).indexOf(id) !== -1
}

/** 新收藏放最前，取消收藏只移除该 id；不修改入参。 */
export function toggleFavoriteId(ids, id) {
  const current = normalizeFavoriteIds(ids)
  if (typeof id !== 'string' || id === '') return current
  if (current.indexOf(id) !== -1) return current.filter((item) => item !== id)
  return normalizeFavoriteIds([id].concat(current))
}

/** 按收藏顺序返回卡片；词库里不存在的 id（例如自定义术语被清空）自动跳过。 */
export function favoriteCards(cards, ids) {
  const byId = new Map()
  for (const card of Array.isArray(cards) ? cards : []) {
    if (card && typeof card.id === 'string') byId.set(card.id, card)
  }
  const output = []
  for (const id of normalizeFavoriteIds(ids)) {
    const card = byId.get(id)
    if (card) output.push(card)
  }
  return output
}
