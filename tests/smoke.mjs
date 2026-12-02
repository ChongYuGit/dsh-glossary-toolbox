/**
 * 术语工具箱 · 无浏览器冒烟测试。
 *
 * 覆盖：
 *   1. 词库规模与字段完整性（612 条、8 个领域、分组、深链、词语长度）
 *   2. 检索 / 拼音 / 命中高亮 / 二级分组 / 插入编排
 *   3. controller 在插入失败时退回复制
 *   4. 自定义术语的解析、去重与并入检索
 *   5. 分类开关的归一化、切换与卡片过滤
 *   6. 收藏与隐藏 id 的归一化、切换顺序与取卡
 *   7. 构建产物 client.js 能在只有 window.__ModuleLoader__ 的环境里加载并注册槽位
 *
 * 跑法：node tests/smoke.mjs
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (relativePath) => readFileSync(resolve(root, relativePath), 'utf8')
const load = (relativePath) => import(pathToFileURL(resolve(root, relativePath)).href)

/* ------------------------------------------------------------ core: 词库 */

const { CATEGORIES, PROMPT_CARDS, DICTIONARY_BASE, GAME_REFERENCE, PROMPT_COUNT } = await load('src/core/catalog.js')
const { TERM_ANNOTATIONS } = await load('src/core/terms/annotations.js')
const engineModule = await load('src/core/engine.js')
const pinyinModule = await load('src/core/pinyin.js')
const engine = engineModule.createPromptEngine({ cards: PROMPT_CARDS, categories: CATEGORIES })

assert.equal(PROMPT_COUNT, 612, '词库共 612 条')
assert.equal(PROMPT_CARDS.length, 612)
assert.equal(CATEGORIES.length, 8, '8 个领域')
assert.equal(engine.size, PROMPT_CARDS.length, '所有卡片都应进索引')

for (const card of PROMPT_CARDS) {
  assert.ok(card.id && card.title && card.subtitle && card.intro && card.prompt, '卡片字段完整：' + card.id)
  assert.ok(card.group !== '', '卡片有二级分组：' + card.id)
  assert.ok(
    card.href === DICTIONARY_BASE + card.id || card.href === GAME_REFERENCE || card.href.indexOf('https://vibedict.dev/zh/terms/') === 0 || card.href.indexOf('https://dev.epicgames.com/documentation/') === 0 || card.href.indexOf('https://docs.godotengine.org/') === 0 || card.href.indexOf('https://docs.unity3d.com/') === 0,
    '深链指向词源站：' + card.id
  )
  assert.ok(Array.isArray(card.aliases), '卡片有别名字段：' + card.id)
  assert.ok(CATEGORIES.some((category) => category.id === card.category), '卡片领域存在：' + card.id)
  assert.ok(Array.isArray(card.tags) && card.tags.length > 0, '卡片有标签：' + card.id)
  assert.ok(card.prompt.length <= 40, '插入的是词语而不是整段话：' + card.id + ' = ' + card.prompt)
  assert.ok(!/[\n。]/.test(card.prompt), '词语里不该有换行或句号：' + card.id)
}

assert.equal(new Set(PROMPT_CARDS.map((card) => card.id)).size, PROMPT_CARDS.length, '卡片 id 唯一')

// 整体查重：同名字段规范化后也必须唯一；跨引擎同概念用引擎名区分。
const canonicalTerm = (value) => String(value || '').normalize('NFKC').toLowerCase().replace(/[\s\-_/·(){}[\]@]+/g, '')
for (const field of ['title', 'subtitle', 'prompt']) {
  const values = PROMPT_CARDS.map((card) => canonicalTerm(card[field]))
  assert.equal(new Set(values).size, values.length, '字段精确去重：' + field)
}
for (const id of Object.keys(TERM_ANNOTATIONS)) {
  assert.ok(engine.byId(id), '注释不能指向已合并或不存在的词条：' + id)
}
assert.equal(
  engine.categoriesWithCounts().reduce((sum, item) => sum + item.count, 0),
  PROMPT_CARDS.length,
  '领域计数覆盖全部卡片'
)

const withAliases = PROMPT_CARDS.filter((card) => card.aliases.length > 0)
assert.ok(withAliases.length >= 312, '至少 312 条带「也叫」别名，实际 ' + withAliases.length)

