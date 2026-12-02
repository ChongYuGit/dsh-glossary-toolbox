/**
 * 术语工具箱 · 词库装配（core 层，与框架无关）
 *
 * 原始词条按领域拆在 ./terms/<domain>.js 里，每条形如：
 *   [分组, id, 中文名, English, 自写简介]
 *
 * ./terms/annotations.js 补充「也叫」这类同义词（部分词条来自 vibedict.dev 的术语页），
 * 用于提高检索召回（搜「对话框」也能命中 Modal），并在气泡里展示。
 *
 * 这里把 8 个领域装配成两个导出：
 *   CATEGORIES   一级领域（侧栏 chips、领域顺序、领域内分组顺序）
 *   PROMPT_CARDS 扁平卡片数组，带 group 二级分组与术语详情深链
 *
 * 卡片字段：
 *   id        稳定标识（VCD 或 vibedict 的 slug）
 *   category  领域 id，对应 CATEGORIES
 *   group     领域内的二级小节
 *   title     中文术语名
 *   subtitle  英文术语名（卡片上显示）
 *   tags      检索关键词（英文小写 + 分组名）
 *   aliases   同义词 / 别名（来自术语页「也叫」列表）
 *   intro     悬浮气泡里的自写简介
 *   prompt    真正插入对话框 / 复制的文本：中文名 + 英文名
 *   href      术语详情深链（只链接不搬内容）
 */

import { TERMS_FRONTEND } from './terms/frontend.js'
import { TERMS_AI } from './terms/ai.js'
import { TERMS_BACKEND } from './terms/backend.js'
import { TERMS_PRODUCT } from './terms/product.js'
import { TERMS_TECH } from './terms/tech.js'
import { TERMS_GIT } from './terms/git.js'
import { TERMS_DESIGN } from './terms/design.js'
import { TERMS_GAME } from './terms/game.js'
import { TERM_ANNOTATIONS } from './terms/annotations.js'

export const DICTIONARY_BASE = 'https://www.vibecodingdictionary.com/dictionary/'
export const GAME_REFERENCE = 'https://zhuanlan.zhihu.com/p/2085115388258423982'

export const CATEGORIES = [
  {
    id: 'frontend',
    title: '前端界面',
    icon: '◫',
    summary: '页面结构、组件、布局、表单、弹层、动效与无障碍',
    groupOrder: ['页面结构', '菜单与导航', '界面组件', '动效', '样式美化'],
  },
  {
    id: 'ai',
    title: 'AI 与 Agent',
    icon: '◈',
    summary: '模型训练、提示词与上下文、检索增强、Agent 工具调用',
    groupOrder: ['AI 编程技巧'],
  },
  {
    id: 'backend',
    title: '后端服务',
    icon: '◆',
    summary: 'API 设计、数据库、认证授权、数据与登录',
    groupOrder: ['数据与登录'],
  },
  {
    id: 'product',
    title: '产品思维',
    icon: '▤',
    summary: '需求与优先级、产品状态、体验反馈、指标与用户流程',
  },
  {
    id: 'tech',
    title: '工程通识',
    icon: '⚙',
    summary: '开发基础、测试与质量、部署运维、渲染方式、React 基础概念',
    groupOrder: ['开发基础', '部署与基础设施'],
  },
  {
    id: 'game',
    title: '游戏开发',
    icon: '🎮',
    summary: '性能与渲染、玩法与网络、UE 技术、Godot 与 Unity 引擎、资产工具链',
    groupOrder: ['性能与优化', '渲染与画面', '玩法与战斗', '网络与同步', '关卡与设计', '运营与商业', '帧管线与延迟', '材质与光照', 'UE 渲染', '特效与动画', '资产与工具链', 'Godot 引擎', 'Unity 引擎'],
  },
  {
    id: 'git',
    title: 'Git 协作',
    icon: '⎇',
    summary: '提交、分支、合并、评审与版本发布的日常操作',
  },
  {
    id: 'design',
    title: '设计语言',
    icon: '◇',
    summary: '排版、色彩、风格、视觉层级与设计令牌',
  },
]

const SOURCES = [
  { domain: 'frontend', terms: TERMS_FRONTEND },
  { domain: 'ai', terms: TERMS_AI },
  { domain: 'backend', terms: TERMS_BACKEND },
  { domain: 'product', terms: TERMS_PRODUCT },
  { domain: 'tech', terms: TERMS_TECH },
  { domain: 'game', terms: TERMS_GAME },
  { domain: 'git', terms: TERMS_GIT },
  { domain: 'design', terms: TERMS_DESIGN },
]

/** 插入用的「词」：中文名 + 英文名；太长时只带英文名首段，避免打断句子。 */
function composePrompt(title, subtitle) {
  if (!subtitle) return title
  if (title.toLowerCase() === subtitle.toLowerCase()) return title
  const bare = subtitle.replace(/[（(][^）)]*[）)]/g, '').replace(/[（(].*$/, '').trim()
  const head = bare.split(/\s*[·/|]\s*/)[0].trim()
  const full = bare && bare.toLowerCase() !== title.toLowerCase() ? title + ' ' + bare : title
  if (full.length <= 40) return full
  return head && head.toLowerCase() !== title.toLowerCase() ? title + ' ' + head : title
}

/** 把元组词条摊平成卡片；顺序即词库里的编排顺序。 */
export const PROMPT_CARDS = SOURCES.reduce((cards, source) => {
  for (const term of source.terms) {
    const group = term[0]
    const id = term[1]
    const title = term[2]
    const subtitle = term[3]
    const intro = term[4]
    const annotation = TERM_ANNOTATIONS[id] || {}
    const aliases = Array.isArray(annotation.aliases) ? annotation.aliases.slice() : []
    cards.push({
      id: id,
      category: source.domain,
      group: group,
      title: title,
      subtitle: subtitle,
      tags: [subtitle.toLowerCase(), group],
      aliases: aliases,
      intro: intro,
      prompt: composePrompt(title, subtitle),
      href: annotation.href || (source.domain === 'game' ? GAME_REFERENCE : DICTIONARY_BASE + id),
    })
  }
  return cards
}, [])

export const PROMPT_COUNT = PROMPT_CARDS.length
