# 术语工具箱（dsh-glossary-toolbox）

DeepSeek Harness 插件：在输入框左侧加一个「术语」按钮，打开后是一个可检索的术语面板。

> **English:** A searchable glossary of 612 UI, AI, backend, product, engineering, game development, Git and design terms for the DeepSeek Harness composer, with pinyin search, highlighting, favorites, hiding and custom terms. MIT licensed.
>
> 当前版本 `0.1.0` · 许可证 MIT

每张卡片对应一个**术语**（比如「居中对话框 Dialog」「合并冲突 Merge conflict」），不是一整段话：
鼠标悬浮看介绍，单击把这个词写进输入框，连点几张就拼出一句话；`Shift` + 单击（或卡片右上角按钮）复制到剪贴板。

- **612 张卡片，8 个领域、53 个二级分组**：前端界面、AI 与 Agent、后端服务、产品思维、工程通识、游戏开发、Git 协作、设计语言
- 打开先出首屏 60 张，剩余卡片在首帧绘制后每批 60 张补齐；分组标题、分类计数始终显示全量
- 中文名 / 英文名 / 分组 / 简介 / 别名都能搜，也支持全拼（duihuakuang）和首字母（dhk）；多关键词是「且」关系，命中的字在卡片上高亮
- 悬浮气泡里能看到英文名、所属分组、自写简介、「也叫」别名，以及回到词源站的详情深链
- 内置词库随插件版本更新；自己的术语可以写成 JSON 导入，存在本机，不用等发版
- 常用术语点卡片右上角星标收藏，「★ 收藏」胶囊一键过滤；暂时不用的术语点眼睛图标或按 `H` 隐藏，收进「隐藏」胶囊，随时找回
- `Ctrl` + `Shift` + `G` 随时开关面板
- 和 DSH 原生 UI 同一套设计变量（`--dsw-alias-*`），深色主题自动跟随
- 分类胶囊自动换行；分类与当前二级分组标题双层锁定；右上角齿轮里的「分类显示」能逐类关闭，关掉后搜索、收藏、隐藏同步过滤；自定义术语分类也能开关
- 分层设计：`src/core` 不依赖 React 和 DSH，换一个 Agent 也能量身接上

## 示例

![术语工具箱界面示例](example.png)

## 交互

| 操作 | 行为 |
| --- | --- |
| 点击输入框左侧「术语」 | 打开面板；再点一次或点遮罩、按 `Esc` 关闭 |
| 悬浮卡片（停留设定的延迟，默认 160ms） | 贴卡片浮出 Popover：中文名、英文名、分组、介绍、「也叫」、要插入的词语、深链；划过去不会闪一串 |
| 单击卡片 | 把词语插到草稿末尾；空草稿直接落地，非空时用一个空格接上 |
| `Shift` + 单击 / 卡片右上角按钮 | 复制术语，面板不关，可以连续复制 |
| 搜索框 | 输入即筛：中文、英文、别名、全拼、首字母都行；命中的字在标题/副标题上高亮；`↓` 进入卡片列表 |
| 领域胶囊 | 按领域过滤，带数量；分类多时自动换行 |
| 右上角齿轮 | 调悬浮气泡延迟；「分类显示」可逐类开关；「自定义术语」区可导入 JSON、复制模板、清空本机术语 |
| `←` `→` `↑` `↓` | 在卡片间移动焦点，回车使用 |
| 卡片右上角星标 / 悬停后按 `F` | 收藏或取消收藏；「★ 收藏」胶囊集中查看，空查询时顶部也有收藏区 |
| 卡片右上角眼睛 / 悬停后按 `H` | 隐藏或取消隐藏；隐藏的词从「全部」、领域、收藏和搜索里消失，只出现在「隐藏」胶囊里 |
| `Ctrl` + `Shift` + `G` | 打开 / 关闭面板，输入框聚焦时也能用 |

插入失败时（例如输入框正在提交、或宿主没有编辑能力）会自动退回复制，并提示「输入框不可用，已复制术语」——不会静默丢内容。

## 安装