const gameCards = PROMPT_CARDS.filter((card) => card.category === 'game')
assert.equal(gameCards.length, 161, '游戏开发 161 条')
assert.equal(engine.search('', { categoryId: 'game' }).length, 161, '游戏领域筛选生效')
assert.equal(engine.search('DrawCall')[0].id, 'draw-call', '游戏术语英文名可检索')
assert.ok(engine.search('遮挡剔除').some((card) => card.id === 'occlusion-culling'), '游戏术语中文名可检索')
assert.ok(engine.search('打击感').some((card) => card.id === 'hit-feel'), '游戏别名可检索')
assert.ok(engine.search('rollback').some((card) => card.id === 'rollback-netcode'), '游戏英文别名可检索')
const gameSections = engine.groupSections(engine.listCards('game'))
assert.equal(gameSections.length, 1, '游戏开发单独成节')
assert.equal(gameSections[0].groups.length, 13, '游戏开发有 13 个二级分组')
assert.equal(gameSections[0].groups[0].title, '性能与优化', '游戏分组顺序生效')
assert.equal(gameSections[0].groups[6].title, '帧管线与延迟', '笔记新增分组进入指定位置')
assert.equal(gameSections[0].groups[10].title, '资产与工具链', '资产工具链分组顺序生效')
assert.equal(gameCards.filter((card) => card.href.indexOf('https://dev.epicgames.com/documentation/') === 0).length, 60, '60 条笔记新增术语链接到 Epic 官方文档')
assert.equal(engine.search('VRR')[0].id, 'variable-refresh-rate', 'VRR 可检索')
assert.equal(engine.search('TSR')[0].id, 'temporal-super-resolution', 'TSR 可检索')
assert.equal(engine.search('WPO')[0].id, 'world-position-offset', 'WPO 别名可检索')
assert.equal(engine.search('UAT')[0].id, 'unreal-automation-tool', 'UAT 别名可检索')
assert.ok(engine.search('环境光遮蔽').some((card) => card.id === 'ambient-occlusion'), '材质光照中文名可检索')
assert.equal(gameSections[0].groups[11].title, 'Godot 引擎', 'Godot 分组顺序生效')
assert.equal(gameSections[0].groups[12].title, 'Unity 引擎', 'Unity 分组顺序生效')
assert.equal(gameCards.filter((card) => card.href.indexOf('https://docs.godotengine.org/') === 0).length, 25, '25 条 Godot 术语链接官方文档')
assert.equal(gameCards.filter((card) => card.href.indexOf('https://docs.unity3d.com/') === 0).length, 25, '25 条 Unity 术语链接官方文档')
assert.equal(engine.search('GDScript')[0].id, 'godot-gdscript', 'GDScript 可检索')
assert.equal(engine.search('PackedScene')[0].id, 'godot-packed-scene', 'PackedScene 可检索')
assert.equal(engine.search('TileMapLayer')[0].id, 'godot-tilemap-layer', 'TileMapLayer 可检索')
assert.equal(engine.search('ScriptableObject')[0].id, 'unity-scriptable-object', 'ScriptableObject 可检索')
assert.equal(engine.search('URP')[0].id, 'unity-urp', 'URP 别名可检索')
assert.equal(
  gameSections[0].groups.reduce((sum, sub) => sum + sub.cards.length, 0),
  gameCards.length,
  '游戏二级分组不丢卡片'
)

/* ---------------------------------------------------------- core: 检索 */

const first = PROMPT_CARDS[0]
const byTitle = engine.search(first.title)
assert.ok(byTitle.some((card) => card.id === first.id), '中文名称可检索')
assert.equal(byTitle[0].id, first.id, '标题精确命中排在最前')

const byEnglish = engine.search(first.subtitle)
assert.ok(byEnglish.some((card) => card.id === first.id), '英文名可检索')

const frontendCount = PROMPT_CARDS.filter((card) => card.category === 'frontend').length
assert.equal(engine.search('', { categoryId: 'frontend' }).length, frontendCount, '领域筛选生效')
assert.equal(engine.search('   ').length, PROMPT_CARDS.length, '空白查询返回全部')
assert.ok(engine.search('对话框 无障碍').every((card) => card.tags.length > 0), '多 token 是且关系')
assert.equal(engine.search('zzzz-not-a-term').length, 0, '无结果时返回空数组')
assert.ok(['modal', 'dialog'].includes(engine.search('对话框')[0].id), '别名可检索：对话框 → Dialog / Modal')
assert.equal(engine.search('灯箱')[0].id, 'modal', '别名可检索：灯箱 → Modal')
assert.ok(engine.search('侧滑菜单').some((card) => card.id === 'drawer'), '别名可检索：侧滑菜单 → Drawer')

