/**
 * 术语工具箱 · DSH 适配层（浏览器半）
 *
 * 这一层只做「把 core 接到 DSH 上」的事：
 *   - 在 conversation.input.left 注册一个入口按钮
 *   - 用 createPortal 把面板挂到 document.body（composer 会把浮层裁掉）
 *   - 把 InputActions 翻译成 core 需要的 host.insert / host.copy / host.readDraft
 *
 * core 不认识 React，也不认识 DSH；本文件之外的部分换一个 Agent 照样能用。
 */
export function createDshClient(deps) {
  const React = deps && deps.React
  const ReactDOM = deps && deps.ReactDOM
  const styles = (deps && deps.styles) || ''
  if (!React) throw new Error('[术语工具箱] 缺少 React')
  if (!ReactDOM) throw new Error('[术语工具箱] 缺少 ReactDOM')
  const h = React.createElement

  const SLOT = 'conversation.input.left'
  const PLUGIN_ID = 'dsh-glossary-toolbox'
  const STYLE_ID = 'dshpt-styles'
  const POPOVER_WIDTH = 320
  const HOVER_DELAY_DEFAULT = 160
  const HOVER_DELAY_MIN = 0
  const HOVER_DELAY_MAX = 600
  const HOVER_DELAY_STEP = 20
  const HOVER_DELAY_KEY = 'dshpt:hover-delay'
  const CUSTOM_TERMS_KEY = 'dshpt:custom-terms'
  const FAVORITES_KEY = 'dshpt:favorites'
  const HIDDEN_KEY = 'dshpt:hidden'
  const DISABLED_CATEGORIES_KEY = 'dshpt:disabled-categories'
  // 面板打开时先只挂首屏卡片，其余按帧补齐，避免全部卡片在点击瞬间同步渲染造成卡顿。
  const CARD_RENDER_INITIAL = 60
  const CARD_RENDER_BATCH = 60

  // 只保留前 limit 张卡，但保留分组、分类和完整计数；剩余卡片由 Panel 的空闲分片继续挂载。
  function limitSections(sections, limit) {
    let remaining = limit
    const limited = []
    for (let i = 0; i < sections.length; i += 1) {
      if (remaining <= 0) break
      const section = sections[i]
      const groups = []
      for (let j = 0; j < section.groups.length; j += 1) {
        if (remaining <= 0) break
        const group = section.groups[j]
        const cards = group.cards.slice(0, remaining)
        if (cards.length === 0) continue
        groups.push({ title: group.title, cards: cards, total: group.cards.length })
        remaining -= cards.length
      }
      if (groups.length === 0) continue
      const total = section.groups.reduce(function (sum, group) {
        return sum + group.cards.length
      }, 0)
      limited.push({ category: section.category, groups: groups, total: total })
    }
    return limited
  }

  function readHoverDelay() {
    if (typeof window === 'undefined') return HOVER_DELAY_DEFAULT
    try {
      const raw = window.localStorage.getItem(HOVER_DELAY_KEY)
      if (raw === null || raw === '') return HOVER_DELAY_DEFAULT
      const value = Number(raw)
      if (!Number.isFinite(value)) return HOVER_DELAY_DEFAULT
      return Math.min(HOVER_DELAY_MAX, Math.max(HOVER_DELAY_MIN, Math.round(value)))
    } catch (error) {
      return HOVER_DELAY_DEFAULT
    }
  }

  function writeHoverDelay(value) {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(HOVER_DELAY_KEY, String(value))
    } catch (error) {
      // 隐私模式等场景写不进去就只影响下次打开，不打扰用户
    }
  }

  function readCustomTerms() {
    if (typeof window === 'undefined') return []
    try {
      const raw = window.localStorage.getItem(CUSTOM_TERMS_KEY)
      if (raw === null || raw === '') return []
      return parseCustomTerms(raw).cards
    } catch (error) {
      return []
    }
  }

  function writeCustomTerms(cards) {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(CUSTOM_TERMS_KEY, JSON.stringify(cards))
    } catch (error) {
      // 写不进去只影响下次打开，不打扰用户
    }
  }

  function readFavorites() {
    if (typeof window === 'undefined') return []
    try {
      const raw = window.localStorage.getItem(FAVORITES_KEY)
      if (raw === null || raw === '') return []
      return normalizeFavoriteIds(JSON.parse(raw))
    } catch (error) {
      return []
    }
  }

  function writeFavorites(ids) {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(normalizeFavoriteIds(ids)))
    } catch (error) {
      // 写不进去只影响下次打开，不打扰用户
    }
  }

  function readHidden() {
    if (typeof window === 'undefined') return []
    try {
      const raw = window.localStorage.getItem(HIDDEN_KEY)
      if (raw === null || raw === '') return []
      return normalizeHiddenIds(JSON.parse(raw))
    } catch (error) {
      return []
    }
  }

  function writeHidden(ids) {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(HIDDEN_KEY, JSON.stringify(normalizeHiddenIds(ids)))
    } catch (error) {
      // 写不进去只影响下次打开，不打扰用户
    }
  }

  function readDisabledCategories() {
    if (typeof window === 'undefined') return []
    try {
      const raw = window.localStorage.getItem(DISABLED_CATEGORIES_KEY)
      if (raw === null || raw === '') return []
      return normalizeDisabledCategories(JSON.parse(raw))
    } catch (error) {
      return []
    }
  }

  function writeDisabledCategories(ids) {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(DISABLED_CATEGORIES_KEY, JSON.stringify(normalizeDisabledCategories(ids)))
    } catch (error) {
      // 写不进去只影响下次打开，不打扰用户
    }
  }

  function buildEngine(customCards) {
    const categories = customCards.length > 0 ? CATEGORIES.concat([CUSTOM_CATEGORY]) : CATEGORIES
    return createPromptEngine({ cards: PROMPT_CARDS.concat(customCards), categories: categories })
  }

  const selectDraft = function (state) {
    return state && typeof state.draft === 'string' ? state.draft : ''
  }

  function svg(props, children) {
    return h('svg', {
      viewBox: '0 0 16 16',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.4,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': 'true',
      focusable: 'false',
      ...props,
    }, children)
  }

  const ICONS = {
    grid: svg({ className: 'dshpt-trigger-icon' }, [
      h('rect', { key: 'a', x: 2.2, y: 2.2, width: 4.7, height: 4.7, rx: 1.3 }),
      h('rect', { key: 'b', x: 9.1, y: 2.2, width: 4.7, height: 4.7, rx: 1.3 }),
      h('rect', { key: 'c', x: 2.2, y: 9.1, width: 4.7, height: 4.7, rx: 1.3 }),
      h('rect', { key: 'd', x: 9.1, y: 9.1, width: 4.7, height: 4.7, rx: 1.3 }),
    ]),
    copy: svg({ style: { width: 13, height: 13 } }, [
      h('rect', { key: 'a', x: 5.6, y: 5.6, width: 8, height: 8, rx: 1.8 }),
      h('path', { key: 'b', d: 'M10.4 5.4V4a1.8 1.8 0 0 0-1.8-1.8H4A1.8 1.8 0 0 0 2.2 4v4.6A1.8 1.8 0 0 0 4 10.4h1.4' }),
    ]),
    star: svg({ style: { width: 13, height: 13 } }, [
      h('path', { key: 'a', d: 'M8 2.4l1.66 3.36 3.71.54-2.68 2.61.63 3.69L8 10.86l-3.32 1.74.63-3.69-2.68-2.61 3.71-.54z' }),
    ]),
    starFilled: svg({ style: { width: 13, height: 13 } }, [
      h('path', { key: 'a', d: 'M8 2.4l1.66 3.36 3.71.54-2.68 2.61.63 3.69L8 10.86l-3.32 1.74.63-3.69-2.68-2.61 3.71-.54z', fill: 'currentColor' }),
    ]),
    // 眼睛：可见卡片上的「藏起来」
    hide: svg({ style: { width: 13, height: 13 } }, [
      h('path', { key: 'a', d: 'M1 8s2.6-4.4 7-4.4S15 8 15 8s-2.6 4.4-7 4.4S1 8 1 8z' }),
      h('circle', { key: 'b', cx: 8, cy: 8, r: 2.1 }),
      h('path', { key: 'c', d: 'M2.4 2.4l11.2 11.2' }),
    ]),
    // 睁眼：隐藏分类里的「取消隐藏」
    show: svg({ style: { width: 13, height: 13 } }, [
      h('path', { key: 'a', d: 'M1 8s2.6-4.4 7-4.4S15 8 15 8s-2.6 4.4-7 4.4S1 8 1 8z' }),
      h('circle', { key: 'b', cx: 8, cy: 8, r: 2.1 }),
    ]),
    close: svg({ style: { width: 14, height: 14 } }, [
      h('path', { key: 'a', d: 'M4 4l8 8M12 4l-8 8' }),
    ]),
    // 真正的齿轮轮廓（lucide 的 settings 路径，24 视口），比「太阳」更像设置
    settings: svg({ viewBox: '0 0 24 24', strokeWidth: 1.7, style: { width: 15, height: 15 } }, [
      h('path', { key: 'a', d: 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z' }),
      h('circle', { key: 'b', cx: 12, cy: 12, r: 3 }),
    ]),
  }

  function ensureStyle() {
    if (styles === '' || typeof document === 'undefined') return
    const existing = document.getElementById(STYLE_ID)
    if (existing) {
      // HMR 换掉客户端模块时样式节点还在；内容变了要同步，否则旧样式会一直生效
      if (existing.textContent !== styles) existing.textContent = styles
      return
    }
    const node = document.createElement('style')
    node.id = STYLE_ID
    node.textContent = styles
    document.head.appendChild(node)
  }

  async function copyText(text) {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text)
        return
      } catch (error) {
        // 某些内嵌浏览器没有剪贴板权限，退回到 execCommand
      }
    }
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', 'readonly')
    area.style.position = 'fixed'
    area.style.top = '-1000px'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch (error) {
      ok = false
    }
    document.body.removeChild(area)
    if (!ok) throw new Error('剪贴板不可用')
  }

  /**
   * 往 DSH 输入框里插文本。
   * 首选 revision-guarded 的 insertText（失败时重试一次，拿新的 span）；
   * 只有宿主完全没有这套 API 时才退回 setDraft 整体替换。
   */
  function insertText(actions, text, currentDraft) {
    if (!actions || typeof text !== 'string' || text === '') return false
    if (typeof actions.insertText === 'function' && typeof actions.captureInsertion === 'function') {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const span = actions.captureInsertion()
          if (span && actions.insertText(text, span)) return true
        } catch (error) {
          break
        }
      }
      return false
    }
    if (typeof actions.setDraft === 'function') {
      const base = typeof currentDraft === 'string' ? currentDraft : ''
      try {
        actions.setDraft(base + text)
        if (typeof actions.persistDraft === 'function') actions.persistDraft()
        return true
      } catch (error) {
        return false
      }
    }
    return false
  }

  function calcLayout(anchor) {
    const viewportHeight = (typeof window !== 'undefined' ? window.innerHeight : 800) || 800
    const rect = anchor && typeof anchor.getBoundingClientRect === 'function' ? anchor.getBoundingClientRect() : null
    const anchorTop = rect && rect.top > 0 ? rect.top : viewportHeight - 150
    const bottom = Math.max(12, viewportHeight - anchorTop + 10)
    const available = Math.max(240, viewportHeight - bottom - 16)
    return { bottom: bottom, height: Math.min(600, available) }
  }

  /** 把 engine.highlightCard 给出的字符区间渲染成 <mark>，其余部分原样保留。 */
  function renderHighlighted(text, ranges) {
    const source = String(text === undefined || text === null ? '' : text)
    if (!Array.isArray(ranges) || ranges.length === 0) return source
    const parts = []
    let cursor = 0
    ranges.forEach(function (range, index) {
      const start = Math.max(0, Math.min(source.length, range[0]))
      const end = Math.max(start, Math.min(source.length, range[1]))
      if (start > cursor) parts.push(source.slice(cursor, start))
      if (end > start) {
        parts.push(h('mark', { className: 'dshpt-mark', key: 'mark-' + index }, source.slice(start, end)))
      }
      cursor = Math.max(cursor, end)
    })
    if (cursor < source.length) parts.push(source.slice(cursor))
    return parts
  }

  function Card(props) {
    const card = props.card
      const highlight = typeof props.highlightCard === 'function' ? props.highlightCard(card) : null
    return h('div', {
      className: 'dshpt-card',
      'data-dshpt-card': card.id,
      role: 'button',
      tabIndex: 0,
      'aria-label': card.title + '：' + card.intro,
      onClick(event) {
        const target = event.target
        if (target && target.closest && (target.closest('.dshpt-card-copy') || target.closest('.dshpt-card-favorite') || target.closest('.dshpt-card-hide'))) return
        props.onActivate(card, event)
      },
      onKeyDown(event) {
        if ((event.key === 'f' || event.key === 'F') && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault()
          if (props.onToggleFavorite) props.onToggleFavorite(card)
          return
        }
        if ((event.key === 'h' || event.key === 'H') && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault()
          if (props.onToggleHidden) props.onToggleHidden(card)
          return
        }
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
          event.preventDefault()
          props.onActivate(card, event)
          return
        }
        if (props.onNavigate) props.onNavigate(event, event.currentTarget)
      },
      onMouseEnter(event) {
        props.onHover(card, event.currentTarget)
      },
      onMouseLeave() {
        props.onHover(null)
      },
      onFocus(event) {
        props.onHover(card, event.currentTarget)
      },
      onBlur() {
        props.onHover(null)
      },
    },
      h('div', { className: 'dshpt-card-title' },
        highlight ? renderHighlighted(card.title, highlight.title) : card.title
      ),
      h('div', { className: 'dshpt-card-subtitle' },
        highlight ? renderHighlighted(card.subtitle, highlight.subtitle) : card.subtitle
      ),
      h('div', { className: 'dshpt-card-tags' }, card.tags.slice(0, 3).map(function (tag, index) {
        return h('span', { className: 'dshpt-tag', key: tag + index }, tag)
      })),
      h('button', {
        type: 'button',
        className: 'dshpt-card-hide' + (props.hidden ? ' dshpt-card-hide-on' : ''),
        title: props.hidden ? '取消隐藏（H）' : '隐藏（H）',
        'aria-label': (props.hidden ? '取消隐藏「' : '隐藏「') + card.title + '」',
        'aria-pressed': props.hidden ? 'true' : 'false',
        tabIndex: -1,
        onClick(event) {
          event.stopPropagation()
          event.preventDefault()
          if (props.onToggleHidden) props.onToggleHidden(card)
        },
      }, props.hidden ? ICONS.show : ICONS.hide),
      h('button', {
        type: 'button',
        className: 'dshpt-card-favorite' + (props.favorite ? ' dshpt-card-favorite-on' : ''),
        title: props.favorite ? '取消收藏（F）' : '收藏（F）',
        'aria-label': (props.favorite ? '取消收藏「' : '收藏「') + card.title + '」',
        'aria-pressed': props.favorite ? 'true' : 'false',
        tabIndex: -1,
        onClick(event) {
          event.stopPropagation()
          event.preventDefault()
          if (props.onToggleFavorite) props.onToggleFavorite(card)
        },
      }, props.favorite ? ICONS.starFilled : ICONS.star),
      h('button', {
        type: 'button',
        className: 'dshpt-card-copy',
        title: '复制术语',
        'aria-label': '复制「' + card.title + '」',
        tabIndex: -1,
        onClick(event) {
          event.stopPropagation()
          event.preventDefault()
          props.onCopy(card)
        },
      }, ICONS.copy)
    )
  }

  function Panel(props) {
    const controller = props.controller
    const engine = props.engine
    const customCards = props.customCards || []
    const favorites = props.favorites || []
    const hidden = props.hidden || []
    const disabledCategories = props.disabledCategories || []
    const [query, setQuery] = React.useState('')
    const [categoryId, setCategoryId] = React.useState('all')
    const [layout, setLayout] = React.useState(function () {
      return calcLayout(props.anchorRef.current)
    })
    const [hover, setHover] = React.useState(null)
    const [toast, setToast] = React.useState(null)
    const searchRef = React.useRef(null)
    const bodyRef = React.useRef(null)
    const toastTimer = React.useRef(null)
    const hoverTimer = React.useRef(null)
    const settingsRef = React.useRef(null)
    const fileRef = React.useRef(null)
    const [hoverDelay, setHoverDelay] = React.useState(readHoverDelay)
    const [settingsOpen, setSettingsOpen] = React.useState(false)
    const [renderLimit, setRenderLimit] = React.useState(CARD_RENDER_INITIAL)

    React.useEffect(function () {
      if (!settingsOpen) return undefined
      function onPointerDown(event) {
        if (settingsRef.current && settingsRef.current.contains(event.target)) return
        setSettingsOpen(false)
      }
      document.addEventListener('pointerdown', onPointerDown, true)
      return function () {
        document.removeEventListener('pointerdown', onPointerDown, true)
      }
    }, [settingsOpen])

    // 鼠标划过一排卡片时不要每张都弹气泡：停住 hoverDelay 毫秒才出现，移开立即收回
    function clearHover() {
      if (hoverTimer.current) {
        clearTimeout(hoverTimer.current)
        hoverTimer.current = null
      }
      setHover(null)
    }

    function hoverCard(card, node) {
      if (hoverTimer.current) {
        clearTimeout(hoverTimer.current)
        hoverTimer.current = null
      }
      if (!card || !node) {
        setHover(null)
        return
      }
      if (hoverDelay <= 0) {
        setHover({ card: card, rect: node.getBoundingClientRect() })
        return
      }
      hoverTimer.current = setTimeout(function () {
        hoverTimer.current = null
        setHover({ card: card, rect: node.getBoundingClientRect() })
      }, hoverDelay)
    }

    ensureStyle()

    React.useEffect(function () {
      const node = searchRef.current
      if (node && typeof node.focus === 'function') node.focus()
      return function () {
        if (toastTimer.current) clearTimeout(toastTimer.current)
        if (hoverTimer.current) clearTimeout(hoverTimer.current)
      }
    }, [])

    // 卡片可能因为搜索、切换领域、收藏/隐藏、导入自定义术语而整批消失；
    // 这时不会有 mouseleave，必须主动收气泡，否则它会停在一个已不存在的位置。
    React.useEffect(function () {
      clearHover()
    }, [query, categoryId, hidden, favorites, customCards])

    React.useEffect(function () {
      function relayout() {
        setLayout(calcLayout(props.anchorRef.current))
        clearHover()
      }
      window.addEventListener('resize', relayout)
      return function () {
        window.removeEventListener('resize', relayout)
      }
    }, [])

    React.useEffect(function () {
      if (!toast) return undefined
      toastTimer.current = setTimeout(function () {
        setToast(null)
      }, 1800)
      return function () {
        if (toastTimer.current) clearTimeout(toastTimer.current)
      }
    }, [toast])

    React.useEffect(function () {
      function onKeyDown(event) {
        if (event.key === 'Escape') {
          event.stopPropagation()
          if (settingsOpen) {
            setSettingsOpen(false)
            return
          }
          props.onClose()
        }
      }
      window.addEventListener('keydown', onKeyDown, true)
      return function () {
        window.removeEventListener('keydown', onKeyDown, true)
      }
    }, [settingsOpen])

    const visibleCards = React.useMemo(function () {
      return filterCardsByCategories(engine.listCards().filter(function (card) {
        return !isHiddenId(hidden, card.id)
      }), disabledCategories)
    }, [engine, hidden, disabledCategories])

    const results = React.useMemo(function () {
      if (categoryId === 'hidden') {
        return filterCardsByCategories(hiddenCards(engine.search(query, { limit: 2000 }), hidden), disabledCategories)
      }
      if (categoryId === 'favorites') {
        return filterCardsByCategories(favoriteCards(engine.search(query, { limit: 2000 }), favorites).filter(function (card) {
          return !isHiddenId(hidden, card.id)
        }), disabledCategories)
      }
      return filterCardsByCategories(engine.search(query, { categoryId: categoryId }).filter(function (card) {
        return !isHiddenId(hidden, card.id)
      }), disabledCategories)
    }, [engine, query, categoryId, favorites, hidden, disabledCategories])

    const sections = React.useMemo(function () {
      return engine.groupSections(results)
    }, [engine, results])

    const recent = React.useMemo(function () {
      if (query !== '' || categoryId !== 'all') return []
      return filterCardsByCategories(controller.recent().filter(function (card) {
        return !isHiddenId(hidden, card.id)
      }), disabledCategories)
    }, [query, categoryId, toast, results, hidden, disabledCategories])

    const favoriteList = React.useMemo(function () {
      return filterCardsByCategories(favoriteCards(engine.listCards(), favorites).filter(function (card) {
        return !isHiddenId(hidden, card.id)
      }), disabledCategories)
    }, [engine, favorites, hidden, disabledCategories])

    React.useEffect(function () {
      if (categoryId === 'hidden' && hidden.length === 0) {
        setCategoryId('all')
        return
      }
      if (categoryId === 'all' || categoryId === 'favorites' || categoryId === 'hidden') return
      if (isCategoryDisabled(disabledCategories, categoryId)) {
        setCategoryId('all')
        return
      }
      const exists = engine.categories.some(function (category) {
        return category.id === categoryId
      })
      if (!exists) setCategoryId('all')
    }, [categoryId, hidden.length, disabledCategories, engine])

    const showFavoriteSection = query === '' && categoryId === 'all' && favoriteList.length > 0

    // 搜索词或分类变化时从首屏预算重新开始；单次渲染里先用 CARD_RENDER_INITIAL，
    // 避免旧的大预算（例如已经补到全量）在新查询下又同步渲染一遍。
    const renderScope = query + '\u0000' + categoryId
    const renderScopeRef = React.useRef(renderScope)
    const scopeChanged = renderScopeRef.current !== renderScope
    const effectiveRenderLimit = scopeChanged ? CARD_RENDER_INITIAL : renderLimit
    const totalCardsToRender = Math.max(results.length, favoriteList.length, recent.length)
    const limitedSections = React.useMemo(function () {
      return limitSections(sections, effectiveRenderLimit)
    }, [sections, effectiveRenderLimit])

    React.useEffect(function () {
      if (renderScopeRef.current === renderScope) return
      renderScopeRef.current = renderScope
      setRenderLimit(CARD_RENDER_INITIAL)
    }, [renderScope])

    React.useEffect(function () {
      if (effectiveRenderLimit >= totalCardsToRender) return undefined
      const timer = setTimeout(function () {
        setRenderLimit(function (value) {
          const base = Math.max(value, effectiveRenderLimit)
          return Math.min(totalCardsToRender, base + CARD_RENDER_BATCH)
        })
      }, 16)
      return function () {
        clearTimeout(timer)
      }
    }, [effectiveRenderLimit, totalCardsToRender])

    function showToast(message) {
      setToast(message)
    }

    function toggleFavorite(card) {
      const wasFavorite = isFavoriteId(favorites, card.id)
      // 取消收藏后「收藏」区里的这张卡会消失，先收气泡
      if (wasFavorite) clearHover()
      props.onToggleFavorite(card.id)
      showToast(wasFavorite ? '已取消收藏：' + card.title : '已收藏：' + card.title)
    }

    function toggleHidden(card) {
      const wasHidden = isHiddenId(hidden, card.id)
      // 卡片马上会从当前列表消失，不能等 mouseleave
      clearHover()
      if (props.onToggleHidden) props.onToggleHidden(card.id)
      showToast(wasHidden ? '已取消隐藏：' + card.title : '已隐藏：' + card.title + '（在「隐藏」分类找回）')
    }

    function toggleCategoryVisibility(id) {
      const willDisable = !isCategoryDisabled(disabledCategories, id)
      // 正在看的分类被关掉时立刻回到「全部」，避免中间出现一帧空列表
      if (willDisable && categoryId === id) setCategoryId('all')
      clearHover()
      if (props.onToggleDisabledCategory) props.onToggleDisabledCategory(id)
    }

    async function activate(card, action) {
      const modifier = action === 'copy'
      const result = await controller.choose(card, modifier ? 'copy' : 'insert')
      showToast(result && result.message ? result.message : '操作完成')
      if (result && result.ok && (modifier === false || result.fallback)) {
        setTimeout(function () {
          props.onClose()
        }, 220)
      }
    }

    function mergeCustomCards(next) {
      const byId = new Map()
      customCards.forEach(function (card) { byId.set(card.id, card) })
      next.forEach(function (card) { byId.set(card.id, card) })
      return Array.from(byId.values())
    }

    async function importCustomFile(event) {
      const file = event.target && event.target.files ? event.target.files[0] : null
      if (event.target) event.target.value = ''
      if (!file) return
      let text = ''
      try {
        text = typeof file.text === 'function' ? await file.text() : await new Promise(function (resolve, reject) {
          const reader = new FileReader()
          reader.onload = function () { resolve(String(reader.result || '')) }
          reader.onerror = function () { reject(reader.error) }
          reader.readAsText(file)
        })
      } catch (error) {
        showToast('读取文件失败')
        return
      }
      const parsed = parseCustomTerms(text)
      if (parsed.cards.length === 0) {
        showToast(parsed.errors[0] ? '导入失败：' + parsed.errors[0] : '文件里没有术语')
        return
      }
      props.onCustomChange(mergeCustomCards(parsed.cards))
      showToast(parsed.errors.length > 0
        ? '已导入 ' + parsed.cards.length + ' 条，跳过 ' + parsed.errors.length + ' 条'
        : '已导入 ' + parsed.cards.length + ' 条术语')
    }

    function copyTemplate() {
      copyText(CUSTOM_TERMS_TEMPLATE).then(function () {
        showToast('模板已复制，改完再导入')
      }).catch(function () {
        showToast('复制模板失败')
      })
    }

    function clearCustom() {
      if (customCards.length === 0) return
      if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
        const ok = window.confirm('清空本机导入的 ' + customCards.length + ' 条自定义术语？')
        if (!ok) return
      }
      clearHover()
      props.onCustomChange([])
      showToast('已清空自定义术语')
    }

    function navigate(event, current) {
      const grid = current.parentElement
      if (!grid) return
      const nodes = Array.prototype.slice.call(grid.querySelectorAll('[data-dshpt-card]'))
      const index = nodes.indexOf(current)
      if (index === -1) return
      let next = null
      if (event.key === 'ArrowRight') next = nodes[index + 1] || null
      else if (event.key === 'ArrowLeft') next = nodes[index - 1] || null
      else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const row = nodes.filter(function (node) {
          return node.offsetTop === current.offsetTop
        })
        const step = Math.max(1, row.length)
        next = nodes[index + (event.key === 'ArrowDown' ? step : -step)] || null
      } else {
        return
      }
      if (next) {
        event.preventDefault()
        next.focus()
      }
    }

    function renderPopover() {
      if (!hover || !hover.rect) return null
      const rect = hover.rect
      const viewportWidth = window.innerWidth || 1200
      const viewportHeight = window.innerHeight || 800
      const width = Math.min(POPOVER_WIDTH, viewportWidth - 24)
      let left = rect.left + rect.width / 2 - width / 2
      left = Math.max(12, Math.min(left, viewportWidth - width - 12))
      // fixed 定位、锚在卡片而不是鼠标：上方空间够就贴卡片上沿 8px，否则贴下沿
      const style = { left: left, width: width }
      if (rect.top > 240) style.bottom = Math.max(8, viewportHeight - rect.top + 8)
      else style.top = Math.min(rect.bottom + 8, viewportHeight - 120)
      const card = hover.card
      const isVibeDict = card.href.indexOf('vibedict.dev') !== -1
      const isVcd = card.href.indexOf('vibecodingdictionary.com') !== -1
      const isOfficialDocs = /dev\.epicgames\.com|docs\.godotengine\.org|docs\.unity3d\.com/.test(card.href)
      return h('div', { className: 'dshpt-popover', style: style, role: 'tooltip' },
        h('h3', { className: 'dshpt-popover-title' }, card.title),
        h('div', { className: 'dshpt-popover-en', style: { fontSize: '12px', color: '#8a8f98', marginTop: '2px' } }, card.subtitle),
        card.group
          ? h('div', { className: 'dshpt-popover-group', style: { fontSize: '12px', color: '#8a8f98', marginTop: '6px' } }, '分组 · ' + card.group)
          : null,
        h('p', { className: 'dshpt-popover-intro' }, card.intro),
        card.aliases && card.aliases.length
          ? h('div', { className: 'dshpt-popover-aliases', style: { marginTop: '8px' } },
              h('span', { style: { fontSize: '12px', color: '#8a8f98', marginRight: '6px' } }, '也叫'),
              card.aliases.map(function (alias, index) {
                return h('span', { className: 'dshpt-tag', key: 'alias-' + index, style: { marginRight: '4px' } }, alias)
              })
            )
          : null,
        h('div', { className: 'dshpt-popover-prompt' },
          h('span', { className: 'dshpt-popover-prompt-label' }, '插入'),
          h('span', { className: 'dshpt-popover-prompt-text' }, card.prompt)
        ),
        card.href
          ? h('a', {
              className: 'dshpt-popover-link',
              href: card.href,
              target: '_blank',
              rel: 'noreferrer noopener',
              style: { fontSize: '12px', color: 'var(--dshpt-accent-ink)', textDecoration: 'none', display: 'inline-block', marginTop: '8px' },
              onClick: function (event) { event.stopPropagation() },
            }, isVibeDict ? '在 Vibe词典 查看 ↗' : isVcd ? '在 Vibe Coding Dictionary 查看 ↗' : isOfficialDocs ? '查看官方文档 ↗' : '查看参考文章 ↗')
          : null,
        h('div', { className: 'dshpt-popover-tags' }, card.tags.map(function (tag, index) {
          return h('span', { className: 'dshpt-tag', key: tag + index }, tag)
        })),
        h('div', { className: 'dshpt-popover-foot' }, '点击插入到输入框 · 按住 Shift 点击复制')
      )
    }

    function renderSettings() {
      if (!settingsOpen) return null
      return h('div', { className: 'dshpt-settings', role: 'group', 'aria-label': '悬浮设置' },
        h('div', { className: 'dshpt-settings-title' }, '悬浮气泡延迟'),
        h('div', { className: 'dshpt-settings-row' },
          h('input', {
            className: 'dshpt-range',
            type: 'range',
            min: HOVER_DELAY_MIN,
            max: HOVER_DELAY_MAX,
            step: HOVER_DELAY_STEP,
            value: hoverDelay,
            'aria-label': '悬浮气泡延迟（毫秒）',
            onChange: function (event) {
              const next = Number(event.target.value)
              setHoverDelay(next)
              writeHoverDelay(next)
              clearHover()
            },
          }),
          h('span', { className: 'dshpt-settings-value' }, hoverDelay === 0 ? '立即' : hoverDelay + ' ms')
        ),
        h('div', { className: 'dshpt-settings-hint' }, '鼠标在卡片上停留这么久才浮出气泡，0 表示立即显示。设置会记在本机。'),
        h('div', { className: 'dshpt-settings-divider' }),
        h('div', { className: 'dshpt-settings-title' }, '分类显示'),
        h('div', { className: 'dshpt-settings-hint' }, '关掉的分类会从胶囊、搜索、收藏和隐藏里一起隐藏；随时可以重新打开。'),
        h('div', { className: 'dshpt-settings-categories' }, engine.categoriesWithCounts(engine.listCards()).map(function (category) {
          const visible = !isCategoryDisabled(disabledCategories, category.id)
          return h('label', { className: 'dshpt-settings-category', key: category.id },
            h('input', {
              type: 'checkbox',
              checked: visible,
              onChange: function () {
                toggleCategoryVisibility(category.id)
              },
            }),
            h('span', { className: 'dshpt-settings-category-title' }, (category.icon ? category.icon + ' ' : '') + category.title),
            h('span', { className: 'dshpt-settings-category-count' }, String(category.count))
          )
        })),
        h('div', { className: 'dshpt-settings-divider' }),
        h('div', { className: 'dshpt-settings-title' }, '自定义术语'),
        h('div', { className: 'dshpt-settings-hint' },
          customCards.length > 0
            ? '已导入 ' + customCards.length + ' 条，只存在这台机器。重新导入同名术语会覆盖。'
            : '内置词库随插件版本更新；把自己的术语写成 JSON 导入，不用等发版。'
        ),
        h('div', { className: 'dshpt-settings-actions' },
          h('button', {
            type: 'button',
            className: 'dshpt-settings-button dshpt-settings-button-primary',
            onClick: function () { if (fileRef.current) fileRef.current.click() },
          }, '导入 JSON…'),
          h('button', {
            type: 'button',
            className: 'dshpt-settings-button',
            onClick: copyTemplate,
          }, '复制模板'),
          h('button', {
            type: 'button',
            className: 'dshpt-settings-button',
            disabled: customCards.length === 0,
            onClick: clearCustom,
          }, '清空')
        ),
        h('input', {
          ref: fileRef,
          type: 'file',
          accept: '.json,application/json',
          style: { display: 'none' },
          onChange: importCustomFile,
        })
      )
    }

    function cardHighlight(card) {
      if (query === '') return null
      return engine.highlightCard(card, query)
    }

    const visibleFavoriteCount = favoriteList.length
    const hiddenCount = filterCardsByCategories(hiddenCards(engine.listCards(), hidden), disabledCategories).length
    const chips = [
      { id: 'all', title: '全部', count: visibleCards.length },
      { id: 'favorites', title: '★ 收藏', count: visibleFavoriteCount },
    ]
      .concat(engine.categoriesWithCounts(visibleCards).filter(function (category) {
        return !isCategoryDisabled(disabledCategories, category.id)
      }))
      .concat(hiddenCount > 0 ? [{ id: 'hidden', title: '隐藏', count: hiddenCount }] : [])

    return h(React.Fragment, null,
      h('div', { className: 'dshpt-backdrop', onClick: props.onClose }),
      h('div', {
        className: 'dshpt-panel',
        style: { bottom: layout.bottom + 'px', height: layout.height + 'px' },
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': '术语工具箱',
        onScroll: clearHover,
      },
        h('div', { className: 'dshpt-header' },
          h('div', { className: 'dshpt-heading' },
            h('span', { className: 'dshpt-heading-icon' }, ICONS.grid),
            h('h2', { className: 'dshpt-heading-title' }, '术语工具箱'),
            h('span', { className: 'dshpt-heading-meta' }, visibleCards.length + ' 张卡片')
          ),
          h('div', { className: 'dshpt-header-spacer' }),
          h('div', { className: 'dshpt-settings-anchor', ref: settingsRef },
            h('button', {
              type: 'button',
              className: 'dshpt-icon-button' + (settingsOpen ? ' dshpt-icon-button-active' : ''),
              title: '设置',
              'aria-label': '设置',
              'aria-expanded': settingsOpen ? 'true' : 'false',
              onClick: function () {
                clearHover()
                setSettingsOpen(function (open) { return !open })
              },
            }, ICONS.settings),
            renderSettings()
          ),
          h('button', {
            type: 'button',
            className: 'dshpt-icon-button',
            title: '关闭（Esc）',
            'aria-label': '关闭术语工具箱',
            onClick: props.onClose,
          }, ICONS.close)
        ),
        h('div', { className: 'dshpt-search-row' },
          h('input', {
            ref: searchRef,
            className: 'dshpt-search',
            type: 'search',
            value: query,
            placeholder: '搜索：对话框、Drawer、dhk、duihuakuang…',
            'aria-label': '搜索术语',
            onChange: function (event) {
              setQuery(event.target.value)
            },
            onKeyDown: function (event) {
              if (event.key === 'ArrowDown' && bodyRef.current) {
                const first = bodyRef.current.querySelector('[data-dshpt-card]')
                if (first) {
                  event.preventDefault()
                  first.focus()
                }
              }
            },
          })
        ),
        h('div', { className: 'dshpt-chips', role: 'tablist' }, chips.map(function (chip) {
          return h('button', {
            key: chip.id,
            type: 'button',
            className: 'dshpt-chip',
            role: 'tab',
            'aria-selected': categoryId === chip.id ? 'true' : 'false',
            onClick: function () {
              setCategoryId(chip.id)
            },
          },
            h('span', null, chip.title),
            h('span', { className: 'dshpt-chip-count' }, String(chip.count))
          )
        })),
        h('div', { className: 'dshpt-body', ref: bodyRef, onScroll: clearHover },
          results.length === 0
            ? h('div', { className: 'dshpt-empty' },
                h('div', { className: 'dshpt-empty-title' },
                  categoryId === 'hidden'
                    ? '还没有隐藏的术语'
                    : categoryId === 'favorites' && favorites.length === 0 ? '还没有收藏的术语' : '没有匹配的术语'
                ),
                h('div', { className: 'dshpt-empty-hint' },
                  categoryId === 'hidden'
                    ? '卡片右上角的眼睛图标能把术语藏起来，之后从「隐藏」分类找回'
                    : categoryId === 'favorites' && favorites.length === 0
                      ? '把常用术语点右上角星标收起来，之后从「★ 收藏」直接找'
                      : visibleCards.length === 0 && disabledCategories.length > 0
                        ? '分类都被关闭了，点右上角齿轮里的「分类显示」重新打开'
                        : '换个关键词，或者清空筛选条件'
                ),
                h('button', {
                  type: 'button',
                  className: 'dshpt-link-button',
                  onClick: function () {
                    if ((categoryId === 'favorites' && favorites.length === 0) || (categoryId === 'hidden' && hidden.length === 0)) {
                      setCategoryId('all')
                      return
                    }
                    setQuery('')
                    setCategoryId('all')
                  },
                }, (categoryId === 'favorites' && favorites.length === 0) || (categoryId === 'hidden' && hidden.length === 0) ? '去看全部术语' : '清空筛选')
              )
            : h(React.Fragment, null,
                categoryId === 'hidden'
                  ? h('section', { className: 'dshpt-section', key: 'hidden' },
                      h('div', { className: 'dshpt-section-head' },
                        h('h3', { className: 'dshpt-section-title' }, '隐藏'),
                        h('span', { className: 'dshpt-section-count' }, String(results.length))
                      ),
                      h('div', { className: 'dshpt-grid' }, results.slice(0, effectiveRenderLimit).map(function (card) {
                        return h(Card, {
                          key: 'hidden-' + card.id,
                          card: card,
                          hidden: true,
                          favorite: isFavoriteId(favorites, card.id),
                          highlightCard: cardHighlight,
                          onToggleFavorite: toggleFavorite,
                          onToggleHidden: toggleHidden,
                          onActivate: activate,
                          onCopy: function (target) { activate(target, 'copy') },
                          onHover: hoverCard,
                          onNavigate: navigate,
                        })
                      }))
                    )
                  : null,
                showFavoriteSection
                  ? h('section', { className: 'dshpt-section', key: 'favorites' },
                      h('div', { className: 'dshpt-section-head' },
                        h('h3', { className: 'dshpt-section-title' }, '收藏'),
                        h('span', { className: 'dshpt-section-count' }, String(favoriteList.length))
                      ),
                      h('div', { className: 'dshpt-grid' }, favoriteList.slice(0, effectiveRenderLimit).map(function (card) {
                        return h(Card, {
                          key: 'favorite-' + card.id,
                          card: card,
                          favorite: true,
                          hidden: false,
                          highlightCard: cardHighlight,
                          onToggleFavorite: toggleFavorite,
                          onToggleHidden: toggleHidden,
                          onActivate: activate,
                          onCopy: function (target) { activate(target, 'copy') },
                          onHover: hoverCard,
                          onNavigate: navigate,
                        })
                      }))
                    )
                  : null,
                recent.length > 0
                  ? h('section', { className: 'dshpt-section', key: 'recent' },
                      h('div', { className: 'dshpt-section-head' },
                        h('h3', { className: 'dshpt-section-title' }, '最近使用'),
                        h('span', { className: 'dshpt-section-count' }, String(recent.length))
                      ),
                      h('div', { className: 'dshpt-grid' }, recent.slice(0, effectiveRenderLimit).map(function (card) {
                        return h(Card, {
                          key: 'recent-' + card.id,
                          card: card,
                          favorite: isFavoriteId(favorites, card.id),
                          hidden: false,
                          highlightCard: cardHighlight,
                          onToggleFavorite: toggleFavorite,
                          onToggleHidden: toggleHidden,
                          onActivate: activate,
                          onCopy: function (target) { activate(target, 'copy') },
                          onHover: hoverCard,
                          onNavigate: navigate,
                        })
                      }))
                    )
                  : null,
                categoryId === 'hidden' ? null : limitedSections.map(function (section) {
                  return h('section', { className: 'dshpt-section', key: section.category.id },
                    h('div', { className: 'dshpt-section-head' },
                      h('h3', { className: 'dshpt-section-title' },
                        h('span', { className: 'dshpt-section-icon' }, section.category.icon + ' '),
                        section.category.title
                      ),
                      h('span', { className: 'dshpt-section-count' }, String(section.total))
                    ),
                    section.category.summary
                      ? h('p', { className: 'dshpt-section-summary', style: { margin: '0 0 10px', fontSize: '12px', color: '#8a8f98' } }, section.category.summary)
                      : null,
                    section.groups.map(function (sub) {
                      return h('div', { className: 'dshpt-subgroup', key: sub.title },
                        h('h4', {
                          className: 'dshpt-subgroup-title',
                        },
                          sub.title,
                          h('span', { className: 'dshpt-subgroup-count' }, String(sub.total || sub.cards.length))
                        ),
                        h('div', { className: 'dshpt-grid' }, sub.cards.map(function (card) {
                          return h(Card, {
                            key: card.id,
                            card: card,
                            favorite: isFavoriteId(favorites, card.id),
                            hidden: false,
                            highlightCard: cardHighlight,
                            onToggleFavorite: toggleFavorite,
                            onToggleHidden: toggleHidden,
                            onActivate: activate,
                            onCopy: function (target) { activate(target, 'copy') },
                            onHover: hoverCard,
                            onNavigate: navigate,
                          })
                        }))
                      )
                    })
                  )
                })
              )
        ),
        h('div', { className: 'dshpt-footer' },
          h('span', null, '点击插入 · '),
          h('span', { className: 'dshpt-kbd' }, 'Shift'),
          h('span', null, ' 复制 · '),
          h('span', { className: 'dshpt-kbd' }, 'F'),
          h('span', null, ' 收藏 · '),
          h('span', { className: 'dshpt-kbd' }, 'H'),
          h('span', null, ' 隐藏 · '),
          h('span', { className: 'dshpt-kbd' }, 'Esc'),
          h('span', null, ' 关闭 · Ctrl+Shift+G')
        ),
        toast ? h('div', { className: 'dshpt-toast', role: 'status' }, toast) : null
      ),
      // 面板自身带 transform，会成为 fixed 子元素的包含块，所以气泡必须单独 portal 到 body
      hover && typeof document !== 'undefined'
        ? ReactDOM.createPortal(renderPopover(), document.body)
        : null
    )
  }

  function Trigger(props) {
    const useInputHook = props.useInput
    const draft = typeof useInputHook === 'function' ? useInputHook(selectDraft) : ''
    const [open, setOpen] = React.useState(false)
    const [customCards, setCustomCards] = React.useState(readCustomTerms)
    const [favorites, setFavorites] = React.useState(readFavorites)
    const [hidden, setHidden] = React.useState(readHidden)
    const [disabledCategories, setDisabledCategories] = React.useState(readDisabledCategories)
    const buttonRef = React.useRef(null)
    const engine = React.useMemo(function () {
      return buildEngine(customCards)
    }, [customCards])
    const draftRef = React.useRef(draft)
    const actionsRef = React.useRef(props.inputActions)
    draftRef.current = draft
    actionsRef.current = props.inputActions

    React.useEffect(function () {
      ensureStyle()
    }, [])

    React.useEffect(function () {
      setOpen(false)
    }, [props.sessionId])

    const controller = React.useMemo(function () {
      return createPromptToolboxController({
        engine: engine,
        host: {
          readDraft: function () {
            return draftRef.current || ''
          },
          insert: function (text) {
            return insertText(actionsRef.current, text, draftRef.current)
          },
          copy: function (text) {
            return copyText(text)
          },
        },
      })
    }, [engine])

    function updateCustomCards(next) {
      writeCustomTerms(next)
      setCustomCards(next)
    }

    function toggleFavorite(cardId) {
      setFavorites(function (current) {
        const next = toggleFavoriteId(current, cardId)
        writeFavorites(next)
        return next
      })
    }

    function toggleHidden(cardId) {
      setHidden(function (current) {
        const next = toggleHiddenId(current, cardId)
        writeHidden(next)
        return next
      })
    }

    function toggleDisabledCategory(categoryId) {
      setDisabledCategories(function (current) {
        const next = toggleDisabledCategoryId(current, categoryId)
        writeDisabledCategories(next)
        return next
      })
    }

    // 全局快捷键：Ctrl/Cmd + Shift + G 开关面板。捕获阶段处理，输入框里也能用。
    React.useEffect(function () {
      function onKeyDown(event) {
        if (!(event.ctrlKey || event.metaKey) || !event.shiftKey || event.altKey) return
        const key = typeof event.key === 'string' ? event.key.toLowerCase() : ''
        if (key !== 'g' && event.code !== 'KeyG') return
        event.preventDefault()
        event.stopPropagation()
        setOpen(function (value) { return !value })
      }
      window.addEventListener('keydown', onKeyDown, true)
      return function () {
        window.removeEventListener('keydown', onKeyDown, true)
      }
    }, [])

    return h(React.Fragment, null,
      h('button', {
        ref: buttonRef,
        type: 'button',
        className: 'dshpt-trigger',
        title: '术语工具箱（' + engine.size + ' 张卡片）· Ctrl+Shift+G',
        'aria-label': '打开术语工具箱',
        'aria-haspopup': 'dialog',
        'aria-keyshortcuts': 'Control+Shift+G',
        'aria-expanded': open ? 'true' : 'false',
        onMouseDown: function (event) {
          // 保住输入框焦点和光标位置
          event.preventDefault()
        },
        onClick: function () {
          setOpen(function (value) { return !value })
        },
      },
        ICONS.grid,
        h('span', { className: 'dshpt-trigger-text' }, '术语')
      ),
      open && typeof document !== 'undefined'
        ? ReactDOM.createPortal(
            h(Panel, {
              anchorRef: buttonRef,
              engine: engine,
              controller: controller,
              customCards: customCards,
              favorites: favorites,
              hidden: hidden,
              disabledCategories: disabledCategories,
              onToggleDisabledCategory: toggleDisabledCategory,
              onCustomChange: updateCustomCards,
              onToggleFavorite: toggleFavorite,
              onToggleHidden: toggleHidden,
              onClose: function () { setOpen(false) },
            }),
            document.body
          )
        : null
    )
  }

  function apply(ctx) {
    const slots = ctx && typeof ctx.get === 'function' ? ctx.get('slots') : null
    if (!slots || typeof slots.inject !== 'function' || typeof slots.register !== 'function') {
      throw new Error('[术语工具箱] 没有找到 slots 服务')
    }
    ensureStyle()
    ctx.effect(function () {
      return slots.inject(SLOT, function () {
        return slots.register(
          { name: SLOT, id: PLUGIN_ID, order: 60, label: '术语工具箱' },
          Trigger
        )
      })
    }, '术语工具箱 · 输入框入口')
  }

  return { inject: ['slots'], apply: apply }
}