三种方式任选其一。仓库里已经包含构建好的 `client.js`，安装时不需要本地构建。

### 从 GitHub 安装（推荐）

插件页「添加插件」里填仓库地址：

```text
https://github.com/ChongYuGit/dsh-glossary-toolbox
```

### 从本地目录或压缩包安装

插件页「添加插件」里选本地目录，填仓库的绝对路径；也可以选压缩包，指向 `dsh-glossary-toolbox-0.1.0.tgz`。

```text
C:\path\to\dsh-glossary-toolbox
```

### 从 npm 安装（发布后可用）

```sh
dsh plugin add dsh-glossary-toolbox
```

装好后点「立即启用」；启用了 HMR 的 profile 会热更新客户端模块，否则按提示重启。
开发期用 `link:` 装进 profile 时，源码改完只要重新 `build` 并刷新页面，不必发版。

## 词库构成

| 领域 | 二级分组（条数） | 合计 |
| --- | --- | --- |
| 前端界面 `frontend` | 页面结构 5、菜单与导航 1、界面组件 8、动效 5、样式美化 9、表单 35、弹窗与提示 6、导航 10、动画 4、滚动与高级动效 18、基础控件 8、交互状态 4、内容展示 14、网页基础 20、无障碍 5、页面布局 14、CSS 布局 12 | 178 |
| AI 与 Agent `ai` | AI 编程技巧 11、检索与 RAG 8、模型与训练 16、推理与评测 11、Agent 与工具 10、Prompt 与上下文 15 | 71 |
| 后端服务 `backend` | 数据与登录 9、服务端 7、认证与安全 21、数据库 13、API 与请求 17 | 67 |
| 产品思维 `product` | 策略与优先级 10、产品状态 4、体验反馈 8、研究与指标 8、用户流程 6 | 36 |
| 工程通识 `tech` | 开发基础 18、部署与基础设施 29、路由与渲染 8、React 4 | 59 |
| 游戏开发 `game` | 性能与优化 10、渲染与画面 8、玩法与战斗 12、网络与同步 8、关卡与设计 5、运营与商业 8、帧管线与延迟 12、材质与光照 12、UE 渲染 12、特效与动画 12、资产与工具链 12、Godot 引擎 25、Unity 引擎 25 | 161 |
| Git 协作 `git` | 版本协作 22 | 22 |
| 设计语言 `design` | 视觉模式 13、主题与 Token 5 | 18 |

面板里的顺序：先按上表领域排，领域内按二级分组排（新增分组由 `CATEGORIES[].groupOrder` 指定位置），
分组内按词库文件里的书写顺序排——检索结果也只在这个框架内重排，不会让卡片位置乱跳。

### 词库来源与授权

词库由下列来源合并而成，**只取术语名、英文名、别名、领域/分组这类事实性信息**：

