/**
 * 术语工具箱 · 分类可见性（core 层，与框架无关）
 *
 * 用户可以在设置里关掉某个分类。关闭后该分类的卡片不再出现在
 * 「全部」、搜索、收藏和隐藏里；设置页仍保留开关，随时可以打开。
 * 这里只存分类 id，不碰 localStorage、DOM 或 UI。
 */

export const DISABLED_CATEGORIES_LIMIT = 100

const SPECIAL_IDS = new Set(['all', 'favorites', 'hidden'])

/** 去重、过滤空值和保留分类 id，保持用户关闭的顺序。 */
export function normalizeDisabledCategories(ids) {
  if (!Array.isArray(ids)) return []
  const seen = new Set()
  const result = []
  for (const id of ids) {
    if (typeof id !== 'string') continue
    const value = id.trim()
    if (value === '' || SPECIAL_IDS.has(value) || seen.has(value)) continue
    seen.add(value)
    result.push(value)
    if (result.length >= DISABLED_CATEGORIES_LIMIT) break
  }
  return result
}

export function isCategoryDisabled(ids, id) {
  if (typeof id !== 'string' || !Array.isArray(ids)) return false
  return ids.indexOf(id) !== -1
}

export function toggleDisabledCategoryId(ids, id) {
  const current = normalizeDisabledCategories(ids)
  if (isCategoryDisabled(current, id)) {
    return current.filter((value) => value !== id)
  }
  return normalizeDisabledCategories([id].concat(current))
}

/** 关闭分类后过滤卡片；没有关闭任何分类时直接返回原数组。 */
export function filterCardsByCategories(cards, ids) {
  if (!Array.isArray(cards)) return []
  const disabled = normalizeDisabledCategories(ids)
  if (disabled.length === 0) return cards
  return cards.filter((card) => !isCategoryDisabled(disabled, card && card.category))
}