// 合并词条的旧名称仍然可检索，且不会回到已删除的重复卡。
const mergedSearches = {
  'Search Bar': 'search-input',
  'Toggle Switch': 'switch',
  'Tag / Chip': 'tag',
  'Grid Layout': 'css-grid',
  'Cron Job': 'cron',
  Deployment: 'deploy',
  Whitebox: 'greybox',
}
for (const [query, id] of Object.entries(mergedSearches)) {
  assert.equal(engine.search(query)[0]?.id, id, '合并后仍可检索：' + query)
}
assert.equal(engine.byId('hotfix').title, '热修复', 'Hotfix 不等同于热更新')
assert.equal(engine.byId('lightmap').title, '光照贴图', 'Lightmap 是贴图资产')

// 拼音：全拼、首字母、前缀都要能定位到中文名
assert.equal(engine.search('duihuakuang')[0].id, 'dialog', '全拼检索：duihuakuang → 对话框')
assert.equal(engine.search('motaidanchuang')[0].id, 'modal', '全拼检索：motaidanchuang → 模态弹窗')
assert.equal(engine.search('dhk')[0].id, 'dialog', '首字母检索：dhk → 对话框')
assert.equal(engine.search('mtdc')[0].id, 'modal', '首字母检索：mtdc → 模态弹窗')
assert.ok(engine.search('duihua').some((card) => card.id === 'dialog'), '拼音前缀检索')
assert.equal(engine.search('zzzz').length, 0, '拼音检索没命中时仍返回空')

const { buildPinyin, pinyinScore, pinyinRanges, mergeRanges } = pinyinModule
assert.equal(buildPinyin('对话框').variants[0].py, 'duihuakuang', '字 → 全拼')
assert.equal(buildPinyin('对话框').variants[0].initials, 'dhk', '字 → 首字母')
assert.ok(buildPinyin('重').variants.length >= 2, '多音字展开成多个变体')
assert.ok(pinyinScore(buildPinyin('对话框'), 'duihuakuang') === 12, '全拼完全命中给最高分')
assert.equal(pinyinScore(buildPinyin('对话框'), 'x'), 0, '单字母不参与拼音检索')

const dialogCard = PROMPT_CARDS.find((card) => card.id === 'dialog')
const literalHighlight = engine.highlightCard(dialogCard, '对话框')
assert.deepEqual(literalHighlight.title, [[0, 3]], '中文命中给出整词高亮区间')
const pinyinHighlight = engine.highlightCard(dialogCard, 'duihuakuang')
assert.deepEqual(pinyinHighlight.title, [[0, 3]], '拼音命中映射回中文字符区间')
const subtitleHighlight = engine.highlightCard(dialogCard, 'dia')
assert.deepEqual(subtitleHighlight.subtitle, [[0, 3]], '英文副标题可高亮')
assert.deepEqual(mergeRanges([[3, 5], [0, 2], [1, 4]]), [[0, 5]], '重叠区间合并')
assert.deepEqual(pinyinRanges(buildPinyin('对话框'), 'dhk'), [[0, 3]], '首字母命中也能映射区间')

/* -------------------------------------------------------- core: 分组 */

const grouped = engine.group(engine.listCards('frontend'))
assert.equal(grouped.length, 1, '单领域只有一组')
assert.equal(grouped[0].cards.length, frontendCount)

const sections = engine.groupSections(engine.listCards('frontend'))
assert.equal(sections.length, 1)
assert.ok(sections[0].groups.length >= 8, '前端领域有多个二级分组')
assert.equal(sections[0].groups[0].title, '页面结构', '领域内分组按 groupOrder 排序')
assert.equal(
  sections[0].groups.reduce((sum, sub) => sum + sub.cards.length, 0),
  frontendCount,
  '二级分组不丢卡片'
)
for (const sub of sections[0].groups) assert.ok(sub.title !== '' && sub.cards.length > 0, '二级分组非空')

/* ------------------------------------------------------- core: 插入 */

const sample = PROMPT_CARDS.find((card) => card.category === 'frontend')
assert.equal(engine.composeInsert(sample, '').text, sample.prompt, '空草稿直接插入词语')
assert.equal(engine.composeInsert(sample, '').mode, 'empty')
assert.equal(engine.composeInsert(sample, '已有内容').text, ' ' + sample.prompt, '非空草稿用空格接上')
assert.equal(engine.composeInsert(sample, '已有内容 ').text, sample.prompt, '草稿以空白结尾不重复加空格')
assert.equal(engine.composeInsert(sample, '已有内容\n').text, sample.prompt, '草稿以换行结尾不重复加空格')
assert.equal(engine.composeCopy(sample), sample.prompt)