- [Vibe Coding Dictionary](https://www.vibecodingdictionary.com/)：基础词库 378 条（VCD 自身 7 个领域 / 32 个分组同源），卡片深链为 `/dictionary/<id>`
- [Vibe词典](https://vibedict.dev/zh)：补充 150 条，其中 3 条按英文名并进已有词条、70 条给已有词条补别名、80 条新增；新增词条深链为 `/zh/terms/<slug>`
- **游戏开发 161 条**：52 条基础术语来自[知乎文章](https://zhuanlan.zhihu.com/p/2085115388258423982)、[CSDN 文章](https://blog.csdn.net/pengnanzheng/article/details/88699214)与公开术语表，白盒 / 灰盒重复项已合并；60 条 UE / 技术美术术语取自本机笔记库中的 TA 教材与 Unreal Fest 笔记；50 条 Godot / Unity 术语按 [Godot 官方文档](https://docs.godotengine.org/en/stable/)与 [Unity 6.1 Glossary](https://docs.unity3d.com/6000.1/Documentation/Manual/Glossary.html) 补充。只取术语名、英文名与分组线索，简介全部自写；UE 词条深链到 [Epic 官方文档](https://dev.epicgames.com/documentation/en-us/unreal-engine)，Godot / Unity 词条深链到各自官方文档

VCD 页脚写明 `© 2026 Huang Jiongtao. All rights reserved.`，没有开源许可；Vibe词典与上述游戏开发参考文章同样未声明可再分发。所以：

- **简介全部自己写**，不搬它们的解释、类比、示例代码与提示词
- 别名只保留「也叫」这类称呼本身（事实性信息）
- 想看原文就点卡片气泡里的深链，跳到原站阅读

## 隐私与数据

插件运行时不联网：词库随包分发，搜索、收藏、隐藏、分类开关和自定义术语都只读写本机 `localStorage`，
不会上传，也不会同步到别的机器。清空浏览器站点数据会一并清掉这些偏好。

## 更新词库 / 自定义术语

### 内置词库：随版本发布

内置词条打包在 `client.js` 里，运行时不联网。更新路径就是发一个新版本：

1. 改 `src/core/terms/*.js`（或 `annotations.js` 里的别名/深链）
2. `node scripts/build.mjs && node tests/smoke.mjs`
3. 升级 `package.json` 的版本号，按 [docs/publishing.md](docs/publishing.md) 发布（npm / GitHub / 插件市场）
4. 用户在插件页更新插件（或重装压缩包）后刷新页面

开发期用 `link:` 装进 profile 的话，源码改完只要重新 `build`、刷新页面即可，不用发版。

发布前的元数据、npm 登录、GitHub 仓库与 awesome-dsh-plugin 收录步骤，见 [docs/publishing.md](docs/publishing.md)。

### 自定义术语：不改代码、不等发版

面板右上角齿轮 → 「自定义术语」→「复制模板」，会得到一段 JSON；照格式改完存成 `.json`，再点「导入 JSON…」。

```json
[
  {
    "group": "我的项目",
    "title": "结算弹窗",
    "subtitle": "Checkout Modal",
    "intro": "支付确认弹窗，导入后方便跟 AI 统一叫法"
  },
  {
    "group": "我的项目",
    "title": "背包拖拽",
    "subtitle": "Inventory Drag",
    "aliases": ["物品拖放"],
    "intro": "背包里拖动物品换位的交互"
  }
]
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 中文名，插入时放最前 |
| `subtitle` | 否 | 英文名，也进检索 |
| `group` | 否 | 领域内的小标题，默认「我的术语」 |
| `intro` | 否 | 气泡里的介绍 |
| `prompt` | 否 | 真正插入的文本，默认 `中文名 英文名`，最长 80 字符 |
| `aliases` | 否 | 「也叫」别名，参与检索 |

规则：

- 存在本机 `localStorage['dshpt:custom-terms']`，不会上传，也不会同步到别的机器；
  收藏是另一份 `localStorage['dshpt:favorites']`，隐藏是 `localStorage['dshpt:hidden']`，都只存卡片 id，同样不上传
- 导入后立即重建索引，面板里多一个「我的术语」领域，和内置词条一起搜、一起插入
- 同一个 `title + subtitle` 反复导入会命中同一个 id，后导入的覆盖先导入的
- 一次最多 500 条；坏条目会被跳过，并提示第几条、为什么
- 拼音索引只覆盖内置词条用到的 763 个汉字；自定义术语里的生僻字打不出拼音时，给它加个英文别名就能用字母搜到
- 「清空」只删本机导入的术语，不动内置词库

> 没做「从远程 URL 定时拉词库」：那需要宿主允许网络请求、处理 CORS 与内容校验，
> 也会让插件在用户不知情时改变行为。现在用「发版 + 用户主动导入」两条通道覆盖同样需求。

## 加一条术语

词条是纯元组，按领域放在 `src/core/terms/<domain>.js`：

```js
// [分组, id, 中文名, English, 自写简介]
['弹窗与提示', 'dialog', '居中对话框', 'Dialog', '遮罩加居中浮层，处理关键确认。'],
```

`id` 同时作为卡片 id、最近使用的键和深链 slug，必须唯一。别名与外部深链写在 `src/core/terms/annotations.js`：

```js
export const TERM_ANNOTATIONS = {
  'dialog': { aliases: ['对话框', '模态框'] },
  'header': { aliases: ['页头'], href: 'https://vibedict.dev/zh/terms/header' },
}
```

改完重新构建，面板里的数量、胶囊计数、分组小标题都会自动更新；增删词条后记得同步 `tests/smoke.mjs` 里的总数断言。

## 目录结构

```text
dsh-glossary-toolbox/
  index.js                 宿主半（cordis 插件，纯前端插件这里只打日志）
  client.js                构建产物：单文件客户端 bundle
  cordis.patch.yml         bundle patch，声明插件行
  src/
    core/                  与框架无关的核心层
      terms/               8 个领域的原始词条（612 条）+ annotations.js（别名与深链）
      catalog.js           把词条装配成 CATEGORIES 与 PROMPT_CARDS
      pinyin-data.js       763 个汉字的去声调读音表（仅在构建时读）
      pinyin.js            全拼 / 首字母索引与高亮区间映射
      engine.js            检索、二级分组、命中高亮、插入文本编排
      controller.js        选卡后的动作、失败降级、最近使用
      custom.js            自定义术语 JSON 的解析、校验、去重
      favorites.js         收藏 id 的归一化、切换与取卡
      hidden.js            隐藏 id 的归一化、切换与取卡
      category-visibility.js 分类开关的归一化、切换与过滤
    adapters/dsh/          DSH 适配层
      index.js             React 组件 + 槽位注册 + InputActions 桥接
      styles.css           面板样式（构建时内联）
  scripts/build.mjs        把上面几块拼成 client.js
  tests/smoke.mjs          无浏览器冒烟测试
```

## 复用 core：接到别的 Agent

core 只认一个很小的 host 接口：

```js
import { CATEGORIES, PROMPT_CARDS } from './src/core/catalog.js'
import { createPromptEngine } from './src/core/engine.js'
import { createPromptToolboxController } from './src/core/controller.js'

const engine = createPromptEngine({ cards: PROMPT_CARDS, categories: CATEGORIES })
const toolbox = createPromptToolboxController({
  engine,
  host: {
    readDraft: () => myAgent.getDraft(),                     // 当前输入框内容
    insert: (text, { card, draft, mode }) => {               // 插进去，返回是否成功
      myAgent.appendDraft(text)
      return true
    },
    copy: (text) => navigator.clipboard.writeText(text),      // 复制
    notify: (message, level) => console.log(level, message),  // 可选
  },
})

await toolbox.choose(PROMPT_CARDS[0].id, 'insert')  // 也可以传整张卡片
toolbox.search('弹窗')                              // 给搜索框用
engine.groupSections(toolbox.search('弹窗'))        // 领域 → 二级分组 → 卡片
toolbox.recent()                                    // 给「最近使用」用
favoriteCards(engine.listCards(), favorites)        // 给「收藏」区用
toggleFavoriteId(favorites, card.id)                // 点星标时更新收藏 id 列表
hiddenCards(engine.listCards(), hidden)            // 给「隐藏」区用
engine.highlightCard(card, query)                  // 标题/副标题的高亮字符区间
```

需要用户自定义术语时，把 `parseCustomTerms(json).cards` 拼进 `cards`，再把 `CUSTOM_CATEGORY` 追加到 `categories`，就有单独的「我的术语」领域（见 `src/core/custom.js`）。

UI 完全由适配层决定：DSH 用 React + `conversation.input.left` 槽位，别的客户端可以用终端、Electron 菜单或语音面板。

## 开发

```bash
node scripts/build.mjs     # 改完 src/ 里的任何文件都要重新生成 client.js
node tests/smoke.mjs       # 检查词库、检索、拼音、高亮、二级分组、降级、自定义术语、收藏、隐藏、槽位注册
```

构建是确定性的：相同源码一定产出相同 `client.js`，方便 diff 和 review。
需要 Node 22+（原生 ESM）。

## 许可证

MIT，见 [LICENSE](LICENSE)。