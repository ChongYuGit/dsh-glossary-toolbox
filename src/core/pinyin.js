/**
 * 术语工具箱 · 拼音检索（core 层，与框架无关）
 *
 * 用「字 → 读音」静态表给标题和别名建索引，支持三类输入：
 *   - 全拼：juzhongduihuakuang
 *   - 首字母：jzdht
 *   - 前缀 / 连续片段：juzhong
 * 多音字会展开成多个变体（最多 8 个），命中任一读音即可。
 * 非汉字（英文、数字、空格）原样接到全拼里，保证与原文的字符下标一一对应，
 * 这样命中拼音时能把高亮范围映射回中文字符。
 */
import { PINYIN_READINGS } from './pinyin-data.js'

const MAX_VARIANTS = 8
const ASCII_TOKEN = /^[a-z]+$/

function readingsOf(char) {
  const raw = PINYIN_READINGS[char]
  return raw ? raw.split(',') : null
}

export function isAsciiToken(token) {
  return typeof token === 'string' && ASCII_TOKEN.test(token)
}

/**
 * 给一段文字建立拼音变体。
 * 返回 { variants: [{ py, initials, chars: [{ index, start, end }] }] }，
 * chars 记录每个原文字符对应的全拼区间，用于把拼音命中范围映射回汉字。
 */
export function buildPinyin(text) {
  const source = String(text === undefined || text === null ? '' : text).toLowerCase()
  let variants = [{ py: '', initials: '', chars: [] }]
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]
    const readings = readingsOf(char)
    const options = readings || [char]
    const next = []
    for (const variant of variants) {
      for (const reading of options) {
        const piece = readings ? reading : char
        const py = variant.py + piece
        next.push({
          py: py,
          // 首字母只取汉字的声母，英文与空格不参与，避免 "chmbd" 这类尾字母干扰
          initials: variant.initials + (readings ? reading[0] : ''),
          chars: variant.chars.concat({
            index: index,
            start: variant.py.length,
            end: py.length,
            initialStart: variant.initials.length,
            initialEnd: variant.initials.length + (readings ? 1 : 0),
          }),
        })
      }
    }
    const seen = new Set()
    variants = []
    for (const candidate of next) {
      const key = candidate.py + '|' + candidate.initials
      if (seen.has(key)) continue
      seen.add(key)
      variants.push(candidate)
      if (variants.length >= MAX_VARIANTS) break
    }
  }
  return { variants: variants }
}

/** 拼音命中分值；0 表示没命中。只接受纯字母 token。 */
export function pinyinScore(pyField, token) {
  if (!pyField || !isAsciiToken(token) || token.length < 2) return 0
  let best = 0
  for (const variant of pyField.variants) {
    if (variant.py === token) best = Math.max(best, 12)
    else if (variant.initials === token) best = Math.max(best, 11)
    else if (variant.py.indexOf(token) === 0) best = Math.max(best, 8)
    else if (variant.initials.indexOf(token) === 0 && token.length >= 3) best = Math.max(best, 7)
    else if (variant.py.indexOf(token) !== -1 && token.length >= 3) best = Math.max(best, 6)
    else if (variant.initials.indexOf(token) !== -1 && token.length >= 3) best = Math.max(best, 5)
  }
  return best
}

/** 把拼音命中范围映射回原文字符区间；返回 [[start, end]]（end 不含）。 */
export function pinyinRanges(pyField, token) {
  if (!pyField || !isAsciiToken(token) || token.length < 2) return []
  const ranges = []
  const seen = new Set()
  for (const variant of pyField.variants) {
    let from = 0
    while (from <= variant.py.length - token.length) {
      const start = variant.py.indexOf(token, from)
      if (start === -1) break
      const end = start + token.length
      let first = null
      let last = null
      for (const segment of variant.chars) {
        if (segment.start < end && segment.end > start) {
          if (first === null) first = segment.index
          last = segment.index
        }
      }
      if (first !== null) {
        const key = first + ':' + (last + 1)
        if (!seen.has(key)) {
          seen.add(key)
          ranges.push([first, last + 1])
        }
      }
      from = start + 1
    }
    // 首字母命中没有连续的拼音串，按每个字的 initials 区间反查原文字符
    let initialFrom = 0
    while (initialFrom <= variant.initials.length - token.length) {
      const start = variant.initials.indexOf(token, initialFrom)
      if (start === -1) break
      const end = start + token.length
      let first = null
      let last = null
      for (const segment of variant.chars) {
        if (segment.initialStart < end && segment.initialEnd > start) {
          if (first === null) first = segment.index
          last = segment.index
        }
      }
      if (first !== null) {
        const key = first + ':' + (last + 1)
        if (!seen.has(key)) {
          seen.add(key)
          ranges.push([first, last + 1])
        }
      }
      initialFrom = start + 1
    }
  }
  return ranges
}

/** 合并重叠或相邻区间，并按起点排序。 */
export function mergeRanges(ranges) {
  if (!Array.isArray(ranges) || ranges.length === 0) return []
  const sorted = ranges
    .filter((range) => Array.isArray(range) && range.length === 2 && range[0] < range[1])
    .slice()
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const merged = []
  for (const range of sorted) {
    const last = merged[merged.length - 1]
    if (last && range[0] <= last[1]) {
      last[1] = Math.max(last[1], range[1])
    } else {
      merged.push([range[0], range[1]])
    }
  }
  return merged
}
