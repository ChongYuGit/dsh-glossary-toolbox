# 术语工具箱 · 架构

## 一句话

`core` 管「有什么卡片、怎么搜、选完做什么」，`adapter` 管「长在哪个界面里」。

## 分层

```text
┌──────────────────────────────────────────┐
│ adapter（DSH）：React 组件、槽位、portal │
│   把 InputActions 翻译成 host.*          │
├──────────────────────────────────────────┤
│ core：terms / catalog / pinyin / engine / custom / favorites / hidden / controller │
│   纯 ESM，无 React、无 DOM、无 DSH       │
└──────────────────────────────────────────┘
```

### core/terms/*.js

8 个领域各一个文件，导出 `TERMS_<DOMAIN>`，每条形如：

```js
[分组, id, 中文名, English, 自写简介]
```

写成元组而不是对象，是为了让 612 条数据在源码里保持一行一条、可 diff、不重复键名。
`id` 沿用词源站的 slug，既做卡片 id 也做深链。
意图：术语名与领域/分组是事实性信息；解释、示例代码、提示词都是对方版权内容，不落盘。

### core/terms/annotations.js

词条之外的附加事实，按 `id` 索引：

```js
export const TERM_ANNOTATIONS = {
  'dialog': { aliases: ['对话框', '模态框'] },
  'header': { aliases: ['页头'], href: 'https://vibedict.dev/zh/terms/header' },
}
```

- `aliases`：来自 Vibe词典「也叫」段与英文 alternateName 的称呼，只保留称呼本身
- `href`：只有新增自 Vibe词典 的词条才有，指向 `/zh/terms/<slug>`；没有则回落到 VCD 深链
- 键可能含连字符（`hero-section`），必须加引号

### core/catalog.js

把 8 份元组 + 注释表装配成两份导出：

- `CATEGORIES`：8 个领域，含 `icon`、`summary`、`groupOrder`（新增分组的显示位置）
- `PROMPT_CARDS`：扁平卡片，字段 `id / category / group / title / subtitle / tags / aliases / intro / prompt / href`

派生规则：

- `title` = 中文名，`subtitle` = 英文名（卡片第二行）
- `prompt` = `composePrompt(title, subtitle)`：去掉英文名里括号补充与 `·` 后的并列项，与中文名重复时只留中文名；
  结果超过 40 字符就退回英文首段，再不行只留中文名——保证落进输入框的始终是词语
- `tags` = `[英文名小写, 分组名]`
- `aliases` 来自 `TERM_ANNOTATIONS[id].aliases`，缺省为空数组
- `href` = `TERM_ANNOTATIONS[id].href`，否则 `https://www.vibecodingdictionary.com/dictionary/<id>`

### core/pinyin.js

拼音搜索不引第三方运行时库，构建时把读音表内联进来：

- `pinyin-data.js`：从 `pinyin-data@1.0.0`（Unicode Unihan 衍生）抽出的 763 个汉字读音，去声调，多音字用逗号分隔；只覆盖内置词条标题、分组和别名里出现过的字
- `buildPinyin(text)`：给一段文字建 `{ py, initials, chars }` 变体，多音字组合最多 8 个；`chars` 记录每个原文字符对应的全拼/首字母区间
- `pinyinScore(field, token)`：全拼全等 12、首字母全等 11、全拼前缀 8、首字母前缀 7、包含 6 / 5；只接受 2 个字母以上的纯字母 token
- `pinyinRanges(field, token)`：把拼音命中区间映射回原文字符下标，供卡片高亮；`mergeRanges` 合并重叠区间

### core/engine.js

- `tokenize(query)`：按空白切词，不做中文分词（整句子串匹配已经够用）
- `search(query, { categoryId, limit })`：token 之间是「且」；评分权重
  title 全等 14 → aliases 全等 12 → title 包含 9 → tag 全等 8 → aliases 包含 7 → tag 包含 6 → group 包含 5 → subtitle 5 → intro 3 → prompt 1；
  拼音兜底再比较标题（别名拼音减 1），整句拼音命中同样生效。整句命中标题再 +5；同分时保持词库顺序
- `highlightCard(card, query)`：返回标题（字面 + 拼音）与副标题（字面）的字符区间，适配层渲染 `<mark>`
- `categoriesWithCounts(list)`：可传入可见卡片子集，隐藏的卡不会算进胶囊数量
- `group(list)`：按领域分桶，跳过空组，未知领域兜底成单独一组
- `groupSections(list)`：在 `group` 之上再按 `card.group` 切二级分组；
  领域顺序跟 `CATEGORIES`；领域内若声明了 `groupOrder`，这些分组按声明顺序排在最前，其余按首次出现排序，保证列表稳定
- `composeInsert(card, draft)`：卡片存的是**词语**。空草稿直接落地；草稿以空白/换行结尾不再补空格；否则用一个空格接上（连点几张卡片就是一句话）

### core/controller.js