/* -------------------------------------------------------- core: 控制器 */

const controllerModule = await load('src/core/controller.js')
const { createPromptToolboxController } = controllerModule

let copied = ''
let insertedText = ''
const controller = createPromptToolboxController({
  engine,
  host: {
    readDraft: () => '',
    insert: (text) => {
      insertedText = text
      return true
    },
    copy: (text) => {
      copied = text
    },
  },
})
const inserted = await controller.choose(sample.id, 'insert')
assert.equal(inserted.ok, true)
assert.equal(insertedText, sample.prompt)
assert.deepEqual(controller.recent().map((card) => card.id), [sample.id], '最近使用记录')

const other = PROMPT_CARDS.find((card) => card.id !== sample.id)
const fallbackController = createPromptToolboxController({
  engine,
  host: {
    readDraft: () => '',
    insert: () => false,
    copy: (text) => {
      copied = text
    },
  },
})
const fallback = await fallbackController.choose(other.id, 'insert')
assert.equal(fallback.ok, true)
assert.equal(fallback.fallback, true, '插入失败时退回复制')
assert.equal(copied, other.prompt)

const copyOnly = await controller.choose(PROMPT_CARDS[2].id, 'copy')
assert.equal(copyOnly.ok, true)
assert.equal(copied, PROMPT_CARDS[2].prompt)

assert.equal((await controller.choose('not-exist', 'insert')).ok, false, '未知卡片返回失败')

/* ----------------------------------------------------- core: 自定义术语 */

const customModule = await load('src/core/custom.js')
const { parseCustomTerms, CUSTOM_CATEGORY, CUSTOM_TERMS_TEMPLATE } = customModule

const parsedCustom = parseCustomTerms(JSON.stringify([
  { group: '我的项目', title: '结算弹窗', subtitle: 'Checkout Modal', intro: '项目里的支付确认弹窗' },
  { title: '背包拖拽', aliases: ['物品拖放'] },
]))
assert.equal(parsedCustom.cards.length, 2, '合法自定义术语全部导入')
assert.equal(parsedCustom.errors.length, 0)
const customCard = parsedCustom.cards[0]
assert.equal(customCard.category, 'custom')
assert.equal(customCard.group, '我的项目')
assert.equal(customCard.prompt, '结算弹窗 Checkout Modal', '默认插入中文名 + 英文名')
assert.ok(customCard.id.indexOf('custom:') === 0, '自定义术语 id 带前缀，避免撞内置 id')
assert.equal(parsedCustom.cards[1].prompt, '背包拖拽', '没有英文名时只插入中文名')

const repeated = parseCustomTerms('[{"title":"甲","subtitle":"A"},{"title":"甲","subtitle":"A"}]')
assert.equal(repeated.cards.length, 1, '同一次导入里的重复术语合并成一条')

const invalidCustom = parseCustomTerms(JSON.stringify([{ subtitle: '没有标题' }, { title: '太长', prompt: 'x'.repeat(81) }]))
assert.equal(invalidCustom.cards.length, 0)
assert.ok(invalidCustom.errors.length >= 2, '非法条目给出原因')
assert.equal(parseCustomTerms('不是 JSON').errors.length, 1, '坏 JSON 不抛异常')

const templateCustom = parseCustomTerms(CUSTOM_TERMS_TEMPLATE)
assert.equal(templateCustom.cards.length, 2, '复制模板本身可直接导入')
assert.equal(templateCustom.errors.length, 0)

const customEngine = engineModule.createPromptEngine({
  cards: PROMPT_CARDS.concat(parsedCustom.cards),
  categories: CATEGORIES.concat([CUSTOM_CATEGORY]),
})
assert.equal(customEngine.size, PROMPT_CARDS.length + 2, '自定义术语并入索引')
assert.equal(customEngine.search('结算弹窗')[0].id, customCard.id, '自定义术语可检索')
assert.equal(customEngine.search('物品拖放')[0].id, parsedCustom.cards[1].id, '自定义别名可检索')
const customSections = customEngine.groupSections(customEngine.search('', { categoryId: 'custom' }))
assert.equal(customSections.length, 1, '自定义领域单独成节')
assert.equal(customSections[0].category.title, '我的术语')

