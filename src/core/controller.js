/**
 * 术语工具箱 · 宿主无关控制器（core 层）
 *
 * 这里定义「选一张卡片之后做什么」，并把宿主能力收敛成一个小接口：
 *
 *   host.readDraft(): string                 当前草稿（没有输入框的宿主返回空串）
 *   host.insert(text): boolean | Promise<boolean>   把文本插入当前输入框
 *   host.copy(text): void | Promise<void>    把文本写入剪贴板
 *   host.notify?(message, level)             可选的轻提示
 *
 * 任何 Agent 只要实现这 3 到 4 个方法，就能复用它；UI 完全由适配层决定。
 */
export function createPromptToolboxController(options) {
  const engine = options && options.engine
  if (!engine || typeof engine.search !== 'function') {
    throw new Error('createPromptToolboxController 需要一个 engine')
  }
  const host = (options && options.host) || {}
  const recentLimit = (options && options.recentLimit) || 6
  const recentIds = []

  function remember(cardId) {
    const existing = recentIds.indexOf(cardId)
    if (existing !== -1) recentIds.splice(existing, 1)
    recentIds.unshift(cardId)
    if (recentIds.length > recentLimit) recentIds.length = recentLimit
  }

  function readDraft() {
    try {
      const draft = typeof host.readDraft === 'function' ? host.readDraft() : ''
      return typeof draft === 'string' ? draft : ''
    } catch (error) {
      return ''
    }
  }

  async function copyText(card, text) {
    if (typeof host.copy !== 'function') {
      return { ok: false, action: 'copy', card, text, message: '宿主没有提供剪贴板能力' }
    }
    await host.copy(text)
    remember(card.id)
    if (typeof host.notify === 'function') host.notify('已复制术语', 'success')
    return { ok: true, action: 'copy', card, text, message: '已复制术语' }
  }

  /**
   * 执行一次「使用卡片」。
   * @param {string|object} cardOrId 卡片或卡片 id
   * @param {'insert'|'copy'} action 默认 insert；insert 失败时自动回退到 copy
   */
  async function choose(cardOrId, action) {
    const card = typeof cardOrId === 'string' ? engine.byId(cardOrId) : cardOrId
    if (!card) return { ok: false, action: action || 'insert', card: null, text: '', message: '找不到这张术语卡片' }

    const wanted = action === 'copy' ? 'copy' : 'insert'
    if (wanted === 'copy') {
      try {
        return await copyText(card, engine.composeCopy(card))
      } catch (error) {
        return { ok: false, action: 'copy', card, text: '', message: '复制失败：' + describe(error) }
      }
    }

    const draft = readDraft()
    const plan = engine.composeInsert(card, draft)
    if (plan.text === '') {
      return { ok: false, action: 'insert', card, text: '', message: '这张卡片没有可插入的内容' }
    }

    let inserted = false
    let insertError = null
    try {
      inserted = typeof host.insert === 'function' ? Boolean(await host.insert(plan.text, { card, draft, mode: plan.mode })) : false
    } catch (error) {
      insertError = error
    }

    if (inserted) {
      remember(card.id)
      if (typeof host.notify === 'function') host.notify('已插入到输入框', 'success')
      return { ok: true, action: 'insert', card, text: plan.text, message: '已插入到输入框' }
    }

    // 插入不可用时退回复制，让用户至少拿到文本。
    try {
      const fallback = await copyText(card, plan.text)
      return {
        ...fallback,
        fallback: true,
        message: '输入框不可用，已复制术语',
        error: insertError ? describe(insertError) : undefined,
      }
    } catch (error) {
      return { ok: false, action: 'insert', card, text: plan.text, message: '插入与复制都失败：' + describe(error) }
    }
  }

  return {
    engine,
    choose,
    search: (query, settings) => engine.search(query, settings),
    recent() {
      return recentIds.map((id) => engine.byId(id)).filter(Boolean)
    },
    clearRecent() {
      recentIds.length = 0
    },
  }
}

function describe(error) {
  if (!error) return '未知错误'
  if (typeof error === 'string') return error
  if (error instanceof Error && error.message) return error.message
  try {
    return JSON.stringify(error)
  } catch (ignored) {
    return String(error)
  }
}