`choose(cardOrId, 'insert' | 'copy')` 是唯一动作入口：

1. `insert`：读草稿 → 计算插入文本 → `host.insert` → 成功则记入最近使用
2. `host.insert` 返回 false 或抛错 → 自动 `host.copy` 同一段文本，结果带 `fallback: true`
3. `copy`：直接写剪贴板

host 契约只有四个方法（`notify` 可选）：`readDraft / insert / copy / notify`。

### core/custom.js

用户自定义术语的入口，仍然与框架无关：

- `parseCustomTerms(input)`：接受 JSON 字符串 / 数组 / 单对象 / `{ terms: [...] }`，
  逐条校验 `title` 必填、`prompt` 最长 80 字符，返回 `{ cards, errors }`；
  合法条目收下，坏条目跳过并给出「第几条、为什么」
- 卡片统一标成 `category: 'custom'`，id 为 `custom:<slug>-<hash(title+subtitle)>`：
  同一术语反复导入落同一个 id，导入时天然覆盖而不是重复
- `CUSTOM_CATEGORY`：面板里单独一节「我的术语」，summary 写明「只存在这台机器」
- `CUSTOM_TERMS_TEMPLATE`：设置浮层「复制模板」用的示例 JSON

内置词库走「改源码 → build → 发版 → 用户升级」；这个模块给用户的是一条不发版、
不上传的旁路通道。刻意不做远程 URL 拉取：需要网络权限、CORS 与内容校验，收益不值。

### core/favorites.js

收藏只是一串卡片 id，与词库、UI 都解耦：

- `normalizeFavoriteIds(ids)`：去重、过滤空值、上限 500
- `toggleFavoriteId(ids, id)`：已收藏则移除，否则放到最前，不修改入参
- `isFavoriteId(ids, id)` / `favoriteCards(cards, ids)`：判断与按收藏顺序取卡；
  词库里不存在的 id 自动跳过，自定义术语被清空也不会留死链

持久化不在 core：DSH 适配层用 localStorage，别的宿主可以存文件或数据库。

### core/hidden.js

隐藏和收藏同构，都是一串卡片 id：

- `normalizeHiddenIds(ids)`：去重、过滤空值、上限 500
- `toggleHiddenId(ids, id)`：已隐藏则移除，否则放到最前，不修改入参
- `isHiddenId(ids, id)` / `hiddenCards(cards, ids)`：判断与按隐藏顺序取卡

适配层过滤掉隐藏 id 后才做「全部 / 领域 / 收藏 / 搜索」计数；隐藏分类单独用 `hiddenCards` 取卡，词库里不存在的 id 自动跳过。

### core/category-visibility.js

分类开关同样只存 id：

- `normalizeDisabledCategories(ids)`：去重、过滤空值，忽略 `all / favorites / hidden` 这类筛选 id，上限 100
- `isCategoryDisabled(ids, id)` / `toggleDisabledCategoryId(ids, id)`：判断与切换
- `filterCardsByCategories(cards, ids)`：关闭分类后过滤卡片，未关闭时直接返回原数组

DSH 适配层把开关存在 `localStorage['dshpt:disabled-categories']`；设置面板列出 `engine.categoriesWithCounts(engine.listCards())`，
因此自定义术语的 `custom` 分类也会自动出现在开关里。关闭后 chip、搜索、收藏和隐藏统一过滤；当前选中的分类被关闭时回到「全部」。

### adapter（DSH）

- 在 `conversation.input.left` 注册入口按钮（list 槽位，session scope）
- 面板 `createPortal(document.body)`：composer 会把内部浮层裁掉，文档要求固定浮层挂到 body
- 内容渲染用 `engine.groupSections(results)`：领域标题（带 icon 与 summary）→ 二级分组小标题 → 卡片网格
- 分类表头与当前二级分组标题双层 sticky：分类固定 28px 高，二级分组 `top: 28px`；
  两者分别受 `section` / `subgroup` 边界约束，滚动到下一分组时自然替换；
  表头不铺渐变、不加模糊和边框，直接用面板默认底色遮住下方卡片，区块与分组间距为 4px / 2px
- 首屏只挂 `CARD_RENDER_INITIAL = 60` 张卡，剩余卡片用 `setTimeout(16)` 每批 `CARD_RENDER_BATCH = 60` 张补齐；
  搜索词或分类变化时预算重置到 60，避免旧的大预算在新查询下同步渲染一遍。
  `limitSections()` 只切卡片数组，分组标题、分类计数和二级分组计数仍取全量，面板不会看起来「少卡」
- 收藏存 `localStorage['dshpt:favorites']`（只存 id）：空查询时顶部先显示「收藏」区，胶囊行有「★ 收藏」；
  卡片右上角星标或按 `F` 切换，新收藏排最前；词库里不存在的 id 自动跳过
- 隐藏存 `localStorage['dshpt:hidden']`：可见卡片右上角眼睛或 `H` 隐藏，隐藏的卡从其他分类、收藏和搜索结果中过滤掉，
  胶囊行只有在有隐藏时才出现「隐藏」；隐藏分类里按隐藏顺序展示，再点眼睛或 `H` 找回