/* -------------------------------------------------- core: 分类可见性 */

const visibilityModule = await load('src/core/category-visibility.js')
const {
  normalizeDisabledCategories,
  isCategoryDisabled,
  toggleDisabledCategoryId,
  filterCardsByCategories,
} = visibilityModule

assert.deepEqual(
  normalizeDisabledCategories(['game', 'game', '', 'all', 'favorites', 'hidden', 'custom', 3]),
  ['game', 'custom'],
  '分类开关只保留真实分类 id，去重并忽略特殊筛选'
)
assert.equal(isCategoryDisabled(['game'], 'game'), true)
assert.equal(isCategoryDisabled(['game'], 'custom'), false)
assert.deepEqual(toggleDisabledCategoryId([], 'game'), ['game'], '关闭分类')
assert.deepEqual(toggleDisabledCategoryId(['game'], 'game'), [], '重新打开分类')
assert.deepEqual(toggleDisabledCategoryId(['game'], 'custom'), ['custom', 'game'], '新关闭的分类排在最前')

const withoutGame = filterCardsByCategories(PROMPT_CARDS, ['game'])
assert.equal(withoutGame.length, PROMPT_CARDS.length - gameCards.length, '关闭游戏分类后卡片减少对应数量')
assert.ok(withoutGame.every((card) => card.category !== 'game'), '关闭分类后不残留该分类卡片')
assert.equal(filterCardsByCategories(PROMPT_CARDS, []).length, PROMPT_CARDS.length, '没有关闭分类时不过滤')
assert.equal(filterCardsByCategories(parsedCustom.cards, ['custom']).length, 0, '自定义术语分类也能被关闭')
assert.equal(filterCardsByCategories(parsedCustom.cards, ['game']).length, 2, '关闭其他分类不影响自定义术语')
assert.deepEqual(filterCardsByCategories(null, ['game']), [], '非数组输入安全返回空数组')

/* --------------------------------------------------------- core: 收藏 */

const favoritesModule = await load('src/core/favorites.js')
const { normalizeFavoriteIds, toggleFavoriteId, isFavoriteId, favoriteCards, FAVORITES_LIMIT } = favoritesModule

assert.deepEqual(normalizeFavoriteIds(['a', 'a', '', null, 'b', 3]), ['a', 'b'], '收藏 id 去重并过滤非法项')
assert.equal(
  normalizeFavoriteIds(new Array(FAVORITES_LIMIT + 20).fill(0).map((_, i) => 'id-' + i)).length,
  FAVORITES_LIMIT,
  '收藏数量有上限'
)
assert.deepEqual(toggleFavoriteId(['a', 'b'], 'a'), ['b'], '再次点击取消收藏')
assert.deepEqual(toggleFavoriteId(['a'], 'b'), ['b', 'a'], '新收藏放在最前')
assert.equal(isFavoriteId(['a', 'b'], 'a'), true)
assert.equal(isFavoriteId(['a'], 'b'), false)
assert.deepEqual(
  favoriteCards(PROMPT_CARDS, [PROMPT_CARDS[1].id, 'missing', first.id]).map((card) => card.id),
  [PROMPT_CARDS[1].id, first.id],
  '按收藏顺序取卡并跳过已删除的词'
)
assert.deepEqual(favoriteCards(PROMPT_CARDS, []), [], '没有收藏时返回空数组')

/* --------------------------------------------------------- core: 隐藏 */

const hiddenModule = await load('src/core/hidden.js')
const { normalizeHiddenIds, toggleHiddenId, isHiddenId, hiddenCards, HIDDEN_LIMIT } = hiddenModule

assert.deepEqual(normalizeHiddenIds(['a', 'a', '', null, 'b', 3]), ['a', 'b'], '隐藏 id 去重并过滤非法项')
assert.equal(
  normalizeHiddenIds(new Array(HIDDEN_LIMIT + 20).fill(0).map((_, i) => 'id-' + i)).length,
  HIDDEN_LIMIT,
  '隐藏数量有上限'
)
assert.deepEqual(toggleHiddenId(['a', 'b'], 'a'), ['b'], '再次点击取消隐藏')
assert.deepEqual(toggleHiddenId(['a'], 'b'), ['b', 'a'], '新隐藏放在最前')
assert.deepEqual(toggleHiddenId([], 'x'), ['x'], '从空列表开始隐藏')
assert.equal(isHiddenId(['a', 'b'], 'a'), true)
assert.equal(isHiddenId(['a'], 'b'), false)
assert.deepEqual(
  hiddenCards(PROMPT_CARDS, [PROMPT_CARDS[1].id, 'missing', first.id]).map((card) => card.id),
  [PROMPT_CARDS[1].id, first.id],
  '按隐藏顺序取卡并跳过不存在的 id'
)