- 搜索高亮由 `engine.highlightCard` 给区间，`renderHighlighted()` 切片渲染 `<mark class="dshpt-mark">`；
  拼音命中也能高亮到对应汉字（`pinyinRanges` 做下标映射）
- 全局快捷键 `Ctrl/Cmd + Shift + G` 在捕获阶段开关面板，输入框聚焦时也能用
- 搜索框常态是一圈中性灰边框（`border-l2`），聚焦只加深描边，不再出现品牌蓝光环
- 自定义术语存 `localStorage['dshpt:custom-terms']`；Trigger 里用 `buildEngine(customCards)` 在自定义术语变化时重建 engine/controller，
  内置 `PROMPT_CARDS` 在前、自定义卡片在后，领域表按需追加 `CUSTOM_CATEGORY`；
  设置浮层的「导入 JSON… / 复制模板 / 清空」只改这份本机数据，不动构建产物
- 悬浮气泡防抖：延迟可配（默认 160ms，范围 0–600ms，存 `localStorage['dshpt:hover-delay']`，面板右上角齿轮里用滑杆调）；鼠标进入卡片先起计时器，延迟内离开就取消，
  划过一排卡片不会闪出一串气泡；滚动、切换领域、改搜索词、关闭面板都会 `clearHover()`。
  卡片被隐藏、取消收藏或清空自定义术语时会直接从 DOM 消失，不会触发 `mouseleave`，所以这些动作在改状态前也会主动收气泡
- 悬浮气泡同样单独 portal 到 body：面板自带 `transform: translateX(-50%)`，
  会变成 `position: fixed` 子元素的包含块，气泡留在面板里坐标会被整体带偏（曾表现为跑到鼠标右上方、距离异常）
- 气泡内容：中文名、英文名、分组、简介、「也叫」别名、「插入 + 词语」、标签、词源深链
- 深链文案按 host 区分：`vibedict.dev` 显示「在 Vibe词典 查看 ↗」，`vibecodingdictionary.com` 显示「在 Vibe Coding Dictionary 查看 ↗」，Epic / Godot / Unity 等官方文档显示「查看官方文档 ↗」，其余参考链接显示「查看参考文章 ↗」
- 面板定位：`bottom = innerHeight - anchorRect.top + 10`，高度取 `min(600, 可用空间)`
- 插入：`captureInsertion()` 拿 revision-guarded span → `insertText(text, span)`；
  失败重试一次拿新 span；只有在宿主完全没有这套 API 时才退回 `setDraft`
- 复制：`navigator.clipboard` → 失败退回 `textarea + execCommand`
- 样式：全部 `dshpt-` 前缀，颜色走 `--dsw-alias-*`，深浅色自动跟随；
  领域 summary 等局部排版可用行内样式；sticky 表头的定位、偏移和背景集中在 styles.css，避免被行内样式覆盖
- 强调蓝分两支：`--dshpt-accent` = 品牌蓝 80% + 白 20%，用于描边、底纹、焦点环（整体偏浅）；
  `--dshpt-accent-ink` = 品牌蓝 96% + 白 4%，用于 12px 文本与滑块，保证可读对比度

## 构建

`scripts/build.mjs` 把词条 + core + 适配层拼成一个 `window.__ModuleLoader__.load({ id, factory })`：

1. 丢掉 `import` 行与行首 `export `
2. 8 个 `terms/*.js` 先内联（固定顺序），再内联 `terms/annotations.js`，然后 catalog / pinyin-data / pinyin / engine / controller / custom / favorites / hidden / adapter
3. CSS 用 `JSON.stringify` 注入成 `STYLES` 常量
4. factory 返回 `createDshClient({ React, ReactDOM, styles })`

顺序是硬约束：catalog 引用 `TERMS_*` 与 `TERM_ANNOTATIONS`；engine 引用 `buildPinyin / pinyinScore / pinyinRanges / mergeRanges`，适配层引用 `PROMPT_CARDS / createPromptEngine / createPromptToolboxController`，以及 `custom.js` 的 `parseCustomTerms / CUSTOM_CATEGORY / CUSTOM_TERMS_TEMPLATE`、`favorites.js` 的 `favoriteCards / toggleFavoriteId / isFavoriteId / normalizeFavoriteIds`、`hidden.js` 的 `hiddenCards / toggleHiddenId / isHiddenId / normalizeHiddenIds`。

约束：bundle 内部不支持相对 `require`，所以不能拆成多个客户端文件；
`react-dom` 必须在包清单的 `dsh.client.external` 里声明。

## 为什么不放 conversation.input.overlay

该槽位在 composer 卡片内部，会被滚动区域裁剪；本面板要浮在输入框上方且盖住页面，
所以选了 `conversation.input.left`（触发按钮）+ `document.body`（面板）。