/* ------------------------------------------------- 构建产物：加载与注册 */

const clientSource = read('client.js')
const adapterStyles = read('src/adapters/dsh/styles.css')
const sectionHeadStyle = adapterStyles.match(/\.dshpt-section-head\s*\{([\s\S]*?)\}/)?.[1] || ''
const subgroupTitleStyle = adapterStyles.match(/\.dshpt-subgroup-title\s*\{([\s\S]*?)\}/)?.[1] || ''
assert.match(sectionHeadStyle, /position:\s*sticky/, '分类表头保持锁定')
assert.match(sectionHeadStyle, /height:\s*28px/, '分类表头高度固定，供二级表头计算偏移')
assert.match(sectionHeadStyle, /background:\s*var\(--/, '分类表头用默认面板底色');
assert.doesNotMatch(sectionHeadStyle, /border-bottom/, '分类表头不设下边框')
assert.doesNotMatch(sectionHeadStyle, /backdrop-filter/, '分类表头不加模糊');
assert.match(subgroupTitleStyle, /position:\s*sticky/, '二级分组标题也锁定')
assert.match(subgroupTitleStyle, /top:\s*28px/, '二级分组标题锁定在分类下方')
assert.match(subgroupTitleStyle, /background:\s*var\(--/, '二级分组标题用默认面板底色');
assert.doesNotMatch(subgroupTitleStyle, /border-bottom/, '二级分组标题不设下边框')
assert.doesNotMatch(subgroupTitleStyle, /backdrop-filter/, '二级分组标题不加模糊');
assert.match(clientSource, /dshpt:favorites/, 'bundle 内包含收藏存储键')
assert.match(clientSource, /dshpt:hidden/, 'bundle 内包含隐藏存储键')
assert.match(clientSource, /dshpt:disabled-categories/, 'bundle 内包含分类开关存储键')
assert.match(clientSource, /dshpt-mark/, 'bundle 内包含高亮样式')
assert.match(clientSource, /PINYIN_READINGS/, 'bundle 内联了拼音读音表')
let registered = null
const fakeWindow = {
  __ModuleLoader__: {
    load(entry) {
      registered = entry
    },
  },
}
const vm = await import('node:vm')
vm.runInNewContext(clientSource, { window: fakeWindow, console })

assert.ok(registered, 'client.js 调用了 __ModuleLoader__.load')
assert.equal(registered.id, JSON.parse(read('package.json')).name, 'bundle id 与包名一致')

function stubReact() {
  return {
    createElement: (type, props) => ({ type, props }),
    Fragment: 'Fragment',
    useState: (initial) => [typeof initial === 'function' ? initial() : initial, () => {}],
    useRef: (value) => ({ current: value }),
    useEffect: () => {},
    useMemo: (factory) => factory(),
    useCallback: (fn) => fn,
  }
}

const plugin = registered.factory((name) => (name === 'react-dom' ? {} : stubReact()))
assert.equal(plugin.inject.length, 1, '声明依赖 slots')
assert.equal(plugin.inject[0], 'slots')
assert.equal(typeof plugin.apply, 'function')

const injections = []
const registrations = []
const fakeSlots = {
  inject(slot, callback) {
    injections.push(slot)
    return callback()
  },
  register(options, component) {
    registrations.push({ options, component })
    return () => {}
  },
}
let effectLabel = ''
plugin.apply({
  get: (name) => (name === 'slots' ? fakeSlots : undefined),
  effect: (fn, label) => {
    effectLabel = label
    return fn()
  },
})
assert.deepEqual(injections, ['conversation.input.left'], '注册到输入框左侧槽位')
assert.equal(registrations.length, 1)
assert.equal(registrations[0].options.name, 'conversation.input.left')
assert.equal(registrations[0].options.id, JSON.parse(read('package.json')).name)
assert.equal(typeof registrations[0].component, 'function')
assert.match(effectLabel, /术语工具箱/)

console.log('smoke: ' + PROMPT_CARDS.length + ' 张卡片 / ' + CATEGORIES.length + ' 个领域 / ' + withAliases.length + ' 条带别名 / 自定义术语解析通过，全部检查通过')
