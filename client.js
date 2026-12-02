/*!
 * dsh-glossary-toolbox v0.1.0 · 浏览器半
 *
 * 本文件由 scripts/build.mjs 从下面的源码生成，不要直接改这里：
 *   src/core/terms/*.js       术语原始数据：分组 / 中英名 / 自写简介（与框架无关）
 *   src/core/terms/annotations.js 别名与外部深链（按 id 索引）
 *   src/core/catalog.js       把术语数据装配成卡片与领域（与框架无关）
 *   src/core/pinyin-data.js   763 个汉字的去声调读音表（Unicode Unihan 衍生）
 *   src/core/pinyin.js        全拼 / 首字母索引与高亮区间映射（与框架无关）
 *   src/core/engine.js        检索、分组、命中高亮、插入文本编排（与框架无关）
 *   src/core/controller.js    选卡后的动作与降级（与框架无关）
 *   src/core/custom.js        自定义术语的解析与校验（与框架无关）
 *   src/core/favorites.js     收藏 id 的归一化、切换与取卡（与框架无关）
 *   src/core/hidden.js        隐藏 id 的归一化、切换与取卡（与框架无关）
 *   src/core/category-visibility.js 分类开关的归一化、切换与过滤（与框架无关）
 *   src/adapters/dsh/index.js DSH 适配层（React 组件 + 槽位注册）
 *   src/adapters/dsh/styles.css 样式（构建时以字符串注入）
 */
window.__ModuleLoader__.load({
  id: 'dsh-glossary-toolbox',
  factory: function (require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const STYLES = "/* 术语工具箱 · DSH 适配层样式\n * 颜色全部走 DSH 设计变量（--dsw-alias-*），自动跟随浅色 / 深色主题；\n * 变量缺失时退回到中性值，保证在别的主机上也不会花屏。\n */\n\n.dshpt-trigger {\n  --dshpt-accent: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, rgb(65, 118, 230)) 80%, #ffffff);\n  --dshpt-accent-ink: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, rgb(65, 118, 230)) 96%, #ffffff);\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  height: 28px;\n  padding: 0 7px;\n  border: 1px solid transparent;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n  font: inherit;\n  font-size: 12px;\n  font-weight: 500;\n  line-height: 1;\n  cursor: pointer;\n  user-select: none;\n  transition: background 120ms ease, color 120ms ease, border-color 120ms ease;\n}\n\n.dshpt-trigger:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06));\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n}\n\n.dshpt-trigger:focus-visible {\n  outline: 2px solid var(--dshpt-accent);\n  outline-offset: 1px;\n}\n\n.dshpt-trigger[aria-expanded='true'] {\n  background: var(--dsw-alias-interactive-bg-active, rgba(38, 49, 72, 0.1));\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n}\n\n.dshpt-trigger-icon {\n  width: 14px;\n  height: 14px;\n  flex: none;\n  stroke-width: 1.6;\n}\n\n.dshpt-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 5000;\n  background: var(--dsw-alias-bg-mask-2, rgba(0, 0, 0, 0.12));\n  animation: dshpt-fade-in 120ms ease-out;\n}\n\n.dshpt-panel {\n  --dshpt-accent: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, rgb(65, 118, 230)) 80%, #ffffff);\n  --dshpt-accent-ink: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, rgb(65, 118, 230)) 96%, #ffffff);\n  position: fixed;\n  left: 50%;\n  z-index: 5001;\n  display: flex;\n  flex-direction: column;\n  width: min(880px, calc(100vw - 32px));\n  transform: translateX(-50%);\n  border: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12));\n  border-radius: 14px;\n  background: var(--dsw-alias-bg-layer-1, rgb(255, 255, 255));\n  box-shadow:\n    0 24px 64px -20px rgba(0, 0, 0, 0.3),\n    0 2px 8px rgba(0, 0, 0, 0.06);\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n  font-family: var(--dsh-font-family-text-default, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif);\n  overflow: hidden;\n  animation: dshpt-rise 160ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.dshpt-header {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 12px 14px 8px;\n}\n\n.dshpt-heading {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n}\n\n.dshpt-heading-icon {\n  display: grid;\n  width: 22px;\n  height: 22px;\n  place-items: center;\n  border-radius: 7px;\n  background: color-mix(in srgb, var(--dshpt-accent) 10%, transparent);\n  color: var(--dshpt-accent-ink);\n  font-size: 12px;\n}\n\n.dshpt-heading-title {\n  margin: 0;\n  font-size: 14px;\n  font-weight: 600;\n  letter-spacing: 0.01em;\n  white-space: nowrap;\n}\n\n.dshpt-heading-meta {\n  color: var(--dsw-alias-label-caption, rgb(162, 164, 166));\n  font-size: 11px;\n  white-space: nowrap;\n}\n\n.dshpt-header-spacer {\n  flex: 1;\n}\n\n.dshpt-icon-button {\n  display: grid;\n  width: 28px;\n  height: 28px;\n  flex: none;\n  place-items: center;\n  border: 1px solid transparent;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary, rgb(129, 133, 140));\n  font: inherit;\n  cursor: pointer;\n  transition: background 120ms ease, color 120ms ease;\n}\n\n.dshpt-icon-button:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06));\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n}\n\n.dshpt-icon-button:focus-visible {\n  outline: 2px solid var(--dshpt-accent);\n  outline-offset: 1px;\n}\n\n.dshpt-search-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 0 14px 10px;\n}\n\n.dshpt-search {\n  min-width: 0;\n  flex: 1;\n  height: 32px;\n  padding: 0 10px;\n  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));\n  border-radius: 8px;\n  background: transparent;\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n  caret-color: var(--dshpt-accent);\n  appearance: none;\n  -webkit-appearance: none;\n  font: inherit;\n  font-size: 13px;\n  outline: none;\n  transition: border-color 120ms ease, box-shadow 120ms ease;\n}\n\n.dshpt-search::placeholder {\n  color: var(--dsw-alias-label-caption, rgb(162, 164, 166));\n}\n\n.dshpt-search:focus {\n  border-color: var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12));\n  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-label-primary, rgb(15, 15, 15)) 6%, transparent);\n}\n\n.dshpt-settings-anchor {\n  position: relative;\n  display: inline-flex;\n}\n\n.dshpt-settings {\n  position: absolute;\n  top: 34px;\n  right: 0;\n  z-index: 6;\n  width: 280px;\n  max-height: min(430px, calc(100vh - 96px));\n  padding: 12px;\n  overflow-y: auto;\n  scrollbar-width: thin;\n  border: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12));\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-layer-1, rgb(255, 255, 255));\n  box-shadow: 0 12px 32px -12px rgba(0, 0, 0, 0.28), 0 2px 6px rgba(0, 0, 0, 0.06);\n}\n\n.dshpt-settings-title {\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n}\n\n.dshpt-settings-row {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  margin-top: 10px;\n}\n\n.dshpt-range {\n  flex: 1;\n  min-width: 0;\n  accent-color: var(--dshpt-accent-ink);\n}\n\n.dshpt-settings-value {\n  flex: none;\n  min-width: 44px;\n  text-align: right;\n  font-size: 12px;\n  font-variant-numeric: tabular-nums;\n  color: var(--dsw-alias-label-secondary, rgb(84, 85, 87));\n}\n\n.dshpt-settings-hint {\n  margin-top: 8px;\n  font-size: 11px;\n  line-height: 1.5;\n  color: var(--dsw-alias-label-caption, rgb(162, 164, 166));\n}\n\n.dshpt-settings-categories {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  margin-top: 8px;\n}\n\n.dshpt-settings-category {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-height: 26px;\n  padding: 0 4px;\n  border-radius: 6px;\n  color: var(--dsw-alias-label-secondary, rgb(84, 85, 87));\n  font-size: 12px;\n  cursor: pointer;\n}\n\n.dshpt-settings-category:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06));\n}\n\n.dshpt-settings-category input {\n  flex: none;\n  width: 13px;\n  height: 13px;\n  margin: 0;\n  accent-color: var(--dshpt-accent-ink);\n}\n\n.dshpt-settings-category-title {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dshpt-settings-category-count {\n  flex: none;\n  color: var(--dsw-alias-label-caption, rgb(162, 164, 166));\n  font-size: 11px;\n  font-variant-numeric: tabular-nums;\n}\n\n.dshpt-settings-divider {\n  margin: 12px 0 10px;\n  border-top: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12));\n}\n\n.dshpt-settings-actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n  margin-top: 8px;\n}\n\n.dshpt-settings-button {\n  height: 26px;\n  padding: 0 9px;\n  border: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12));\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, rgb(84, 85, 87));\n  font: inherit;\n  font-size: 12px;\n  cursor: pointer;\n}\n\n.dshpt-settings-button:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06));\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n}\n\n.dshpt-settings-button:disabled {\n  opacity: 0.45;\n  cursor: default;\n}\n\n.dshpt-settings-button-primary {\n  border-color: color-mix(in srgb, var(--dshpt-accent) 35%, transparent);\n  color: var(--dshpt-accent-ink);\n}\n\n.dshpt-icon-button-active {\n  background: var(--dsw-alias-interactive-bg-active, rgba(38, 49, 72, 0.1));\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n}\n\n.dshpt-chips {\n  display: flex;\n  flex-wrap: wrap;\n  align-content: flex-start;\n  gap: 6px;\n  padding: 0 14px 8px;\n}\n\n.dshpt-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  height: 26px;\n  padding: 0 10px;\n  flex: none;\n  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));\n  border-radius: 999px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, rgb(84, 85, 87));\n  font: inherit;\n  font-size: 12px;\n  white-space: nowrap;\n  cursor: pointer;\n  transition: background 120ms ease, color 120ms ease, border-color 120ms ease;\n}\n\n.dshpt-chip:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06));\n}\n\n.dshpt-chip[aria-selected='true'] {\n  border-color: transparent;\n  background: color-mix(in srgb, var(--dshpt-accent) 10%, transparent);\n  color: var(--dshpt-accent-ink);\n}\n\n.dshpt-chip:focus-visible {\n  outline: 2px solid var(--dshpt-accent);\n  outline-offset: 1px;\n}\n\n.dshpt-chip-count {\n  color: inherit;\n  font-size: 10px;\n  opacity: 0.78;\n  font-variant-numeric: tabular-nums;\n}\n\n.dshpt-body {\n  flex: 1;\n  min-height: 0;\n  padding: 0 14px 14px;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n  scrollbar-width: thin;\n}\n\n.dshpt-section {\n  margin-top: 4px;\n}\n\n.dshpt-section-head {\n  position: sticky;\n  top: 0;\n  z-index: 2;\n  display: flex;\n  align-items: baseline;\n  gap: 8px;\n  box-sizing: border-box;\n  height: 28px;\n  padding: 4px 2px 6px;\n  background: var(--dsw-alias-bg-layer-1, rgb(255, 255, 255));\n}\n\n.dshpt-section-title {\n  margin: 0;\n  color: var(--dsw-alias-label-secondary, rgb(84, 85, 87));\n  font-size: 12px;\n  font-weight: 600;\n  line-height: 16px;\n  letter-spacing: 0.02em;\n}\n\n.dshpt-section-count {\n  color: var(--dsw-alias-label-caption, rgb(162, 164, 166));\n  font-size: 11px;\n  font-variant-numeric: tabular-nums;\n}\n\n.dshpt-subgroup {\n  margin-top: 2px;\n}\n\n/* 分类头固定 28px，二级分组头贴在它下面；每个 subgroup 到自己的边界就交出位置。 */\n.dshpt-subgroup-title {\n  position: sticky;\n  top: 28px;\n  z-index: 1;\n  box-sizing: border-box;\n  margin: 0;\n  padding: 4px 2px 6px;\n  background: var(--dsw-alias-bg-layer-1, rgb(255, 255, 255));\n  color: var(--dsw-alias-label-secondary, rgb(84, 85, 87));\n  font-size: 12px;\n  font-weight: 600;\n  line-height: 16px;\n  letter-spacing: 0.02em;\n}\n\n.dshpt-subgroup-count {\n  margin-left: 6px;\n  color: var(--dsw-alias-label-caption, rgb(162, 164, 166));\n  font-weight: 400;\n}\n\n.dshpt-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(198px, 1fr));\n  gap: 10px;\n}\n\n.dshpt-card {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  min-height: 84px;\n  padding: 11px 12px 10px;\n  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));\n  border-radius: 10px;\n  background: var(--dsw-alias-card-fill, rgb(250, 250, 250));\n  color: inherit;\n  text-align: left;\n  font: inherit;\n  cursor: pointer;\n  transition: background 120ms ease, border-color 120ms ease, transform 120ms ease, box-shadow 120ms ease;\n}\n\n.dshpt-card:hover {\n  border-color: var(--dsw-alias-border-l4, rgba(0, 0, 0, 0.16));\n  background: var(--dsw-alias-card-fill-hover, rgb(245, 245, 245));\n  box-shadow: 0 6px 16px -10px rgba(0, 0, 0, 0.28);\n  transform: translateY(-1px);\n}\n\n.dshpt-card:focus-visible {\n  outline: 2px solid var(--dshpt-accent);\n  outline-offset: 1px;\n}\n\n.dshpt-card-title {\n  padding-right: 78px;\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n  font-size: 13px;\n  font-weight: 600;\n  line-height: 1.35;\n}\n\n.dshpt-card-subtitle {\n  display: -webkit-box;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 2;\n  overflow: hidden;\n  color: var(--dsw-alias-label-tertiary, rgb(129, 133, 140));\n  font-size: 12px;\n  line-height: 1.45;\n}\n\n/* 搜索命中：字面或拼音命中都落在这一个 mark 上，颜色跟着主题走 */\n.dshpt-mark {\n  padding: 0 1px;\n  border-radius: 2px;\n  background: color-mix(in srgb, var(--dshpt-accent) 26%, transparent);\n  color: inherit;\n}\n\n.dshpt-card-tags {\n  display: flex;\n  gap: 4px;\n  margin-top: auto;\n  padding-top: 4px;\n  overflow: hidden;\n}\n\n.dshpt-tag {\n  max-width: 96px;\n  padding: 1px 6px;\n  overflow: hidden;\n  border-radius: 999px;\n  background: var(--dsw-alias-markdown-tag, rgba(0, 0, 0, 0.05));\n  color: var(--dsw-alias-label-tertiary, rgb(129, 133, 140));\n  font-size: 10px;\n  line-height: 1.6;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dshpt-card-copy,\n.dshpt-card-favorite,\n.dshpt-card-hide {\n  position: absolute;\n  top: 6px;\n  display: grid;\n  width: 22px;\n  height: 22px;\n  place-items: center;\n  border: none;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary, rgb(129, 133, 140));\n  opacity: 0;\n  cursor: pointer;\n  transition: opacity 120ms ease, background 120ms ease, color 120ms ease;\n}\n\n.dshpt-card-copy {\n  right: 6px;\n}\n\n.dshpt-card-favorite {\n  right: 30px;\n}\n\n.dshpt-card-hide {\n  right: 54px;\n}\n\n.dshpt-card:hover .dshpt-card-copy,\n.dshpt-card:focus-within .dshpt-card-copy,\n.dshpt-card:hover .dshpt-card-favorite,\n.dshpt-card:focus-within .dshpt-card-favorite,\n.dshpt-card:hover .dshpt-card-hide,\n.dshpt-card:focus-within .dshpt-card-hide,\n.dshpt-card-favorite-on,\n.dshpt-card-hide-on {\n  opacity: 1;\n}\n\n.dshpt-card-favorite-on {\n  color: #d9a441;\n}\n\n.dshpt-card-hide-on {\n  color: var(--dshpt-accent);\n}\n\n.dshpt-card-copy:hover,\n.dshpt-card-favorite:hover,\n.dshpt-card-hide:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06));\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n}\n\n.dshpt-card-copy:focus-visible,\n.dshpt-card-favorite:focus-visible,\n.dshpt-card-hide:focus-visible {\n  opacity: 1;\n  outline: 2px solid var(--dshpt-accent);\n  outline-offset: 1px;\n}\n\n.dshpt-popover {\n  --dshpt-accent: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, rgb(65, 118, 230)) 80%, #ffffff);\n  --dshpt-accent-ink: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, rgb(65, 118, 230)) 96%, #ffffff);\n  position: fixed;\n  z-index: 5002;\n  width: 320px;\n  max-width: calc(100vw - 24px);\n  padding: 13px 14px 12px;\n  border: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12));\n  border-radius: 12px;\n  background: var(--dsw-alias-bg-layer-1, rgb(255, 255, 255));\n  box-shadow: 0 18px 48px -18px rgba(0, 0, 0, 0.34);\n  pointer-events: none;\n  animation: dshpt-fade-in 120ms ease-out;\n}\n\n.dshpt-popover-title {\n  margin: 0 0 5px;\n  padding-right: 10px;\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n  font-size: 13px;\n  font-weight: 600;\n  line-height: 1.4;\n}\n\n.dshpt-popover-intro {\n  margin: 0 0 9px;\n  color: var(--dsw-alias-label-secondary, rgb(84, 85, 87));\n  font-size: 12px;\n  line-height: 1.6;\n}\n\n.dshpt-popover-prompt {\n  display: flex;\n  gap: 6px;\n  align-items: baseline;\n  padding: 7px 9px;\n  border-radius: 8px;\n  background: var(--dsw-alias-markdown-code-block, rgb(250, 250, 250));\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n  font-family: var(--dsh-font-family-code-default, 'SF Mono', Consolas, monospace);\n  font-size: 12px;\n  line-height: 1.5;\n  white-space: normal;\n  word-break: break-word;\n}\n\n.dshpt-popover-prompt-label {\n  flex: none;\n  padding: 0 4px;\n  border-radius: 4px;\n  background: var(--dsw-alias-markdown-tag, rgba(0, 0, 0, 0.06));\n  color: var(--dsw-alias-label-caption, rgb(162, 164, 166));\n  font-family: var(--dsh-font-family-text-default, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif);\n  font-size: 10px;\n}\n\n.dshpt-popover-tags {\n  display: flex;\n  gap: 4px;\n  margin-top: 8px;\n  overflow: hidden;\n}\n\n.dshpt-popover-foot {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  margin-top: 9px;\n  padding-top: 8px;\n  border-top: 1px solid var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.04));\n  color: var(--dsw-alias-label-caption, rgb(162, 164, 166));\n  font-size: 11px;\n}\n\n.dshpt-toast {\n  position: absolute;\n  bottom: 14px;\n  left: 50%;\n  z-index: 3;\n  max-width: 80%;\n  padding: 7px 14px;\n  border-radius: 999px;\n  background: var(--dsw-alias-toast-bg, rgb(53, 54, 56));\n  color: var(--dsw-alias-toast-label, rgb(255, 255, 255));\n  font-size: 12px;\n  line-height: 1.5;\n  text-align: center;\n  transform: translateX(-50%);\n  animation: dshpt-toast-in 160ms cubic-bezier(0.22, 1, 0.36, 1);\n  pointer-events: none;\n}\n\n.dshpt-empty {\n  display: grid;\n  gap: 6px;\n  padding: 56px 16px;\n  place-items: center;\n  color: var(--dsw-alias-label-tertiary, rgb(129, 133, 140));\n  text-align: center;\n}\n\n.dshpt-empty-title {\n  color: var(--dsw-alias-label-secondary, rgb(84, 85, 87));\n  font-size: 13px;\n  font-weight: 600;\n}\n\n.dshpt-empty-hint {\n  font-size: 12px;\n}\n\n.dshpt-link-button {\n  padding: 0;\n  border: none;\n  background: none;\n  color: var(--dshpt-accent-ink);\n  font: inherit;\n  font-size: 12px;\n  cursor: pointer;\n}\n\n.dshpt-link-button:focus-visible {\n  outline: 2px solid var(--dshpt-accent);\n  outline-offset: 2px;\n}\n\n.dshpt-footer {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 8px 14px;\n  border-top: 1px solid var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.04));\n  color: var(--dsw-alias-label-secondary, rgb(84, 85, 87));\n  font-size: 11px;\n  font-weight: 500;\n}\n\n.dshpt-kbd {\n  padding: 1px 5px;\n  border: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12));\n  border-bottom-width: 2px;\n  border-radius: 4px;\n  background: var(--dsw-alias-bg-overlay, rgba(0, 0, 0, 0.04));\n  color: var(--dsw-alias-label-primary, rgb(15, 15, 15));\n  font-family: var(--dsh-font-family-code-default, Consolas, monospace);\n  font-size: 10.5px;\n  font-weight: 600;\n}\n\n@keyframes dshpt-fade-in {\n  from { opacity: 0; }\n  to { opacity: 1; }\n}\n\n@keyframes dshpt-rise {\n  from { opacity: 0; transform: translateX(-50%) translateY(8px) scale(0.995); }\n  to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }\n}\n\n@keyframes dshpt-toast-in {\n  from { opacity: 0; transform: translateX(-50%) translateY(6px); }\n  to { opacity: 1; transform: translateX(-50%) translateY(0); }\n}\n\n@media (max-width: 720px) {\n  .dshpt-panel {\n    width: calc(100vw - 16px);\n  }\n\n  .dshpt-trigger-text {\n    display: none;\n  }\n\n  .dshpt-trigger {\n    padding: 0 6px;\n  }\n\n  .dshpt-grid {\n    grid-template-columns: repeat(auto-fill, minmax(164px, 1fr));\n  }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .dshpt-backdrop,\n  .dshpt-panel,\n  .dshpt-popover,\n  .dshpt-toast {\n    animation: none;\n  }\n\n  .dshpt-card,\n  .dshpt-card:hover {\n    transform: none;\n  }\n}\n"

    /* --------------------------------------------------------- core：词条 */
    /* terms/frontend.js */
/**
 * 术语工具箱 · 前端领域词条（core 层）
 *
 * 行格式：[分组, id, 中文名, English, 自写简介]
 * id 同时作为词条在 Vibe Coding Dictionary 的 slug（深链来源），也是卡片稳定标识。
 * 简介、分组、中文名由本项目自行撰写；不复制原站说明与 prompt 文本。
 */
const TERMS_FRONTEND = [
  ['表单', 'dropdown', '下拉菜单', 'Dropdown', '点一下展开选项列表，选中后收起。'],
  ['表单', 'form-validation', '表单校验', 'Form Validation', '提交前逐项检查输入，错了就地提示。'],
  ['表单', 'controlled-input', '受控输入', 'Controlled Input', '输入值存在程序状态里，改一次同步一次。'],
  ['表单', 'input', '输入框', 'Input', '单行文字录入，姓名邮箱标题都用它。'],
  ['表单', 'password-input', '密码输入', 'Password Input', '输入内容变成圆点，看不见原文。'],
  ['表单', 'search-input', '搜索框', 'Search Input / Search Bar', '输入关键词并即时筛选，可配放大镜和清除按钮。'],
  ['表单', 'textarea', '多行文本', 'Textarea', '可以换行的大块输入区，写留言和简介。'],
  ['表单', 'number-input', '数字输入', 'Number Input', '只收数字，可设范围与加减步长。'],
  ['表单', 'radio', '单选', 'Radio', '一组里只能挑一个，选项少时最好用。'],
  ['表单', 'radio-group', '单选组', 'Radio Group', '多个单选项共享题干，保证只选一个。'],
  ['表单', 'checkbox', '复选框', 'Checkbox', '独立勾选的方框，可多选也可表示同意。'],
  ['表单', 'checkbox-group', '复选组', 'Checkbox Group', '一组方框，能同时勾好几个。'],
  ['表单', 'switch', '开关', 'Switch / Toggle Switch', '在两个状态间直接切换，通常无需再点保存。'],
  ['表单', 'slider', '滑块', 'Slider', '拖动手柄选数值，适合音量亮度这类模糊量。'],
  ['表单', 'range-slider', '范围滑块', 'Range Slider', '两个手柄，一次选出区间上下限。'],
  ['表单', 'rating', '评分', 'Rating', '用星星打分，商品和内容反馈常见。'],
  ['表单', 'select', '选择器', 'Select', '点开列表挑一项，选项多但只能单选。'],
  ['表单', 'multi-select', '多选选择器', 'Multi Select', '下拉里勾多项，已选项显示成可删标签。'],
  ['表单', 'autocomplete', '自动完成', 'Autocomplete', '边输入边给候选，少打几个字也少拼错。'],
  ['表单', 'combobox', '组合框', 'Combobox', '既能手打也能从列表里挑。'],
  ['表单', 'cascader', '级联选择', 'Cascader', '按层级一层层点，选省市区和类目树。'],
  ['表单', 'date-picker', '日期选择器', 'Date Picker', '弹日历挑日期，比手打格式靠谱。'],
  ['表单', 'time-picker', '时间选择器', 'Time Picker', '专门挑几点几分，预约和提醒常用。'],
  ['表单', 'color-picker', '颜色选择器', 'Color Picker', '色板或吸管取色，主题和标注用得上。'],
  ['表单', 'upload', '上传', 'Upload', '选本地文件传到服务器，显示进度和文件名。'],
  ['表单', 'dropzone', '拖放上传区', 'Dropzone', '把文件拖进框里就上传，也能点击选择。'],
  ['表单', 'tag-input', '标签输入', 'Tag Input', '每敲一个就变成一个可删标签。'],
  ['表单', 'stepper-input', '步进器', 'Stepper Input', '左右加减按钮按固定步长调数。'],
  ['表单', 'otp-input', '验证码输入', 'OTP Input', '分成几格填短信验证码。'],
  ['表单', 'helper-text', '帮助文案', 'Helper Text', '字段下方的提示，说明格式或为什么填。'],
  ['表单', 'character-counter', '字符计数', 'Character Counter', '显示已写多少字、还能写多少。'],
  ['表单', 'form-field', '表单字段', 'Form Field', '标签、控件、帮助文和报错组成的完整单元。'],
  ['表单', 'inline-edit', '行内编辑', 'Inline Edit', '点文字直接改，不用跳去另一个页面。'],
  ['表单', 'currency-input', '金额输入', 'Currency Input', '按货币格式收钱数，自动处理小数和千分位。'],
  ['表单', 'tree-select', '树选择', 'Tree Select', '展开树形结构勾节点，权限和分类好用。'],

  ['弹窗与提示', 'tooltip', '工具提示', 'Tooltip', '悬停或聚焦时冒出的一句解释。'],
  ['弹窗与提示', 'popover', '弹出面板', 'Popover', '点开后贴在控件旁，能放按钮和更多内容。'],
  ['弹窗与提示', 'modal', '模态弹窗', 'Modal', '盖住页面的临时窗口，处理完才回到原处。'],
  ['弹窗与提示', 'dialog', '对话框', 'Dialog', '为完成一件事而弹出的窗口，通常要你回应。'],
  ['弹窗与提示', 'drawer', '抽屉', 'Drawer', '从屏幕边缘滑出，放菜单或查看详情。'],
  ['弹窗与提示', 'command-palette', '命令面板', 'Command palette', '键盘呼出搜索框，打字就能跳转或执行。'],

  ['导航', 'breadcrumb', '面包屑', 'Breadcrumb', '一串路径告诉你现在在哪，也能逐级返回。'],
  ['导航', 'pagination', '分页', 'Pagination', '长列表切成多页，用页码来回翻。'],
  ['导航', 'infinite-scroll', '无限滚动', 'Infinite Scroll', '滚到底部自动续一批内容。'],
  ['导航', 'navbar', '导航栏', 'Navbar', '顶部主菜单，放 logo、入口和账户。'],
  ['导航', 'sidebar', '侧边栏', 'Sidebar', '贴在内容旁边的竖向导航或工具区。'],
  ['导航', 'bottom-nav', '底部导航', 'Bottom Navigation', '手机底部的几个主入口，拇指够得着。'],
  ['导航', 'steps', '步骤条', 'Steps', '显示多步流程走到哪，减少中途迷路。'],
  ['导航', 'filter', '筛选', 'Filter', '按条件收窄结果，从一堆数据里挑出想要的。'],
  ['导航', 'sort', '排序', 'Sort', '按字段重排列表，让最新或最相关的排前面。'],
  ['导航', '404-page', '四零四页', '404 Page', '地址不存在时的兜底页，给条回去的路。'],

  ['动画', 'css-transition', 'CSS 过渡', 'CSS Transition', '样式从 A 到 B 之间补一段平滑变化。'],
  ['动画', 'keyframe-animation', '关键帧动画', 'Keyframe Animation', '用一串关键帧描述多步变化，可循环播放。'],
  ['动画', 'easing', '缓动', 'Easing', '决定动画是匀速、慢起还是急停的节奏。'],
  ['动画', 'stagger-animation', '交错动画', 'Stagger Animation', '一排元素错开时间依次出现。'],

  ['滚动与高级动效', 'container-animation', '容器动效', 'Container Animation', '卡片或面板的尺寸圆角随滚动变化，参与叙事。'],
  ['滚动与高级动效', 'remotion', 'Remotion', 'Remotion', '用 React 组件写视频，能直接导出视频文件。'],
  ['滚动与高级动效', 'fluid-distortion', '交互式流体扭曲', 'Fluid Distortion', '光标或滚动让背景像水面一样荡开。'],
  ['滚动与高级动效', 'scroll-scene-transition', '滚动驱动场景切换', 'Scroll Scene Transition', '滚动进度当播放头，一幕幕切场景。'],
  ['滚动与高级动效', 'scroll-3d-carousel', '滚动驱动 3D 环形轮播', 'Scroll 3D Carousel', '滚动让卡片绕 3D 圆环转动展示。'],
  ['滚动与高级动效', 'staggered-text', '逐字错峰入场', 'Staggered Text', '标题拆成单字，一个个延迟出现。'],
  ['滚动与高级动效', 'scroll-stack-transition', '滚动叠层转场', 'Scroll Stack Transition', '卡片像牌堆，上一张滑走下一张就位。'],
  ['滚动与高级动效', 'scroll-fullscreen-expand', '滚动全屏扩展转场', 'Scroll Fullscreen Expand', '缩略图随滚动放大铺满屏幕，进入详情。'],
  ['滚动与高级动效', 'scroll-driven-animation', '滚动驱动动画', 'Scroll-Driven Animation', '滚动位置直接控制动画进度，停滚就停。'],
  ['滚动与高级动效', 'view-transitions', '视图转场', 'View Transitions', '浏览器原生接管新旧页面之间的过渡。'],
  ['滚动与高级动效', 'parallax', '视差滚动', 'Parallax', '前后景速度不同，滚出纵深感。'],
  ['滚动与高级动效', 'magnetic-button', '磁性按钮', 'Magnetic Button', '光标靠近时按钮微微被吸过去，松开回弹。'],
  ['滚动与高级动效', 'horizontal-scroll-section', '横向滚动章节', 'Horizontal Scroll Section', '竖着滚到某段，内容改成横着展开。'],
  ['滚动与高级动效', 'clip-path-reveal', '裁剪路径揭示', 'Clip Path Reveal', '裁剪区域由小变大，把内容像幕布一样揭开。'],
  ['滚动与高级动效', 'smooth-scroll', '平滑滚动', 'Smooth Scroll', '点锚点后页面滑过去，而不是瞬移。'],
  ['滚动与高级动效', 'text-scramble', '文字扰乱入场', 'Text Scramble', '先显示乱码字符，再逐帧收敛成正确文字。'],
  ['滚动与高级动效', 'morphing-blob', '变形流体', 'Morphing Blob', '会呼吸变形的色块，当背景或加载态。'],
  ['滚动与高级动效', 'sticky-scroll-panels', '粘性滚动叙事', 'Sticky Scroll Panels', '一边文案固定，另一边内容随滚动切换。'],

  ['基础控件', 'button', '按钮', 'Button', '点一下就触发保存、提交或跳转。'],
  ['基础控件', 'icon-button', '图标按钮', 'Icon Button', '只放一个图标，工具栏里省地方。'],
  ['基础控件', 'button-group', '按钮组', 'Button Group', '几个相关按钮并排成一组。'],
  ['基础控件', 'fab', '悬浮操作按钮', 'FAB', '浮在角落的圆形主按钮，突出最重要动作。'],
  ['基础控件', 'link', '链接', 'Link', '点文字跳到另一个页面或外部站点。'],
  ['基础控件', 'segmented-control', '分段控件', 'Segmented Control', '几个互斥选项排成一条，切换视图用。'],
  ['基础控件', 'clear-button', '清除按钮', 'Clear Button', '一键清空输入或已选条件。'],
  ['基础控件', 'copy-button', '复制按钮', 'Copy Button', '点一下复制内容，并给个已复制的反馈。'],

  ['交互状态', 'hover-state', '悬停状态', 'Hover State', '鼠标移上去时的样子变化，暗示可以点。'],
  ['交互状态', 'focus-state', '焦点状态', 'Focus State', '高亮当前键盘焦点在哪个元素上。'],
  ['交互状态', 'active-state', '激活状态', 'Active State', '按下尚未松开那一瞬间的反馈。'],
  ['交互状态', 'disabled-state', '禁用状态', 'Disabled State', '看得见但点不动，避免误操作。'],

  ['内容展示', 'accordion', '折叠面板', 'Accordion', '点标题展开或收起一块内容。'],
  ['内容展示', 'tabs', '标签页', 'Tabs', '一排标签切换同一区域里的不同面板。'],
  ['内容展示', 'carousel', '轮播', 'Carousel', '一组幻灯片左右切换，配圆点和箭头。'],
  ['内容展示', 'card-grid', '卡片网格', 'Card Grid', '等宽卡片排成网格，一览内容最直观。'],
  ['内容展示', 'data-table', '数据表格', 'Data Table', '行列展示结构化数据，可排序筛选。'],
  ['内容展示', 'virtual-list', '虚拟列表', 'Virtual List', '只渲染看得见的行，长列表也不卡。'],
  ['内容展示', 'statistic', '统计数值', 'Statistic', '把一个大数字和标签放大展示。'],
  ['内容展示', 'metric-card', '指标卡片', 'Metric Card', '指标、说明和趋势图装进一张卡。'],
  ['内容展示', 'avatar', '头像', 'Avatar', '代表用户的小圆图，没图就用首字母。'],
  ['内容展示', 'badge', '徽章', 'Badge', '图标旁的小标记，显示数量或状态。'],
  ['内容展示', 'tag', '标签', 'Tag / Chip', '用于分类或筛选的小标签，也可显示可删除的选中项。'],
  ['内容展示', 'timeline', '时间线', 'Timeline View', '按时间排列事件节点，看进度和记录。'],
  ['内容展示', 'calendar', '日历', 'Calendar', '月周日视图的日期网格，看行程挑日子。'],
  ['内容展示', 'code-block', '代码块', 'Code Block', '展示带高亮和行号的代码，可一键复制。'],

  ['网页基础', 'dom', '文档对象模型', 'DOM', '浏览器把页面变成一棵可增删改的节点树。'],
  ['网页基础', 'semantic-html', '语义化 HTML', 'Semantic HTML', '用说得清用途的标签，人和辅助工具都懂。'],
  ['网页基础', 'div', 'div 容器', 'div', '没语义的通用方块，找不到合适标签时兜底。'],
  ['网页基础', 'heading-hierarchy', '标题层级', 'Heading hierarchy', 'h1 到 h6 搭出大纲，像目录一样嵌套。'],
  ['网页基础', 'alt-text', '替代文本', 'Alt text', '图片配一句说明，图挂了也能知道内容。'],
  ['网页基础', 'json', 'JSON 数据格式', 'JSON', '用花括号和方括号描述对象与数组的文本格式。'],
  ['网页基础', 'event-bubbling', '事件冒泡', 'Event Bubbling', '事件从目标一路向上冒，父元素也能接。'],
  ['网页基础', 'debounce', '防抖', 'Debounce', '停手一会儿才执行，专治连续输入和狂点。'],
  ['网页基础', 'promise', '承诺对象', 'Promise', '代表将来才有结果的操作，成功或失败二选一。'],
  ['网页基础', 'async-await', '异步等待', 'async/await', '用同步写法写异步流程，等结果像走直线。'],
  ['网页基础', 'core-web-vitals', '核心网页指标', 'Core Web Vitals', '加载、响应、稳定三项体验指标的合集。'],
  ['网页基础', 'seo', '搜索引擎优化', 'SEO', '让搜索引擎看懂页面，从而带来自然流量。'],
  ['网页基础', 'metadata', '元数据', 'Metadata', '页面自己的信息，标题、简介、分享图都算。'],
  ['网页基础', 'sitemap', '站点地图', 'Sitemap', '交给搜索引擎的网址清单。'],
  ['网页基础', 'throttle', '节流', 'Throttle', '固定间隔最多执行一次，滚动和拖拽常用。'],
  ['网页基础', 'local-storage', '本地存储', 'Local Storage', '浏览器里的持久键值仓库，关页还在。'],
  ['网页基础', 'lcp', '最大内容绘制', 'Largest Contentful Paint', '主内容画出来的时刻，越大越慢。'],
  ['网页基础', 'cls', '累计布局偏移', 'Cumulative Layout Shift', '页面元素乱跳的程度，越低越稳。'],
  ['网页基础', 'inp', '交互到下次绘制', 'Interaction to Next Paint', '点下去到画面有反应要等多久。'],
  ['网页基础', 'memory-leak', '内存泄漏', 'Memory Leak', '不用的内存没释放，越积越多最后卡死。'],

  ['无障碍', 'accessibility', '无障碍', 'Accessibility', '让不同能力的人都能用上产品。'],
  ['无障碍', 'aria', '无障碍富互联网应用', 'ARIA', '用额外属性补角色和状态，辅助技术才读得懂。'],
  ['无障碍', 'keyboard-navigation', '键盘导航', 'Keyboard Navigation', '只用键盘也能走遍界面并完成操作。'],
  ['无障碍', 'skip-link', '跳过链接', 'Skip Link', '隐藏的快捷入口，一键跳过导航直达正文。'],
  ['无障碍', 'accessibility-testing', '无障碍测试', 'Accessibility Testing', '用键盘和读屏器实测，检查能不能用。'],

  ['页面布局', 'responsive-design', '响应式设计', 'Responsive Design', '一套界面随屏幕大小自动调整。'],
  ['页面布局', 'mobile-first', '移动优先', 'Mobile-First', '先把小屏做顺，再往上加宽屏能力。'],
  ['页面布局', 'breakpoint', '断点', 'Breakpoint', '布局开始换规则的那条屏幕宽度线。'],
  ['页面布局', 'media-query', '媒体查询', 'Media Query', '按屏幕条件决定这段 CSS 要不要生效。'],
  ['页面布局', 'container-query', '容器查询', 'Container Query', '看组件所在盒子多大来改样式，不看窗口。'],
  ['页面布局', 'responsive-image', '响应式图片', 'Responsive Image', '不同屏幕给不同尺寸的图，清晰又省流量。'],
  ['页面布局', 'sticky-header', '粘性页头', 'Sticky Header', '滚动时页头吸在顶部不消失。'],
  ['页面布局', 'sidebar-layout', '侧栏布局', 'Sidebar Layout', '侧边固定导航加中间主内容的经典结构。'],
  ['页面布局', 'split-screen', '分屏布局', 'Split Screen', '屏幕左右分成两块，对照或边改边看。'],
  ['页面布局', 'master-detail', '主从布局', 'Master Detail', '左边列表选中，右边看详情。'],
  ['页面布局', 'masonry', '瀑布流', 'Masonry', '不等高的卡片错落排列，像砖墙。'],
  ['页面布局', 'safe-area', '安全区', 'Safe Area', '避开刘海、圆角和底部横条的留边。'],
  ['页面布局', 'viewport', '视口', 'Viewport', '当前能看到的可视区域，布局都相对它算。'],
  ['页面布局', 'hero-section', '英雄区', 'Hero Section', '首屏最显眼的大区域，抓住第一眼注意力。'],

  ['CSS 布局', 'flexbox', '弹性布局', 'Flexbox', '一行或一列的排布，对齐和分配空隙很方便。'],
  ['CSS 布局', 'css-grid', '网格布局', 'CSS Grid / Grid Layout', '用行和列同时组织二维布局，适合页面骨架和卡片网格。'],
  ['CSS 布局', 'box-model', '盒模型', 'Box Model', '内容加内边距、边框、外边距，合成元素占位。'],
  ['CSS 布局', 'margin', '外边距', 'Margin', '边框外面的空白，用来推开邻居。'],
  ['CSS 布局', 'padding', '内边距', 'Padding', '内容到边框之间的留白，背景会铺到。'],
  ['CSS 布局', 'gap', '间隙', 'Gap', '一次设定所有子项之间的统一空隙。'],
  ['CSS 布局', 'position', '定位', 'position', '决定元素跟着文档流走还是相对、绝对、粘住。'],
  ['CSS 布局', 'z-index', '层叠顺序', 'z-index', '重叠时谁在上面，数字越大越靠前。'],
  ['CSS 布局', 'overflow', '溢出', 'overflow', '内容装不下时露出来、裁掉还是滚动。'],
  ['CSS 布局', 'stacking-context', '层叠上下文', 'Stacking Context', '决定谁压住谁的局部规则，遮挡问题都在这。'],
  ['CSS 布局', 'scroll-snap', '滚动吸附', 'Scroll Snap', '滚动停下时自动吸到对齐点。'],
  ['CSS 布局', 'aspect-ratio', '宽高比', 'Aspect Ratio', '锁住宽高比例，加载前后布局不跳。'],
  ['页面结构', 'header', '页眉 / 顶部栏', 'Header', '顶部固定区，放 Logo 与导航'],
  ['页面结构', 'main', '主体内容区', 'Body / Main Content', '页面正文区，内容都在这里'],
  ['页面结构', 'section', '区块', 'Section', '按主题切分的内容段'],
  ['页面结构', 'footer', '页脚', 'Footer', '底部信息区，联系与版权'],
  ['页面结构', 'landing-page', '落地页', 'Landing Page', '投放引流的单页介绍'],
  ['菜单与导航', 'hamburger-menu', '汉堡菜单', 'Hamburger Menu', '三条横线，点开收起菜单'],
  ['界面组件', 'cta-button', '行动按钮', 'CTA Button (Call to Action)', '最想让访客点的按钮'],
  ['界面组件', 'card', '卡片', 'Card', '图文打包的独立信息块'],
  ['界面组件', 'skeleton', '骨架屏', 'Skeleton Loading', '加载时用灰色轮廓占位，提前呈现最终布局。'],
  ['界面组件', 'spinner', '加载转圈', 'Loading Spinner', '转圈表示正在处理'],
  ['界面组件', 'progress-bar', '进度条', 'Progress Bar', '长条显示任务进度'],
  ['界面组件', 'form-input', '输入框 / 表单', 'Form / Input Field', '收集用户填写内容的控件'],
  ['界面组件', 'checkbox-radio', '复选框 · 单选按钮', 'Checkbox / Radio Button', '多选勾选框与单选圆点'],
  ['界面组件', 'floating-button', '悬浮按钮', 'Floating Action Button (FAB)', '常驻屏幕角落的圆钮'],
  ['动效', 'hover-effect', '悬停效果', 'Hover Effect', '鼠标移上去的即时反馈'],
  ['动效', 'transition', '过渡', 'Transition', '状态间平滑变化的补间'],
  ['动效', 'animation', '动画', 'Animation (Keyframes)', '按关键帧播放的动作'],
  ['动效', 'fade-in', '滚动淡入', 'Fade-in on Scroll', '滚动进入视口时渐显'],
  ['动效', 'marquee', '跑马灯', 'Marquee / Ticker', '横向循环滚动的文字带'],
  ['样式美化', 'align-center', '对齐 / 居中', 'Alignment (Center)', '控制元素水平对齐方式'],
  ['样式美化', 'font', '字体', 'Font / Typography', '字体、字号、字重与行距'],
  ['样式美化', 'color-palette', '配色方案', 'Color Palette / Theme Colors', '全站统一的一组颜色'],
  ['样式美化', 'gradient', '渐变色', 'Gradient', '两色之间自然过渡'],
  ['样式美化', 'border-radius', '圆角', 'Border Radius', '把直角磨成圆角'],
  ['样式美化', 'border', '边框', 'Border', '包住元素的一圈描边'],
  ['样式美化', 'icon', '图标', 'Icon', '用图形代替文字表意'],
  ['样式美化', 'ellipsis', '省略号', 'Text Ellipsis (Truncate)', '超长文字截断加省略号'],
  ['样式美化', 'design-system', '设计系统', 'Design System / UI Library', '组件与样式的统一规范'],
]
    /* terms/ai.js */
/**
 * 术语工具箱 · AI 与模型领域词条（core 层）
 * 行格式：[分组, id, 中文名, English, 自写简介]
 */
const TERMS_AI = [
  ['检索与 RAG', 'embedding', '向量嵌入', 'Embedding', '把文本变成一串数字，用距离远近比语义相似。'],
  ['检索与 RAG', 'vector-database', '向量数据库', 'Vector Database', '专存向量并按相似度找最近的片段。'],
  ['检索与 RAG', 'semantic-search', '语义搜索', 'Semantic Search', '按意思找结果，换个说法也能命中。'],
  ['检索与 RAG', 'chunking', '文本分块', 'Chunking', '长文切成小段再喂给检索，别太大也别太碎。'],
  ['检索与 RAG', 'reranking', '重排序', 'Reranking', '粗筛一批后，用更准的模型重排先后。'],
  ['检索与 RAG', 'grounded-answer', '有据回答', 'Grounded Answer', '答案必须落在检索到的资料上。'],
  ['检索与 RAG', 'citation', '引用来源', 'Citation', '在结论旁标出处，方便点回去核对。'],
  ['检索与 RAG', 'query-rewriting', '查询改写', 'Query Rewriting', '把口语问题改写成更容易检索的查询。'],

  ['模型与训练', 'llm', '大语言模型', 'Large Language Model', '读过海量文本、能理解和生成语言的大模型。'],
  ['模型与训练', 'fine-tuning', '微调', 'Fine-tuning', '用自家数据继续训练，把口吻和格式掰到合适。'],
  ['模型与训练', 'quantization', '量化', 'Quantization', '用更低位宽存权重，换更小体积和更快推理。'],
  ['模型与训练', 'multimodal', '多模态', 'Multimodal', '同一个模型既能读文字，也能看图听声音。'],
  ['模型与训练', 'inference', '推理', 'Inference', '训练好的模型根据输入算输出，每次提问都在跑。'],
  ['模型与训练', 'pretraining', '预训练', 'Pretraining', '先用通用语料打底，学语言、代码和常识。'],
  ['模型与训练', 'sft', '监督微调', 'Supervised Fine-Tuning', '用「问—标准答」教模型按指令格式回应。'],
  ['模型与训练', 'rlhf', '人类反馈强化学习', 'RLHF', '按人的偏好打分训奖励模型，再调回答风格。'],
  ['模型与训练', 'moe', '混合专家', 'Mixture of Experts', '每次只叫醒部分专家子网，参数多但计算省。'],
  ['模型与训练', 'attention', '注意力机制', 'Attention', '生成每个词时分配注意力，抓住远处的关键信息。'],
  ['模型与训练', 'transformer', 'Transformer', 'Transformer', '靠注意力撑起来的架构，如今大模型的共同底座。'],
  ['模型与训练', 'open-source-model', '开源模型', 'Open-Source Model', '权重可下载、可自托管微调的模型。'],
  ['模型与训练', 'reasoning-model', '推理模型', 'Reasoning Model', '专门练过多步思考的模型，宁可慢也要对。'],
  ['模型与训练', 'asr', '语音识别', 'ASR', '把说话的声音转成文字。'],
  ['模型与训练', 'tts', '语音合成', 'TTS', '把文字读成自然的人声。'],
  ['模型与训练', 'image-generation', '图像生成', 'Image Generation', '按文字或参考图造出新图，先出草稿再改。'],

  ['推理与评测', 'streaming', '流式输出', 'Streaming', '边生成边吐字，不用等整段写完。'],
  ['推理与评测', 'hallucination', '幻觉', 'Hallucination', '编得像真的，但事实、接口或引用根本不存在。'],
  ['推理与评测', 'prompt-injection', '提示注入', 'Prompt Injection', '在输入或外部内容里夹带指令，想把模型带跑偏。'],
  ['推理与评测', 'guardrail', '护栏', 'Guardrail', '围在模型外的检查，拦越权、敏感内容和坏格式。'],
  ['推理与评测', 'structured-output', '结构化输出', 'Structured Output', '强制按 JSON Schema 返回，代码直接能解析。'],
  ['推理与评测', 'json-mode', 'JSON 模式', 'JSON Mode', '只让模型吐合法 JSON，省掉前后废话。'],
  ['推理与评测', 'model-routing', '模型路由', 'Model Routing', '按难度和成本分派模型，简单的走小模型。'],
  ['推理与评测', 'prompt-caching', '提示缓存', 'Prompt Caching', '重复的长前缀缓存住，后面的请求更便宜更快。'],
  ['推理与评测', 'evaluation', '模型评估', 'Evaluation', '用固定题集和指标量质量，别靠感觉说变好了。'],
  ['推理与评测', 'latency-ttft', '首 token 延迟', 'TTFT', '从发请求到看见第一个字的时间。'],
  ['推理与评测', 'semantic-cache', '语义缓存', 'Semantic Cache', '问题意思差不多，就直接复用旧答案。'],

  ['Agent 与工具', 'agent', '智能体', 'Agent', '会拆步骤、会调工具的 AI，一直干到目标完成。'],
  ['Agent 与工具', 'mcp', '模型上下文协议', 'MCP', '让 AI 客户端用统一方式接工具和数据源。'],
  ['Agent 与工具', 'function-calling', '函数调用', 'Function Calling', '模型按 schema 填好参数，你的代码负责执行。'],
  ['Agent 与工具', 'tool-calling', '工具调用', 'Tool Calling', '模型主动要搜索、查库或跑代码来拿事实。'],
  ['Agent 与工具', 'multi-agent', '多智能体', 'Multi-Agent', '几个分工不同的智能体接力或并行干活。'],
  ['Agent 与工具', 'planning', '任务规划', 'Planning', '先把目标拆成带依赖的步骤，再逐步执行。'],
  ['Agent 与工具', 'memory', '智能体记忆', 'Agent Memory', '跨轮保存偏好和事实，下次接着用。'],
  ['Agent 与工具', 'agent-loop', '智能体循环', 'Agent Loop', '观察、思考、行动、再看结果，直到收工。'],
  ['Agent 与工具', 'react-agent', 'ReAct 智能体', 'ReAct Agent', '边推理边行动，用工具结果校正下一步。'],
  ['Agent 与工具', 'human-in-the-loop', '人工在环', 'Human-in-the-Loop', '高风险动作先让人点头，再继续执行。'],

  ['Prompt 与上下文', 'prompt', '提示词', 'Prompt', '你写给 AI 的指令和说明。'],
  ['Prompt 与上下文', 'context-window', '上下文窗口', 'Context Window', '模型一次能看进去的文本上限。'],
  ['Prompt 与上下文', 'rag', '检索增强生成', 'RAG', '先捞资料再回答，减少瞎编。'],
  ['Prompt 与上下文', 'temperature', '温度参数', 'Temperature', '调随机性，低更稳、高更飘。'],
  ['Prompt 与上下文', 'tokenization', '分词编码', 'Tokenization', '把文本切成模型认的小块，计费和长度都看它。'],
  ['Prompt 与上下文', 'tokenizer', '分词器', 'Tokenizer', '负责文本和 token 互转，各家词表不一样。'],
  ['Prompt 与上下文', 'llm-token', '模型令牌', 'LLM Token', '大模型算文本的最小单位，也常是计费单位。'],
  ['Prompt 与上下文', 'system-prompt', '系统提示词', 'System Prompt', '定角色和规则的总纲，压过单轮用户消息。'],
  ['Prompt 与上下文', 'chain-of-thought', '思维链', 'Chain of Thought', '让模型先分步推理再下结论，难题更准但更慢。'],
  ['Prompt 与上下文', 'knowledge-cutoff', '知识截止日期', 'Knowledge Cutoff', '模型知识停住的那天，之后的事它不知道。'],
  ['Prompt 与上下文', 'top-p', '核采样', 'Top-p', '只在概率累计到 p 的候选里挑，砍掉离谱词。'],
  ['Prompt 与上下文', 'max-tokens', '最大输出长度', 'Max Tokens', '单次回答最多生成多少 token。'],
  ['Prompt 与上下文', 'context-engineering', '上下文工程', 'Context Engineering', '挑、排、压信息，把关键事实塞进有限窗口。'],
  ['Prompt 与上下文', 'prompt-engineering', '提示工程', 'Prompt Engineering', '设计指令、示例和约束，让模型稳定听话。'],
  ['Prompt 与上下文', 'few-shot', '少样本提示', 'Few-shot', '给几个范例，模型照着格式和判断走。'],
  ['AI 编程技巧', 'vibe-coding', 'Vibe Coding', 'Vibe Coding', '用自然语言指挥 AI 写代码'],
  ['AI 编程技巧', 'context', '上下文', 'Context (Context Window)', '模型当前能参考的信息范围'],
  ['AI 编程技巧', 'ai-agent', 'AI 智能体', 'AI Agent (Coding Agent)', '能自己动手改文件的 AI'],
  ['AI 编程技巧', 'rules-file', '规则文件', 'Rules File (CLAUDE.md, AGENTS.md)', '每次对话都生效的项目约定'],
  ['AI 编程技巧', 'plan-first', '先让 AI 做计划', 'Plan Mode / Planning', '先出方案再动手的实现顺序'],
  ['AI 编程技巧', 'checkpoint', '回退', 'Checkpoint / Rollback', '出问题可回到的存档点'],
  ['AI 编程技巧', 'refactoring', '重构', 'Refactoring', '不改行为地整理代码结构'],
  ['AI 编程技巧', 'screenshot-reference', '用截图提需求', 'Screenshot / Reference Image', '用截图说明想要的界面'],
  ['AI 编程技巧', 'model', 'AI 模型', 'AI Model (LLM)', '生成回答的底层大模型'],
  ['AI 编程技巧', 'diff', 'diff', 'Diff', '逐行标出增删的改动视图'],
  ['AI 编程技巧', 'mock-data', '模拟数据', 'Mock Data / Dummy Data', '顶替真实数据的临时样例'],
]
    /* terms/backend.js */
/**
 * 术语工具箱 · 后端领域词条（core 层）
 * 行格式：[分组, id, 中文名, English, 自写简介]
 */
const TERMS_BACKEND = [
  ['服务端', 'middleware', '中间件', 'Middleware', '请求进业务前先过的一道关卡，鉴权跳转都在这。'],
  ['服务端', 'serverless-function', '无服务器函数', 'Serverless Function', '云端按需启动的小函数，不用自己养服务器。'],
  ['服务端', 'message-queue', '消息队列', 'Message Queue', '任务先排队，消费者慢慢处理，削峰解耦。'],
  ['服务端', 'api-gateway', 'API 网关', 'API Gateway', '所有接口的统一门口，鉴权限流路由都放这。'],
  ['服务端', 'monolith', '单体应用', 'Monolith', '功能都装在一个部署单元里，简单直接。'],
  ['服务端', 'microservices', '微服务', 'Microservices', '拆成多个能独立部署的小服务，各管一摊。'],
  ['服务端', 'edge-function', '边缘函数', 'Edge Function', '跑在离用户最近的节点上，专门降延迟。'],

  ['认证与安全', 'authentication', '身份认证', 'Authentication', '先确认你是谁，密码、通行密钥都算。'],
  ['认证与安全', 'authorization', '授权', 'Authorization', '认完人之后，决定你能看什么、能做什么。'],
  ['认证与安全', 'session', '会话', 'Session', '服务端记住的登录状态，翻页仍算已登录。'],
  ['认证与安全', 'cookie', '浏览器 Cookie', 'Cookie', '站点存在浏览器里的小数据，下次访问自动带上。'],
  ['认证与安全', 'token', '访问令牌', 'Token', '证明身份或权限的一串字符，调接口要带。'],
  ['认证与安全', 'oauth', '第三方授权登录', 'OAuth', '用 Google 或 GitHub 登录，密码不交给应用。'],
  ['认证与安全', 'xss', '跨站脚本攻击', 'XSS', '把恶意脚本塞进别人的页面里执行。'],
  ['认证与安全', 'cors', '跨域资源共享', 'CORS', '浏览器规定哪些外站能读你的接口返回。'],
  ['认证与安全', 'rate-limiting', '限流', 'Rate Limiting', '一段时间内只准请求这么多次，防刷也防拖垮。'],
  ['认证与安全', 'csrf', '跨站请求伪造', 'CSRF', '借你已登录的浏览器，偷偷发出你没打算发的请求。'],
  ['认证与安全', 'jwt', 'JSON Web Token', 'JWT', '能携带声明的令牌格式，服务间传身份常用。'],
  ['认证与安全', 'refresh-token', '刷新令牌', 'Refresh Token', '长寿命凭证，用来换新的短命访问令牌。'],
  ['认证与安全', 'mfa', '多因素认证', 'Multi-Factor Authentication', '登录要两种以上验证，密码丢了也不至于失守。'],
  ['认证与安全', 'sso', '单点登录', 'Single Sign-On', '登一次就能进一票关联系统。'],
  ['认证与安全', 'rbac', '基于角色的访问控制', 'RBAC', '权限挂角色，角色派给人，规模化管理。'],
  ['认证与安全', 'least-privilege', '最小权限原则', 'Least Privilege', '只给干活必需的权限，出事也伤得小。'],
  ['认证与安全', 'csp', '内容安全策略', 'Content Security Policy', '用响应头限定页面只能加载哪些脚本，削弱 XSS。'],
  ['认证与安全', 'sql-injection', 'SQL 注入', 'SQL Injection', '把恶意 SQL 混进输入，骗数据库执行。'],
  ['认证与安全', 'encryption', '加密', 'Encryption', '把数据变成密文，只有密钥能还原。'],
  ['认证与安全', 'hashing', '哈希', 'Hashing', '把数据压成固定长度摘要，校验和存密码用。'],
  ['认证与安全', 'secret-management', '密钥管理', 'Secret Management', '集中存放和轮换密钥，别写进仓库。'],

  ['数据库', 'database', '数据库', 'Database', '长期存数据、随时能查能改的系统。'],
  ['数据库', 'table', '数据表', 'Table', '行列组成的网格，一张表放一类东西。'],
  ['数据库', 'schema', '数据模式', 'Schema', '数据长什么样的说明书，字段类型关系都写清。'],
  ['数据库', 'primary-key', '主键', 'Primary Key', '一行数据的唯一身份证。'],
  ['数据库', 'foreign-key', '外键', 'Foreign Key', '指向另一张表主键，把相关记录拴住。'],
  ['数据库', 'index', '索引', 'Index', '给列建的目录，查得快但写入更贵。'],
  ['数据库', 'sql', 'SQL', 'SQL', '关系数据库的通用查询语言。'],
  ['数据库', 'join', '联表查询', 'Join', '按关联条件把多张表拼起来查。'],
  ['数据库', 'transaction', '事务', 'Transaction', '多步操作绑成一体，要么全成要么全退。'],
  ['数据库', 'acid', 'ACID', 'ACID', '事务的四条底线：原子、一致、隔离、持久。'],
  ['数据库', 'migration', '数据库迁移', 'Migration', '用版本化脚本安全改表结构。'],
  ['数据库', 'orm', '对象关系映射', 'ORM', '用对象和代码操作表，少写样板 SQL。'],
  ['数据库', 'one-to-many', '一对多', 'One-to-Many', '一条记录对应多条，比如作者与文章。'],

  ['API 与请求', 'api', 'API', 'API', '软件之间说好的沟通口，按格式收发数据。'],
  ['API 与请求', 'rest-api', 'REST 接口', 'REST API', '网址代表资源，方法代表动作的接口风格。'],
  ['API 与请求', 'request', '请求', 'Request', '你发给服务器的消息，含方法、地址和正文。'],
  ['API 与请求', 'response', '响应', 'Response', '服务器回给你的状态、头和内容。'],
  ['API 与请求', 'http-status-code', 'HTTP 状态码', 'HTTP Status Code', '三位数结果暗号，200 成功、404 找不到。'],
  ['API 与请求', 'webhook', '网络钩子', 'Webhook', '事件发生时，别家主动往你的网址推消息。'],
  ['API 与请求', 'get-method', 'GET 方法', 'GET Method', '按地址读取资源，通常不改数据。'],
  ['API 与请求', 'post-method', 'POST 方法', 'POST Method', '提交数据，一般用来创建或触发动作。'],
  ['API 与请求', 'delete-method', 'DELETE 方法', 'DELETE Method', '请求删掉某个资源。'],
  ['API 与请求', 'graphql', 'GraphQL', 'GraphQL', '客户端点名要哪些字段，一次查询刚好够用。'],
  ['API 与请求', 'grpc', 'gRPC', 'gRPC', '基于 HTTP/2 和强类型契约的高性能远程调用。'],
  ['API 与请求', 'pagination-api', '接口分页', 'API Pagination', '长列表一页页返回，别一次拉光。'],
  ['API 与请求', 'idempotency', '幂等性', 'Idempotency', '做一次和做多次结果一样，重试不会多出副作用。'],
  ['API 与请求', 'retry', '重试', 'Retry', '失败后按策略再试几次，扛住短暂抖动。'],
  ['API 与请求', 'timeout', '超时', 'Timeout', '等太久就放弃，别让请求一直挂着。'],
  ['API 与请求', 'circuit-breaker', '熔断', 'Circuit Breaker', '下游连挂就暂时不调，避免雪崩。'],
  ['API 与请求', 'request-body', '请求体', 'Request Body', '请求里装主要内容的部分，JSON 和文件都在这。'],
  ['数据与登录', 'crud', 'CRUD', 'CRUD (Create · Read · Update · Delete)', '数据的新建查看修改删除'],
  ['数据与登录', 'social-login', '第三方登录', 'Social Login (OAuth)', '借用第三方账号完成登录'],
  ['数据与登录', 'cache', '缓存', 'Cache', '存放热点数据的快速存储层，读取比源站或数据库更快。'],
  ['数据与登录', 'storage', '文件存储', 'File Storage / Upload', '上传文件的存放与读取'],
  ['数据与登录', 'payment', '支付接入', 'Payment Integration (PG)', '接入收款渠道与订单回调'],
  ['数据与登录', 'baas', '后端服务', 'BaaS (Supabase, Firebase)', '租用现成的后端能力'],
  ['数据与登录', 'admin-page', '管理后台', 'Admin Page / Dashboard', '仅运营者可进的内部页面'],
  ['数据与登录', 'websocket', 'WebSocket', 'WebSocket', '双向长连接，服务端可主动推'],
  ['数据与登录', 'rate-limit', '请求限流', 'Rate Limit', '限制单位时间内的请求次数'],
]
    /* terms/product.js */
/**
 * 术语工具箱 · 产品领域词条（core 层）
 * 行格式：[分组, id, 中文名, English, 自写简介]
 */
const TERMS_PRODUCT = [
  ['策略与优先级', 'user-story', '用户故事', 'User Story', '用「作为谁、想做什么、为了什么」写需求。'],
  ['策略与优先级', 'mvp', '最小可行产品', 'MVP', '用最小功能验证核心假设，先学再做大。'],
  ['策略与优先级', 'roadmap', '产品路线图', 'Roadmap', '按时间和主题排的下一步计划，用来对齐。'],
  ['策略与优先级', 'backlog', '待办积压', 'Backlog', '排好优先级的候选工作清单，随时取用。'],
  ['策略与优先级', 'acceptance-criteria', '验收标准', 'Acceptance Criteria', '判定需求做没做完的可检查条件。'],
  ['策略与优先级', 'rice-prioritization', 'RICE 优先级', 'RICE Prioritization', '覆盖面、影响、信心、成本四因子打分排序。'],
  ['策略与优先级', 'moscow', 'MoSCoW 分级', 'MoSCoW', '必须有、应该有、可以有、这次不做。'],
  ['策略与优先级', 'kano-model', 'Kano 模型', 'Kano Model', '分基本型、期望型、兴奋型，解释加分与翻车。'],
  ['策略与优先级', 'value-proposition', '价值主张', 'Value Proposition', '一句话说清为谁解决什么、凭啥更好。'],
  ['策略与优先级', 'pmf', '产品市场契合', 'Product-Market Fit', '产品正好接住真实需求，用户会主动回来。'],

  ['产品状态', 'loading-state', '加载状态', 'Loading State', '转圈、进度条或忙碌按钮，告诉你在处理。'],
  ['产品状态', 'empty-state', '空状态', 'Empty State', '没数据时的占位页，顺手指条下一步。'],
  ['产品状态', 'error-state', '错误状态', 'Error State', '说清出了什么事，并给出能做的补救。'],
  ['产品状态', 'edge-case', '边界情况', 'Edge Case', '少见但真会发生的输入组合，不处理就翻车。'],

  ['体验反馈', 'toast', '轻提示', 'Toast', '角落闪一下的确认，不打断手头的事。'],
  ['体验反馈', 'optimistic-ui', '乐观更新', 'Optimistic UI', '先当成功改界面，失败了再退回并纠正。'],
  ['体验反馈', 'cognitive-load', '认知负荷', 'Cognitive Load', '看懂界面要费多少脑力，太高就放弃。'],
  ['体验反馈', 'discoverability', '可发现性', 'Discoverability', '功能能不能被一眼找到，藏深了等于没有。'],
  ['体验反馈', 'usability', '可用性', 'Usability', '好不好学、好不好用、少不少出错。'],
  ['体验反馈', 'pain-point', '痛点', 'Pain Point', '用户完成目标时真正卡住、难受的地方。'],
  ['体验反馈', 'social-proof', '社会认同', 'Social Proof', '用评价、案例和使用人数降低犹豫。'],
  ['体验反馈', 'cta', '行动号召', 'Call to Action', '引导下一步的按钮或文案，比如免费试用。'],

  ['研究与指标', 'user-persona', '用户画像', 'User Persona', '用典型角色概括目标用户的动机与约束。'],
  ['研究与指标', 'a-b-testing', 'A/B 测试', 'A/B Testing', '随机分组比两个版本，用同一指标判优劣。'],
  ['研究与指标', 'conversion-rate', '转化率', 'Conversion Rate', '完成目标动作的人占多少，衡量漏斗通不通。'],
  ['研究与指标', 'funnel', '转化漏斗', 'Funnel', '把关键路径拆成步骤，看人从哪一层掉出去。'],
  ['研究与指标', 'retention', '留存', 'Retention', '过段时间还回不回来，比下载量更能说明价值。'],
  ['研究与指标', 'north-star-metric', '北极星指标', 'North Star Metric', '最能代表长期价值的那一个核心指标。'],
  ['研究与指标', 'analytics', '数据分析', 'Analytics', '采集并解读使用行为，验证假设、发现异常。'],
  ['研究与指标', 'competitive-analysis', '竞品分析', 'Competitive Analysis', '比较对手定位与体验，找差异化和必补的基线。'],

  ['用户流程', 'progressive-disclosure', '渐进式披露', 'Progressive disclosure', '常用的先露出来，进阶的按需展开。'],
  ['用户流程', 'user-journey', '用户旅程', 'User Journey', '从认知到完成目标的全程，标出触点与情绪起伏。'],
  ['用户流程', 'user-flow', '用户流程', 'User Flow', '完成一件事的页面与决策路径图。'],
  ['用户流程', 'wireframe', '线框图', 'Wireframe', '只画结构和层级的低保真草图。'],
  ['用户流程', 'information-architecture', '信息架构', 'Information Architecture', '内容的分类、导航和命名体系。'],
  ['用户流程', 'onboarding', '新手引导', 'Onboarding', '帮新用户尽快摸到第一次「原来这么有用」。'],
]
    /* terms/tech.js */
/**
 * 术语工具箱 · 技术通识领域词条（core 层）
 * 行格式：[分组, id, 中文名, English, 自写简介]
 */
const TERMS_TECH = [
  ['部署与基础设施', 'environment-variable', '环境变量', 'Environment Variable', '放在运行环境里的配置，密钥也藏这。'],
  ['部署与基础设施', 'domain', '域名', 'Domain', '网站好记的名字，把人带到你的服务器。'],
  ['部署与基础设施', 'dns', '域名系统', 'DNS', '把域名翻译成机器能连的地址，互联网电话簿。'],
  ['部署与基础设施', 'cdn', '内容分发网络', 'CDN', '把静态文件放到离用户近的节点，下载更快。'],
  ['部署与基础设施', 'caching', '缓存策略', 'Caching', '决定什么结果暂存、存多久、何时失效，减少重复计算和请求。'],
  ['部署与基础设施', 'unit-test', '单元测试', 'Unit Test', '只测一小块函数，跑得快、定位准。'],
  ['部署与基础设施', 'integration-test', '集成测试', 'Integration Test', '检查几块拼起来是否合拍。'],
  ['部署与基础设施', 'e2e-test', '端到端测试', 'E2E Test', '模拟真人把整条路径走一遍。'],
  ['部署与基础设施', 'mock', '模拟对象', 'Mock', '测试里的假依赖，让测试又快又稳。'],
  ['部署与基础设施', 'semantic-versioning', '语义化版本', 'Semantic Versioning', '主次修订三个数字表达兼容性。'],
  ['部署与基础设施', 'release', '发布', 'Release', '把某个版本正式交付出去，并留下标记。'],
  ['部署与基础设施', 'build', '构建', 'Build', '把源码编译打包成能运行的产物。'],
  ['部署与基础设施', 'ci-cd', '持续集成与交付', 'CI/CD', '合并就自动测、自动构建、按流水线部署。'],
  ['部署与基础设施', 'docker', 'Docker', 'Docker', '把应用和依赖装进镜像，环境可复制。'],
  ['部署与基础设施', 'rollback', '回滚', 'Rollback', '线上出问题就退回上一个正常版本。'],
  ['部署与基础设施', 'visual-regression', '视觉回归测试', 'Visual Regression Testing', '截图对比，抓界面意外变样。'],
  ['部署与基础设施', 'smoke-test', '冒烟测试', 'Smoke Test', '先跑最关键路径，确认没起火。'],
  ['部署与基础设施', 'code-coverage', '代码覆盖率', 'Code Coverage', '测试跑到了多少行和分支。'],
  ['部署与基础设施', 'error-tracking', '错误追踪', 'Error Tracking', '线上自动收集异常和堆栈。'],

  ['路由与渲染', 'hydration', '水合', 'Hydration', '服务端先出 HTML，浏览器再挂上交互。'],
  ['路由与渲染', 'client-component', '客户端组件', 'Client Component', '在浏览器里跑，能用状态和浏览器能力。'],
  ['路由与渲染', 'server-component', '服务端组件', 'Server Component', '在服务器渲染，直接取数据、少发 JS。'],
  ['路由与渲染', 'routing', '路由', 'Routing', '把网址映射到对应页面。'],
  ['路由与渲染', 'dynamic-route', '动态路由', 'Dynamic Route', '网址里留可变段，一份模板服务多条内容。'],
  ['路由与渲染', 'lazy-loading', '懒加载', 'Lazy loading', '真要用到时才加载图片或模块。'],
  ['路由与渲染', 'code-splitting', '代码分割', 'Code splitting', '把 JS 拆小块，按页面需要再下载。'],
  ['路由与渲染', 'ssr', '服务端渲染', 'Server-Side Rendering', '服务器先生成 HTML，首屏快也利于抓取。'],

  ['React', 'component', 'React 组件', 'React Component', '可复用的界面积木，结构、样式和交互装在一起。'],
  ['React', 'props', '属性传参', 'Props', '父组件传给子组件的只读参数。'],
  ['React', 'state', '组件状态', 'State', '组件自己记住、变了就重渲染的数据。'],
  ['React', 'hook', '钩子函数', 'Hook', '以 use 开头的小函数，接状态和副作用。'],
  ['开发基础', 'frontend', '前端', 'Frontend', '用户看得见点得到的界面层'],
  ['开发基础', 'backend', '后端', 'Backend', '看不见的数据与逻辑层'],
  ['开发基础', 'server', '服务器', 'Server', '长期在线响应请求的机器'],
  ['开发基础', 'html-css-js', 'HTML · CSS · JavaScript', 'HTML / CSS / JavaScript', '网页的骨架、样式与行为'],
  ['开发基础', 'framework', '框架', 'Framework', '提供骨架与约定的开发底座'],
  ['开发基础', 'package', '包 · 库', 'Package / Library (npm)', '装好即用的现成功能包'],
  ['开发基础', 'localhost', '本地主机', 'Localhost', '只在本机可访问的调试地址'],
  ['开发基础', 'terminal', '终端', 'Terminal / Command Line', '敲命令操作系统的窗口'],
  ['开发基础', 'repository', '仓库', 'Repository (GitHub)', '存放代码与提交历史的仓库'],
  ['开发基础', 'env-variable', '环境变量与 API 密钥', 'Environment Variable / API Key', '密钥等配置的外部存放处'],
  ['开发基础', 'debugging', '调试', 'Bug / Debugging', '定位并修掉程序异常'],
  ['开发基础', 'error-message', '错误信息', 'Error Message', '报错原文，可直接喂给 AI'],
  ['开发基础', 'console', '开发者工具', 'DevTools / Console', '浏览器里看报错与日志的面板'],
  ['开发基础', 'typescript', 'TypeScript', 'TypeScript', '带类型约束的 JavaScript'],
  ['开发基础', 'nodejs', 'Node.js', 'Node.js', '让 JS 跑在浏览器外的运行时'],
  ['开发基础', 'react', 'React', 'React', '用组件拼页面的前端库'],
  ['开发基础', 'async', '异步', 'Asynchronous (async / await)', '等待耗时操作时不阻塞后续'],
  ['开发基础', 'lint', '代码检查', 'Lint / Linter (ESLint)', '运行前检查代码规范的工具'],
  ['部署与基础设施', 'deploy', '部署', 'Deploy / Deployment', '把构建产物发布到目标环境，让使用者访问。'],
  ['部署与基础设施', 'hosting', '托管', 'Hosting (Vercel, Netlify)', '托管静态站点与函数的平台'],
  ['部署与基础设施', 'serverless', 'Serverless', 'Serverless', '按调用计费、免运维的运行方式'],
  ['部署与基础设施', 'https', 'HTTPS', 'HTTPS / SSL', '加密传输，地址栏显示小锁'],
  ['部署与基础设施', 'open-graph', '链接预览', 'Open Graph (OG Image)', '分享链接时的预览卡片'],
  ['部署与基础设施', 'favicon', '网站图标', 'Favicon', '标签页上的小图标'],
  ['部署与基础设施', 'redirect', '重定向', 'Redirect (301 / 302)', '把旧地址跳转到新地址'],
  ['部署与基础设施', 'environments', '开发 / 测试 / 生产环境', 'Development / Staging / Production', '开发、预发与线上的隔离'],
  ['部署与基础设施', 'logs', '日志', 'Logs', '运行时留下的排错记录'],
  ['部署与基础设施', 'cron', '定时任务', 'Cron Job', '按固定时间自动执行的后台任务。'],
]
    /* terms/game.js */
/**
 * 术语工具箱 · 游戏开发领域词条（core 层）
 * 行格式：[分组, id, 中文名, English, 自写简介]
 *
 * 术语名与英文名参考游戏开发术语文章 / 公开术语表；简介全部自己写，
 * 不复制参考文章的段落、示例或提示词。
 */
const TERMS_GAME = [
  ['性能与优化', 'frame-rate', '帧率', 'Frame Rate', '每秒真正画出的画面数，稳定比峰值更重要。'],
  ['性能与优化', 'frame-time', '帧时间', 'Frame Time', '一帧实际占用的墙钟时间，性能预算按目标帧率分配。'],
  ['性能与优化', 'draw-call', '绘制调用', 'DrawCall', 'CPU 告诉 GPU 画一批东西的一次调用，次数越多越容易卡。'],
  ['性能与优化', 'batching', '合批', 'Batching', '把材质和渲染状态相近的物体合起来画，减少 DrawCall。'],
  ['性能与优化', 'instancing', '实例化', 'Instancing', '同一个模型复制很多份时，一次提交画出所有实例。'],
  ['性能与优化', 'lod', '多级细节', 'LOD', '按距离切换模型精细度，远处用低模省性能。'],
  ['性能与优化', 'mipmap', '纹理金字塔', 'Mipmap', '纹理预先生成多级缩小版，远处采样更稳也更省。'],
  ['性能与优化', 'occlusion-culling', '遮挡剔除', 'Occlusion Culling', '被墙或地形挡住的物体不提交渲染。'],
  ['性能与优化', 'frustum-culling', '视锥剔除', 'Frustum Culling', '摄像机视野外的物体直接跳过。'],
  ['性能与优化', 'lightmap', '光照贴图', 'Lightmap', '把静态光照预计算到贴图里，运行时直接采样。'],

  ['渲染与画面', 'pbr', '基于物理的渲染', 'PBR', '用材质参数模拟真实光照，金属度和粗糙度决定反光。'],
  ['渲染与画面', 'normal-map', '法线贴图', 'Normal Map', '用贴图改变表面法线，在不增加面数的情况下表现凹凸细节。'],
  ['渲染与画面', 'post-processing', '后处理', 'Post-processing', '画面渲染完后再加泛光、景深、色调等效果。'],
  ['渲染与画面', 'anti-aliasing', '抗锯齿', 'Anti-aliasing', '把模型边缘的锯齿磨平，常见 MSAA、TAA。'],
  ['渲染与画面', 'shadow-map', '阴影贴图', 'Shadow Map', '从光源视角先渲染深度，判断哪里该有阴影。'],
  ['渲染与画面', 'vfx', '视觉特效', 'VFX', '粒子、拖尾、光效这类视觉特效的统称。'],
  ['渲染与画面', 'material', '材质', 'Material', '把着色器、贴图和表面参数组合起来，决定物体外观。'],
  ['渲染与画面', 'render-pipeline', '渲染管线', 'Render Pipeline', '把场景变成最终画面的一整套渲染步骤。'],

  ['玩法与战斗', 'game-loop', '游戏循环', 'Game Loop', '游戏每帧重复执行的输入、更新、渲染循环。'],
  ['玩法与战斗', 'state-machine', '状态机', 'State Machine', '把角色行为拆成状态和切换条件，避免一堆 if。'],
  ['玩法与战斗', 'behavior-tree', '行为树', 'Behavior Tree', '用树状节点组织 AI 决策，比硬编码更好调。'],
  ['玩法与战斗', 'prefab', '预制体', 'Prefab', '预先组装好的对象模板，运行时复制到场景里。'],
  ['玩法与战斗', 'object-pool', '对象池', 'Object Pool', '子弹、特效反复创建销毁太贵，提前池化复用。'],
  ['玩法与战斗', 'hitbox', '命中判定框', 'Hitbox', '攻击或受击的实际判定范围，通常看不见。'],
  ['玩法与战斗', 'hitstun', '受击硬直', 'Hitstun', '被打中后短暂不能行动的时间，影响连招节奏。'],
  ['玩法与战斗', 'i-frames', '无敌帧', 'I-frames', '动作期间暂时免疫攻击判定的帧，常用于闪避。'],
  ['玩法与战斗', 'input-buffer', '输入缓冲', 'Input Buffer', '提前按下的指令先存着，等动作结束再执行。'],
  ['玩法与战斗', 'coyote-time', '土狼时间', 'Coyote Time', '刚走出平台边缘还能起跳的宽限时间。'],
  ['玩法与战斗', 'jump-buffer', '跳跃缓冲', 'Jump Buffer', '落地前提前按跳，落地瞬间自动起跳。'],
  ['玩法与战斗', 'hit-feel', '打击感', 'Hit Feel', '命中时的停顿、震动、音效和特效共同造成的爽感。'],

  ['网络与同步', 'lockstep', '帧同步', 'Lockstep', '所有客户端按同样指令推进，只同步输入。'],
  ['网络与同步', 'state-sync', '状态同步', 'State Sync', '服务器同步位置、血量等状态，客户端负责表现。'],
  ['网络与同步', 'client-prediction', '客户端预测', 'Client Prediction', '客户端先按本地输入动起来，再等服务器校正。'],
  ['网络与同步', 'server-authority', '服务器权威', 'Server Authority', '关键结果由服务器说了算，客户端只提交操作。'],
  ['网络与同步', 'lag-compensation', '延迟补偿', 'Lag Compensation', '服务器回看过去时刻，补偿高延迟玩家的命中。'],
  ['网络与同步', 'rollback-netcode', '回滚网络', 'Rollback Netcode', '发现输入不一致就回滚重算，常见于格斗游戏。'],
  ['网络与同步', 'matchmaking', '匹配', 'Matchmaking', '按段位、延迟和模式把玩家凑成一局。'],
  ['网络与同步', 'anti-cheat', '反作弊', 'Anti-cheat', '检测外挂、改内存和异常输入的保护措施。'],

  ['关卡与设计', 'level-design', '关卡设计', 'Level Design', '安排空间、敌人、奖励和节奏，让关卡有起承转合。'],
  ['关卡与设计', 'greybox', '灰盒 / 白盒', 'Greybox / Whitebox', '用简单几何体占位验证路线、比例与玩法，再替换正式美术。'],
  ['关卡与设计', 'difficulty-curve', '难度曲线', 'Difficulty Curve', '难度随进度变化的曲线，决定什么时候加压。'],
  ['关卡与设计', 'save-point', '存档点', 'Save Point', '玩家死亡或退出后可以回到的存档位置。'],
  ['关卡与设计', 'readability', '可读性', 'Readability', '玩家能否一眼看清敌人、危险和可交互物。'],

  ['运营与商业', 'user-acquisition', '买量', 'User Acquisition', '通过广告、渠道和活动获取新玩家。'],
  ['运营与商业', 'd1-retention', '次日留存', 'D1 Retention', '新增玩家第二天还回来的比例。'],
  ['运营与商业', 'arpu', '每用户平均收入', 'ARPU', '平均每个用户带来的收入。'],
  ['运营与商业', 'ltv', '生命周期价值', 'LTV', '一个玩家从进入到流失预计贡献的总收入。'],
  ['运营与商业', 'gacha', '抽卡', 'Gacha', '用随机抽取角色或道具的付费玩法。'],
  ['运营与商业', 'battle-pass', '战斗通行证', 'Battle Pass', '按赛季卖任务线和奖励的通行证。'],
  ['运营与商业', 'hotfix', '热修复', 'Hotfix', '针对线上问题的小范围紧急修复，是否重发客户端取决于改动内容。'],
  ['运营与商业', 'season', '赛季', 'Season', '按周期重置段位和内容的运营赛季。'],

  // 以下 60 条来自本机笔记库的 TA 教材与 UE 笔记，简介按词库风格重新撰写。
  ['帧管线与延迟', 'input-latency', '输入延迟', 'Input Latency', '从玩家输入到画面反馈出现之间的时间。'],
  ['帧管线与延迟', 'frame-pacing', '帧节奏', 'Frame Pacing', '控制每帧开始与提交的节奏，减少忽快忽慢。'],
  ['帧管线与延迟', 'jitter', '抖动', 'Jitter', '模拟时间与显示间隔对不上造成的轻微不规律。'],
  ['帧管线与延迟', 'delta-time', '帧间隔时间', 'Delta Time', '引擎提供给逻辑帧的间隔时间，用于让运动与帧率解耦。'],
  ['帧管线与延迟', 'swap-chain', '交换链', 'Swap Chain', '管理前后缓冲轮换和画面提交的一组缓冲区。'],
  ['帧管线与延迟', 'vertical-sync', '垂直同步', 'VSync', '让画面交换等待显示刷新，用延迟换不撕裂。'],
  ['帧管线与延迟', 'screen-tearing', '画面撕裂', 'Screen Tearing', '同一屏里出现两帧内容拼接，常见于未开垂直同步。'],
  ['帧管线与延迟', 'variable-refresh-rate', '可变刷新率', 'VRR', '让显示器跟随游戏输出节奏调整刷新率。'],
  ['帧管线与延迟', 'front-back-buffer', '前后缓冲', 'Front / Back Buffer', '一个正在显示，一个负责绘制，完成后交换。'],
  ['帧管线与延迟', 'game-thread', '游戏线程', 'Game Thread', '跑 Tick、玩法、动画和物理等游戏逻辑的线程。'],
  ['帧管线与延迟', 'render-thread', '渲染线程', 'Render Thread', '做可见性、剔除、排序并构建渲染命令的线程。'],
  ['帧管线与延迟', 'rhi-thread', 'RHI 线程', 'RHI Thread', '把渲染命令翻译成具体图形 API 调用的线程。'],

  ['材质与光照', 'albedo', '基础色', 'Albedo / BaseColor', '表面自身的颜色，不包含高光和光照结果。'],
  ['材质与光照', 'ambient-occlusion', '环境光遮蔽', 'Ambient Occlusion', '近似缝隙和接触处更难被环境光照到的效果。'],
  ['材质与光照', 'substrate', 'Substrate', 'Substrate', 'UE 的材质框架，用可组合的物质板描述表面与介质。'],
  ['材质与光照', 'slab', '物质板', 'Slab', 'Substrate 的基本材质单元，组合界面与介质属性。'],
  ['材质与光照', 'f0', '法线入射反射率', 'F0', '正对表面时的镜面反射比例，电介质通常较低。'],
  ['材质与光照', 'f90', '掠射角反射率', 'F90', '视线贴近表面时的镜面反射颜色与强度。'],
  ['材质与光照', 'mean-free-path', '平均自由程', 'Mean Free Path', '光在介质中发生下一次作用前的平均行进距离。'],
  ['材质与光照', 'gbuffer', '几何缓冲', 'GBuffer', '延迟渲染里保存法线、材质等几何属性的缓冲集合。'],
  ['材质与光照', 'lumen', 'Lumen', 'Lumen', 'UE 的动态全局光照与反射系统。'],
  ['材质与光照', 'surface-cache', '表面缓存', 'Surface Cache', 'Lumen 用来近似场景表面材质与光照的数据缓存。'],
  ['材质与光照', 'distance-field', '距离场', 'Distance Field', '记录空间位置到表面距离的数据，可用于追踪与阴影。'],
  ['材质与光照', 'virtual-shadow-map', '虚拟阴影贴图', 'Virtual Shadow Map', '按需分配阴影分辨率的 UE 阴影系统。'],

  ['UE 渲染', 'base-pass', '基础通道', 'Base Pass', '将几何与材质提交到主要着色阶段；延迟渲染中会写入 GBuffer。'],
  ['UE 渲染', 'depth-prepass', '深度预通道', 'Depth Prepass', '先写深度再正式着色，用来减少重复像素着色。'],
  ['UE 渲染', 'overdraw', '过度绘制', 'Overdraw', '同一像素被反复绘制，半透明和粒子容易放大成本。'],
  ['UE 渲染', 'nanite', 'Nanite', 'Nanite', 'UE 的虚拟化几何系统，按可见细节流送并渲染高密网格。'],
  ['UE 渲染', 'fallback-mesh', '降级网格', 'Fallback Mesh', 'Nanite 网格在光追等场景使用的低精度替代表示。'],
  ['UE 渲染', 'megalights', 'MegaLights', 'MegaLights', '面向大量动态光源的 UE 照明系统，强调可扩展光照与阴影。'],
  ['UE 渲染', 'world-position-offset', '世界位置偏移', 'World Position Offset', '在材质里偏移顶点位置，常用于植被和顶点动画。'],
  ['UE 渲染', 'temporal-super-resolution', '时序超分', 'Temporal Super Resolution', '累积多帧信息重建高分辨率画面的 UE 超分方案。'],
  ['UE 渲染', 'motion-vector', '运动矢量', 'Motion Vector', '记录画面内容在相邻帧间的屏幕空间运动，供时序重建使用。'],
  ['UE 渲染', 'tonemapper', '色调映射', 'Tonemapper', '把高动态范围颜色映射到显示器可呈现的范围。'],
  ['UE 渲染', 'color-grading', '色彩分级', 'Color Grading', '统一调整画面的色偏、对比和饱和度。'],
  ['UE 渲染', 'lookup-table', '颜色查找表', 'Color Lookup Table', '用查表方式做色彩映射，常用于风格化调色。'],

  ['特效与动画', 'niagara', 'Niagara', 'Niagara', 'UE 的粒子与视觉特效系统。'],
  ['特效与动画', 'emitter', '发射器', 'Emitter', '特效里的行为单元，负责一类粒子的生成、更新与渲染。'],
  ['特效与动画', 'effect-type', '效果类型', 'Effect Type', 'Niagara 的项目级预算、剔除与伸缩规则资产。'],
  ['特效与动画', 'spawn-index', '生成索引', 'Spawn Index', '给粒子生成顺序编号，可用于分组或对齐行为。'],
  ['特效与动画', 'simulation-stage', '模拟阶段', 'Simulation Stage', '在 GPU 上执行迭代模拟的 Niagara 阶段。'],
  ['特效与动画', 'data-interface', '数据接口', 'Data Interface', 'Niagara 读取网格、曲线、音频等外部数据的通道。'],
  ['特效与动画', 'subuv', '序列帧', 'SubUV', '把一张图集切成多帧，用于粒子的翻页动画。'],
  ['特效与动画', 'ribbon-trail', '拖尾', 'Ribbon / Trail', '沿运动轨迹生成的条带，常用于刀光、尾迹和轨迹线。'],
  ['特效与动画', 'blend-space', '混合空间', 'Blend Space', '按速度、方向等参数在多段动画之间连续混合。'],
  ['特效与动画', 'animation-montage', '动画蒙太奇', 'Animation Montage', '把动画片段编排成可打断、可触发的一次性动作。'],
  ['特效与动画', 'control-rig', '控制绑定', 'Control Rig', '在引擎里直接控制骨骼和制作程序化动画的绑定系统。'],
  ['特效与动画', 'skeletal-mesh', '骨骼网格体', 'Skeletal Mesh', '带骨骼与蒙皮信息、可做骨骼动画的网格资产。'],

  ['资产与工具链', 'material-instance', '材质实例', 'Material Instance', '继承母材质，只暴露允许的参数，避免复制整套材质。'],
  ['资产与工具链', 'material-parameter-collection', '材质参数集合', 'Material Parameter Collection', '一组全局材质参数，可让多个材质共享同一控制值。'],
  ['资产与工具链', 'editor-utility-widget', '编辑器工具控件', 'Editor Utility Widget', '用 UMG 搭建的编辑器工具面板。'],
  ['资产与工具链', 'editor-utility-blueprint', '编辑器工具蓝图', 'Editor Utility Blueprint', '在编辑器里执行资产与场景操作的蓝图工具。'],
  ['资产与工具链', 'data-validation', '数据校验', 'Data Validation', '在保存或提交资产时执行规则检查，提前拦截坏数据。'],
  ['资产与工具链', 'interchange', 'Interchange', 'Interchange', 'UE 的资产导入框架，统一不同文件格式的导入流程。'],
  ['资产与工具链', 'datasmith', 'Datasmith', 'Datasmith', '把 DCC、CAD 等外部数据导入 UE 的工具链。'],
  ['资产与工具链', 'visual-dataprep', '可视化数据准备', 'Visual Dataprep', '用可视化规则批量清理和转换导入资产。'],
  ['资产与工具链', 'asset-registry', '资产注册表', 'Asset Registry', '不加载资产也能查询路径、类型和依赖等信息的索引。'],
  ['资产与工具链', 'commandlet', '命令行任务', 'Commandlet', '让编辑器以无界面方式执行指定批处理任务。'],
  ['资产与工具链', 'unreal-automation-tool', '虚幻自动化工具', 'Unreal Automation Tool', '用 RunUAT 驱动打包、Cook 和自动化测试。'],
  ['资产与工具链', 'cook', '资产烘焙', 'Cook', '把源资产转换成目标平台可直接加载的格式。'],

  // Godot 官方文档：核心概念、脚本、资源与常用节点。
  ['Godot 引擎', 'godot-node', '节点', 'Node', '场景树里的基本组成单位，职责单一，可自由组合。'],
  ['Godot 引擎', 'godot-scene', '场景', 'Scene', '由节点组成、可保存和实例化的功能单元。'],
  ['Godot 引擎', 'godot-scene-tree', '场景树', 'Scene Tree', '组织当前运行节点的树结构，管理生命周期与处理顺序。'],
  ['Godot 引擎', 'godot-signal', '信号', 'Signal', '节点状态变化时发出的通知，用来解耦对象之间的调用。'],
  ['Godot 引擎', 'godot-gdscript', 'GDScript', 'GDScript', 'Godot 的原生脚本语言，语法简洁，和引擎 API 结合紧密。'],
  ['Godot 引擎', 'godot-gdextension', 'GDExtension', 'GDExtension', '用 C++ 等原生语言扩展 Godot 的接口，不必重编整个引擎。'],
  ['Godot 引擎', 'godot-resource', '资源', 'Resource', '可保存、加载和共享的数据资产基类。'],
  ['Godot 引擎', 'godot-packed-scene', '打包场景', 'PackedScene', '可保存并反复实例化的场景资源。'],
  ['Godot 引擎', 'godot-autoload', '自动加载', 'Autoload', '项目启动时自动挂到场景树的全局节点，常用于共享状态和服务。'],
  ['Godot 引擎', 'godot-input-map', '输入映射', 'Input Map', '把按键、手柄等物理输入映射成语义动作。'],
  ['Godot 引擎', 'godot-node-path', '节点路径', 'NodePath', '指向场景中某个节点的路径，用于取得节点引用。'],
  ['Godot 引擎', 'godot-export', '导出变量', '@export', '把脚本变量暴露到检查器，便于在编辑器里调参。'],
  ['Godot 引擎', 'godot-onready', '就绪赋值', '@onready', '等节点进入场景树并准备好后再初始化引用。'],
  ['Godot 引擎', 'godot-tool-script', '工具脚本', '@tool', '让脚本在编辑器中也执行，用于可视化预览和编辑器工具。'],
  ['Godot 引擎', 'godot-process', '空闲帧处理', '_process', '每个渲染帧运行一次，适合非物理的常规更新。'],
  ['Godot 引擎', 'godot-physics-process', '物理帧处理', '_physics_process', '按固定物理步长运行，适合移动、碰撞和物理逻辑。'],
  ['Godot 引擎', 'godot-control', '控件', 'Control', 'Godot GUI 控件的基类，负责界面布局与交互。'],
  ['Godot 引擎', 'godot-character-body', '角色控制器', 'CharacterBody2D / 3D', '带移动与碰撞求解接口的角色节点，适合角色控制。'],
  ['Godot 引擎', 'godot-area', '区域检测', 'Area2D / 3D', '检测进入、离开和重叠的区域节点，不直接产生碰撞推挤。'],
  ['Godot 引擎', 'godot-tilemap-layer', '瓦片图层', 'TileMapLayer', '用网格瓦片搭建 2D 地图的一层，可单独管理碰撞和渲染。'],
  ['Godot 引擎', 'godot-navigation-agent', 'Godot 导航代理', 'NavigationAgent2D / 3D', '在导航区域内寻路并输出移动方向的 Godot 代理节点。'],
  ['Godot 引擎', 'godot-animation-player', '动画播放器', 'AnimationPlayer', '播放和切换动画资源，可驱动属性、方法和音效。'],
  ['Godot 引擎', 'godot-animation-tree', '动画树', 'AnimationTree', '用状态机和混合图组织复杂动画切换。'],
  ['Godot 引擎', 'godot-editor-plugin', '编辑器插件', 'EditorPlugin', '扩展 Godot 编辑器界面与工作流的插件基类。'],
  ['Godot 引擎', 'godot-multiplayer-api', '多人游戏接口', 'MultiplayerAPI', '封装远程调用、对端管理和网络状态的多人游戏接口。'],

  // Unity 6.1 官方手册与 Glossary：对象、脚本、物理、资产和渲染。
  ['Unity 引擎', 'unity-gameobject', '游戏对象', 'GameObject', 'Unity 场景里的基本对象，功能由挂载的组件决定。'],
  ['Unity 引擎', 'unity-component', 'Unity 组件', 'Component', '挂在 GameObject 上提供行为或数据的功能单元。'],
  ['Unity 引擎', 'unity-transform', '变换组件', 'Transform', '记录位置、旋转、缩放和父子关系的基础组件。'],
  ['Unity 引擎', 'unity-monobehaviour', 'MonoBehaviour', 'MonoBehaviour', 'Unity 脚本组件基类，提供 Awake、Start、Update 等生命周期入口。'],
  ['Unity 引擎', 'unity-scriptable-object', '脚本化对象', 'ScriptableObject', '独立于场景实例保存和共享数据的资产类型。'],
  ['Unity 引擎', 'unity-coroutine', '协程', 'Coroutine', '按帧或等待条件分段执行的协程方法。'],
  ['Unity 引擎', 'unity-unity-event', 'Unity 事件', 'UnityEvent', '可在检查器里配置监听者的序列化事件。'],
  ['Unity 引擎', 'unity-serialize-field', '字段序列化', 'SerializeField', '把私有字段暴露给检查器并参与序列化的 Unity 特性。'],
  ['Unity 引擎', 'unity-prefab-variant', '预制体变体', 'Prefab Variant', '基于另一个 Prefab 派生并覆盖部分属性的资产。'],
  ['Unity 引擎', 'unity-rigidbody', '刚体', 'Rigidbody', '让 GameObject 受重力、力和物理模拟影响的组件。'],
  ['Unity 引擎', 'unity-collider', '碰撞体', 'Collider', '定义物理碰撞形状，本身不负责刚体运动。'],
  ['Unity 引擎', 'unity-physics-material', '物理材质', 'Physics Material', '控制碰撞时的摩擦和弹性表现。'],
  ['Unity 引擎', 'unity-asset-bundle', '资源包', 'AssetBundle', '把资产打包成可按需下载和加载的资源包。'],
  ['Unity 引擎', 'unity-addressables', '可寻址资源', 'Addressables', '按地址异步加载资产并自动处理依赖的内容管理系统。'],
  ['Unity 引擎', 'unity-package-manager', '包管理器', 'Package Manager', '管理 Unity 官方包、第三方包和项目依赖的工具。'],
  ['Unity 引擎', 'unity-assembly-definition', '程序集定义', 'Assembly Definition', '把脚本拆成独立程序集，明确引用关系并控制编译边界。'],
  ['Unity 引擎', 'unity-navmesh', '导航网格', 'NavMesh', '描述可行走区域与障碍物、供寻路使用的导航网格。'],
  ['Unity 引擎', 'unity-navmesh-agent', 'Unity 导航代理', 'NavMeshAgent', '在 NavMesh 上寻路并驱动角色移动的 Unity 组件。'],
  ['Unity 引擎', 'unity-animator-controller', '动画控制器', 'Animator Controller', '用状态、过渡和参数控制动画播放的资产。'],
  ['Unity 引擎', 'unity-timeline', 'Unity 时间线', 'Timeline', '按时间轴编排动画、音频、事件和镜头。'],
  ['Unity 引擎', 'unity-cinemachine', 'Cinemachine', 'Cinemachine', '用虚拟相机和跟随规则搭建镜头行为的工具集。'],
  ['Unity 引擎', 'unity-shader-graph', 'Shader Graph', 'Shader Graph', '用节点图创建着色器，不必直接编写全部着色代码。'],
  ['Unity 引擎', 'unity-urp', '通用渲染管线', 'Universal Render Pipeline', '面向多平台和性能可伸缩场景的 Unity 渲染管线。'],
  ['Unity 引擎', 'unity-hdrp', '高清渲染管线', 'High Definition Render Pipeline', '面向高画质和高端平台的 Unity 渲染管线。'],
  ['Unity 引擎', 'unity-input-system', '输入系统', 'Input System', '用动作、绑定和控制方案统一处理键鼠、手柄等输入。'],
]
    /* terms/git.js */
/**
 * 术语工具箱 · Git 协作领域词条（core 层）
 * 行格式：[分组, id, 中文名, English, 自写简介]
 */
const TERMS_GIT = [
  ['版本协作', 'git', '版本控制系统', 'Git', '记录每次改动，能回退也能并行协作。'],
  ['版本协作', 'commit', '提交', 'Commit', '把当前改动拍成带说明的快照。'],
  ['版本协作', 'branch', '分支', 'Branch', '从主线分出来的平行开发线。'],
  ['版本协作', 'merge-conflict', '合并冲突', 'Merge conflict', '两边改了同一处，Git 让你定最终写法。'],
  ['版本协作', 'pull-request', '拉取请求', 'Pull request', '提一组改动请人评审，过了再合并。'],
  ['版本协作', 'staging-area', '暂存区', 'Staging Area', '提交前先挑要留下的改动。'],
  ['版本协作', 'rebase', '变基', 'Rebase', '把一串提交挪到新起点重放，历史更直。'],
  ['版本协作', 'stash', '贮藏改动', 'Stash', '未完成的修改先收起来，回头再取。'],
  ['版本协作', 'fetch', '获取远程更新', 'Fetch', '把远程提交拉下来，但不改当前分支。'],
  ['版本协作', 'pull', '拉取', 'Pull', '取回远程更新并合进当前分支。'],
  ['版本协作', 'push', '推送', 'Push', '把本地提交传到远程，让队友和 CI 看见。'],
  ['版本协作', 'clone', '克隆仓库', 'Clone', '把远程仓库完整复制到本地。'],
  ['版本协作', 'fork', '分叉仓库', 'Fork', '在托管平台复制一份到自己账号下。'],
  ['版本协作', 'cherry-pick', '拣选提交', 'Cherry-pick', '只把某一次提交摘到当前分支。'],
  ['版本协作', 'git-tag', '版本标签', 'Git Tag', '给某个提交贴一个不动的名字，标记发布点。'],
  ['版本协作', 'commit-message', '提交说明', 'Commit Message', '写清这次为什么改、改了什么。'],
  ['版本协作', 'protected-branch', '保护分支', 'Protected Branch', '禁止直接推，必须评审和检查。'],
  ['版本协作', 'main-branch', '主分支', 'Main Branch', '默认稳定主干，随时可发版。'],
  ['版本协作', 'feature-branch', '功能分支', 'Feature Branch', '为一个功能临时拉出来的短分支。'],
  ['版本协作', 'revert', '回退提交', 'Revert', '新加一次反向提交来撤销，不改历史。'],
  ['版本协作', 'gitignore', '忽略文件配置', 'gitignore', '告诉 Git 哪些文件不跟踪。'],
  ['版本协作', 'code-review', '代码评审', 'Code Review', '合并前同事读改动、提意见。'],
]
    /* terms/design.js */
/**
 * 术语工具箱 · 设计领域词条（core 层）
 * 行格式：[分组, id, 中文名, English, 自写简介]
 */
const TERMS_DESIGN = [
  ['视觉模式', 'component-variant', '组件变体', 'Component variant', '同一组件预设的几种外观，如主次按钮。'],
  ['视觉模式', 'contrast', '对比度', 'Contrast', '前景和背景的明暗差，决定看不看得清。'],
  ['视觉模式', 'typography', '字体排印', 'Typography', '字体字号行高的搭配，既管易读也管气质。'],
  ['视觉模式', 'font-size', '字号', 'Font Size', '文字大小，拉开标题正文的层级。'],
  ['视觉模式', 'font-weight', '字重', 'Font Weight', '笔画粗细，用来强调而不改颜色。'],
  ['视觉模式', 'line-height', '行高', 'Line Height', '一行占的垂直高度，决定段落松紧。'],
  ['视觉模式', 'shadow', '阴影', 'Shadow', '柔和的暗边，表达浮起和层级。'],
  ['视觉模式', 'whitespace', '留白', 'Whitespace', '有意留出的空隙，让界面呼吸。'],
  ['视觉模式', 'visual-hierarchy', '视觉层级', 'Visual Hierarchy', '用大小颜色位置安排主次。'],
  ['视觉模式', 'glassmorphism', '玻璃拟态', 'Glassmorphism', '半透明模糊加细边高光，像磨砂玻璃。'],
  ['视觉模式', 'flat-design', '扁平设计', 'Flat Design', '少光影、靠色块和形状说话的风格。'],
  ['视觉模式', 'minimalism', '极简主义', 'Minimalism', '只留完成任务真正需要的东西。'],
  ['视觉模式', 'icon-system', '图标系统', 'Icon System', '统一描边、尺寸和命名的一套图标。'],

  ['主题与 Token', 'design-token', '设计令牌', 'Design token', '给颜色间距字体起名字，设计和代码共用。'],
  ['主题与 Token', 'dark-mode', '深色模式', 'Dark mode', '深底浅字的主题，夜里更省眼。'],
  ['主题与 Token', 'color', '颜色', 'Color', '传情绪、分层级、表状态的基础材料。'],
  ['主题与 Token', 'primary-color', '主色', 'Primary Color', '品牌和主操作的代表色。'],
  ['主题与 Token', 'accent-color', '强调色', 'Accent Color', '点缀重点或次要动作的辅助色。'],
]

    /* --------------------------------------------------- terms/annotations.js */
/**
 * 术语工具箱 · 别名与来源（core 层）
 *
 * 数据来源：vibedict.dev/zh（术语页「也叫」列表）——只取同义词这类事实信息，
 * 说明、示例与提示句一律不复制；卡片简介见 terms/*.js。
 * key 为卡片 id；href 存在时覆盖默认的 Vibe Coding Dictionary 深链。
 */
const UE_DOCS = 'https://dev.epicgames.com/documentation/en-us/unreal-engine'
const GODOT_DOCS = 'https://docs.godotengine.org/en/stable/'
const UNITY_DOCS = 'https://docs.unity3d.com/6000.1/Documentation/Manual/Glossary.html'

const TERM_ANNOTATIONS = {
  'header': { aliases: ['顶部', '顶栏', '页面最上面', '顶部导航', 'top bar', '网站头部', 'Logo 那一栏'], href: 'https://vibedict.dev/zh/terms/header' },
  'navbar': { aliases: ['导航', '菜单栏', '顶部菜单', 'nav', '主导航', '菜单条', '导航菜单'] },
  'hero-section': { aliases: ['首屏', '主视觉', '大横幅', 'banner', '大标题区', '首页大图', '开屏区域'] },
  'main': { aliases: ['正文', '内容区', '中间部分', '主体', 'body', 'main', '页面内容'], href: 'https://vibedict.dev/zh/terms/main' },
  'section': { aliases: ['板块', '区域', '模块', '分区', '部分', '栏目'], href: 'https://vibedict.dev/zh/terms/section' },
  'sidebar': { aliases: ['侧边菜单', '左侧菜单', '竖向菜单', '目录栏', '侧栏', '左边导航'] },
  'footer': { aliases: ['页面底部', '底栏', '最下面', '版权信息', '公司信息', '底部区域'], href: 'https://vibedict.dev/zh/terms/footer' },
  'responsive-design': { aliases: ['手机适配', '移动端适配', '自适应', '断点', 'breakpoint', '手机版', '屏幕大小适配'] },
  'landing-page': { aliases: ['介绍页', '推广页', '单页网站', 'one page', '宣传页', '活动页', '产品详情页'], href: 'https://vibedict.dev/zh/terms/landing-page' },
  'hamburger-menu': { aliases: ['三条杠', '三横线', '☰', '手机菜单', '菜单按钮', '折叠菜单', '三道杠图标'], href: 'https://vibedict.dev/zh/terms/hamburger-menu' },
  'drawer': { aliases: ['抽屉', '侧边滑出菜单', '侧滑菜单', '侧边栏菜单', 'off-canvas', '底部弹层', 'bottom sheet'] },
  'dropdown': { aliases: ['下拉', '展开菜单', '子菜单', '二级菜单', '巨型菜单', 'mega menu', '弹出菜单'] },
  'tabs': { aliases: ['标签切换', '切换按钮', 'Tab 栏', '分段控制', '页签', '选项卡切换'] },
  'smooth-scroll': { aliases: ['顺滑滚动', '平滑跳转', '滚动定位', '锚点', 'anchor', '回到顶部', '#链接'] },
  'sticky-header': { aliases: ['吸顶', '顶部固定', '固定导航', 'fixed header', 'sticky', '跟随页眉', '吸顶导航'] },
  'pagination': { aliases: ['页码', '翻页', '下一页', '1 2 3', '分页器', 'paging'] },
  'infinite-scroll': { aliases: ['下拉加载', '自动加载', '瀑布流', '加载更多', 'load more', '无限下拉', '刷不到底'] },
  'breadcrumb': { aliases: ['路径导航', '当前位置', '面包屑', '层级路径', '> 箭头路径', '位置提示'] },
  'bottom-nav': { aliases: ['底部菜单', '底部导航', 'Tab 栏', 'App 底栏', 'bottom bar', '底部固定菜单'] },
  'cta-button': { aliases: ['按钮', '主按钮', '号召按钮', 'primary', 'secondary', '描边按钮', '立即购买按钮'], href: 'https://vibedict.dev/zh/terms/cta-button' },
  'card': { aliases: ['方块', '盒子', '格子', '缩略图', '列表项', '卡片列表', '宫格'], href: 'https://vibedict.dev/zh/terms/card' },
  'modal': { aliases: ['弹窗', '弹出框', '对话框', 'Dialog', '提示框', '确认框', '遮罩层', '灯箱'] },
  'toast': { aliases: ['提示', '消息提示', 'snackbar', '一闪而过的提示', '小提示', '通知消息'] },
  'accordion': { aliases: ['折叠', '展开', 'faq', '常见问题', '折叠面板', '展开收起', '点击展开'] },
  'carousel': { aliases: ['轮播', '滑块', '幻灯片', 'banner 轮播', '图片切换', '左右滑动', 'swipe', 'slider'] },
  'tooltip': { aliases: ['气泡提示', '悬停提示', '鼠标悬停说明', '小气泡', 'popover', '提示框'] },
  'skeleton': { aliases: ['加载中', '灰色方块', '骨架', '占位图', 'shimmer', '加载占位'], href: 'https://vibedict.dev/zh/terms/skeleton' },
  'spinner': { aliases: ['加载中', '转圈圈', '菊花图', 'loading', '加载动画', '等待中'], href: 'https://vibedict.dev/zh/terms/spinner' },
  'progress-bar': { aliases: ['进度', '加载条', '百分比', '完成度', '步骤条', 'stepper'], href: 'https://vibedict.dev/zh/terms/progress-bar' },
  'badge': { aliases: ['小红点', '红色数字', '未读数', '角标', 'new 标签', '标签'] },
  'tag': { aliases: ['话题标签', '筛选按钮', '#标签', '胶囊按钮', 'pill', '分类按钮', 'chip'], href: 'https://vibedict.dev/zh/terms/tag-chip' },
  'form-input': { aliases: ['输入框', '表单', '填写框', 'input', '文本框', '表单校验', 'validation', 'placeholder', '占位文字'], href: 'https://vibedict.dev/zh/terms/form-input' },
  'select': { aliases: ['下拉框', '选择框', '选项', '下拉列表', '组合框', '自动补全'] },
  'checkbox-radio': { aliases: ['勾选', '打勾', '同意条款', '多选', '单选', '圆形选项', 'radio'], href: 'https://vibedict.dev/zh/terms/checkbox-radio' },
  'switch': { aliases: ['切换开关', 'on off', '打开关闭', 'toggle', 'toggle switch', '拨动开关'], href: 'https://vibedict.dev/zh/terms/toggle-switch' },
  'search-input': { aliases: ['搜索', '查找', '放大镜', '搜索栏', 'search bar', 'search input'], href: 'https://vibedict.dev/zh/terms/search-bar' },
  'avatar': { aliases: ['用户头像', '个人照片', '圆形头像', '个人资料', '我的'] },
  'table': { aliases: ['列表', 'Excel', '行', '列', 'row', 'column', '数据表'] },
  'empty-state': { aliases: ['空页面', '没有结果', '暂无数据', '空空如也', '无内容', '缺省页'] },
  'floating-button': { aliases: ['回到顶部按钮', 'fab', '客服按钮', '固定按钮', 'top 按钮'], href: 'https://vibedict.dev/zh/terms/floating-button' },
  'date-picker': { aliases: ['date picker', 'datepicker', '日历', '日历控件', 'calendar', '日期输入', '选日期', '时间范围选择', 'range picker'] },
  'popover': { aliases: ['popover', '气泡框', '弹出框', '点击弹出', '小弹窗', '帮助提示框', '浮层'] },
  'hover-effect': { aliases: ['鼠标移上去', '鼠标悬停', '鼠标经过', 'hover', '指针放上去', '悬浮效果'], href: 'https://vibedict.dev/zh/terms/hover-effect' },
  'transition': { aliases: ['平滑变化', '过渡效果', '缓动', 'easing', 'ease', '动画速度', '渐变过渡'], href: 'https://vibedict.dev/zh/terms/transition' },
  'animation': { aliases: ['动效', '关键帧', 'keyframe', '动起来', 'motion', 'framer motion', 'gsap', 'lottie'], href: 'https://vibedict.dev/zh/terms/animation' },
  'fade-in': { aliases: ['渐渐出现', '淡入', '出场动画', '滚动动画', 'scroll reveal', '浮现效果', 'fade'], href: 'https://vibedict.dev/zh/terms/fade-in' },
  'parallax': { aliases: ['视差', '立体滚动', '景深效果', '背景慢慢动', 'parallax', '层次感滚动'] },
  'marquee': { aliases: ['滚动文字', '走马灯', '滚动字幕', 'Logo 滚动条', 'ticker', '无缝滚动', '公告滚动'], href: 'https://vibedict.dev/zh/terms/marquee' },
  'dark-mode': { aliases: ['暗黑模式', '夜间模式', '黑色背景', '切换主题', '浅色模式', 'theme', '暗色主题'] },
  'lazy-loading': { aliases: ['lazy loading', 'lazy load', '延迟加载', '按需加载', '图片懒加载', '图片优化', '提速', 'lighthouse', 'loading=lazy'] },
  'padding': { aliases: ['内部留白', '里面的空隙', 'padding', '留白', '太挤了'] },
  'margin': { aliases: ['间距', '隔开', 'gap', '间隔', '空隙', '拉开距离'] },
  'align-center': { aliases: ['居中', '中间', '对齐', '水平居中', '垂直居中', 'center', '左对齐', '右对齐'], href: 'https://vibedict.dev/zh/terms/align-center' },
  'flexbox': { aliases: ['flex', '弹性盒子', '横向排列', '并排', '排成一行', '两端对齐', 'space-between'] },
  'css-grid': { aliases: ['网格', '网格布局', '宫格', '格子', '多列', '照片墙', '瀑布流', 'masonry', 'grid', 'grid layout'], href: 'https://vibedict.dev/zh/terms/grid' },
  'font': { aliases: ['字号', '文字大小', '字体', '粗细', '排版', 'typography', '思源黑体'], href: 'https://vibedict.dev/zh/terms/font' },
  'color-palette': { aliases: ['配色', '颜色', '主色', '品牌色', 'primary', 'hex', '色值', '主题色'], href: 'https://vibedict.dev/zh/terms/color-palette' },
  'gradient': { aliases: ['渐变', '颜色过渡', '混色', '彩虹色', 'gradient', '渐变背景'], href: 'https://vibedict.dev/zh/terms/gradient' },
  'shadow': { aliases: ['投影', '浮起来的感觉', '立体感', 'shadow', 'drop shadow'] },
  'border-radius': { aliases: ['圆润', '边角', 'radius', '胶囊形', 'rounded', '直角'], href: 'https://vibedict.dev/zh/terms/border-radius' },
  'border': { aliases: ['线条', '描边', 'border', '分割线', 'divider', '轮廓线', 'focus', '聚焦'], href: 'https://vibedict.dev/zh/terms/border' },
  'icon': { aliases: ['符号', '小图标', 'lucide', 'heroicons', 'svg', '图形按钮'], href: 'https://vibedict.dev/zh/terms/icon' },
  'glassmorphism': { aliases: ['毛玻璃', '磨砂玻璃', '半透明', '模糊背景', 'blur', '玻璃拟态', '透明度', 'opacity'] },
  'z-index': { aliases: ['层级', '叠放顺序', '被挡住了', '藏到后面', '图层', '置顶显示', 'zindex'] },
  'ellipsis': { aliases: ['…', '点点点', '文字截断', '溢出', 'overflow', 'line-clamp', '超出省略', 'truncate'], href: 'https://vibedict.dev/zh/terms/ellipsis' },
  'design-system': { aliases: ['UI 库', '组件库', 'shadcn', 'tailwind', 'bootstrap', 'mui', '风格统一', '设计规范', '样式指南'], href: 'https://vibedict.dev/zh/terms/design-system' },
  'line-height': { aliases: ['line-height', '行距', '行间距', '文字太挤'] },
  'breakpoint': { aliases: ['breakpoint', '媒体查询', 'media query', 'sm', 'md', 'lg', 'xl', '屏幕宽度', '响应式断点'] },
  'frontend': { aliases: ['前台', '界面', '页面', '看得见的部分', '客户端', 'UI'], href: 'https://vibedict.dev/zh/terms/frontend' },
  'backend': { aliases: ['后台', '服务端', '服务器端', '后厨', '业务逻辑', 'server side'], href: 'https://vibedict.dev/zh/terms/backend' },
  'server': { aliases: ['服务器电脑', '主机', '云服务器', '24 小时运行', 'server'], href: 'https://vibedict.dev/zh/terms/server' },
  'html-css-js': { aliases: ['网页三件套', 'html', 'css', 'js', 'javascript', 'typescript', 'ts', '网页代码'], href: 'https://vibedict.dev/zh/terms/html-css-js' },
  'framework': { aliases: ['react', 'next.js', 'vue', '技术栈', 'tech stack', '开发框架', 'svelte', '用什么技术'], href: 'https://vibedict.dev/zh/terms/framework' },
  'component': { aliases: ['零件', '复用', '积木', 'props', 'state', '状态', '模块', '可复用组件'] },
  'routing': { aliases: ['网址', '链接', '页面跳转', '路径', 'url', '404', '动态路由', 'slug'] },
  'package': { aliases: ['库', '第三方库', 'npm', '安装', '依赖', '插件', 'package.json', 'node_modules', '装个包'], href: 'https://vibedict.dev/zh/terms/package' },
  'localhost': { aliases: ['本地', 'localhost:3000', '本机', '开发服务器', 'npm run dev', '本地预览', '预览网站'], href: 'https://vibedict.dev/zh/terms/localhost' },
  'terminal': { aliases: ['命令行', '命令', 'cmd', '控制台', '黑窗口', 'shell', 'powershell', 'cli'], href: 'https://vibedict.dev/zh/terms/terminal' },
  'git': { aliases: ['提交', 'commit', '存档', '保存', '版本管理', '版本控制', '撤回', '历史记录'] },
  'branch': { aliases: ['分叉', '分支', 'git branch', 'main', '新分支'] },
  'repository': { aliases: ['repo', '代码仓库', 'github', '推送', 'push', 'pull', 'clone', '克隆', 'gitignore'], href: 'https://vibedict.dev/zh/terms/repository' },
  'env-variable': { aliases: ['api 密钥', 'api key', '密钥', '秘钥', 'secret', '.env', '环境变量', 'token', '密钥泄露'], href: 'https://vibedict.dev/zh/terms/env-variable' },
  'debugging': { aliases: ['bug', '报错', '出错', '故障', '不好使', '修 bug', '排查问题', 'debug', 'fix'], href: 'https://vibedict.dev/zh/terms/debugging' },
  'error-message': { aliases: ['报错', '错误', 'error', '红字', '警告', 'warning', '失败', 'failed', 'undefined'], href: 'https://vibedict.dev/zh/terms/error-message' },
  'console': { aliases: ['f12', 'devtools', '控制台', 'console', '检查元素', 'inspect', '日志', 'log'], href: 'https://vibedict.dev/zh/terms/console' },
  'typescript': { aliases: ['ts', 'tsx', '类型', 'type', '类型错误', 'type error', '类型检查', 'any', 'ts 报错'], href: 'https://vibedict.dev/zh/terms/typescript' },
  'nodejs': { aliases: ['node', 'nodejs', 'node.js', 'npm', 'npx', 'node 版本', 'nvm', 'lts', '安装 node'], href: 'https://vibedict.dev/zh/terms/nodejs' },
  'react': { aliases: ['react', 'react.js', 'jsx', 'next.js', 'nextjs', 'vite', 'useState', 'hook', '钩子', '前端框架'], href: 'https://vibedict.dev/zh/terms/react' },
  'ssr': { aliases: ['ssr', 'csr', 'ssg', '静态生成', '渲染', 'rendering', 'hydration', '水合', '服务端组件', 'seo 收录'] },
  'state': { aliases: ['state', '状态管理', 'useState', 'zustand', 'redux', '全局状态', '刷新后消失'] },
  'props': { aliases: ['prop', '属性', '属性值', '参数', '传参', '传值', '父子组件', 'prop drilling'] },
  'async': { aliases: ['同步', 'async', 'await', 'promise', 'then', '回调', 'callback', '等待', '异步请求'], href: 'https://vibedict.dev/zh/terms/async' },
  'lint': { aliases: ['lint', 'linter', 'eslint', 'prettier', '格式化', 'formatter', '代码规范', '警告', '波浪线'], href: 'https://vibedict.dev/zh/terms/lint' },
  'pull-request': { aliases: ['pr', 'pull request', '合并请求', '代码审查', 'code review', 'mr', 'merge request'] },
  'merge-conflict': { aliases: ['冲突', 'conflict', 'merge conflict', '代码冲突', 'git 冲突', '<<<<<<<', '解决冲突'] },
  'api': { aliases: ['接口', '对接', '外部服务', '请求', '响应', 'request', 'response', 'endpoint', '端点', 'rest'] },
  'database': { aliases: ['db', '存数据', '数据表', '表', 'schema', 'postgres', 'postgresql', 'mysql', 'sql', '数据存储'] },
  'json': { aliases: ['json 格式', '数据格式', '大括号', '{}', 'json 文件', '键值对'] },
  'crud': { aliases: ['增删改查', '新增 修改 删除', '创建', '查询', '修改', '删除', '发帖功能', '留言板功能'], href: 'https://vibedict.dev/zh/terms/crud' },
  'orm': { aliases: ['prisma', 'drizzle', 'sql', '查询', 'query', '数据库迁移', 'migration', '对象关系映射'] },
  'authentication': { aliases: ['注册', '认证', 'auth', '退出登录', '密码', '权限', 'authorization', '会员系统', 'clerk'] },
  'social-login': { aliases: ['微信登录', '谷歌登录', 'github 登录', 'oauth', '一键登录', '快捷登录', '社交登录', '回调地址'], href: 'https://vibedict.dev/zh/terms/social-login' },
  'cookie': { aliases: ['cookie', '会话', 'session', '保持登录'] },
  'cache': { aliases: ['cache', '临时存储', '强制刷新', '页面没变', '改了没反应'], href: 'https://vibedict.dev/zh/terms/cache' },
  'caching': { aliases: ['缓存策略', '缓存机制', 'cache strategy'] },
  'storage': { aliases: ['上传', '传图片', '附件', '文件', '图片存储', '对象存储', 's3', 'r2', 'blob'], href: 'https://vibedict.dev/zh/terms/storage' },
  'webhook': { aliases: ['钩子', 'hook', '网络钩子', '自动通知', '回调', 'callback', '事件通知'] },
  'payment': { aliases: ['支付', '收款', 'stripe', '支付宝', '微信支付', '在线支付', '订阅', '自动续费', '付款'], href: 'https://vibedict.dev/zh/terms/payment' },
  'baas': { aliases: ['supabase', 'firebase', '后端即服务', '云开发', 'rls', 'appwrite', '免写后端'], href: 'https://vibedict.dev/zh/terms/baas' },
  'admin-page': { aliases: ['后台', '管理员', 'admin', '仪表盘', 'dashboard', '运营后台', '后台管理', 'cms'], href: 'https://vibedict.dev/zh/terms/admin-page' },
  'local-storage': { aliases: ['localstorage', '本地缓存', '浏览器存储', 'sessionstorage', '会话存储', 'indexeddb', '刷新后保留'] },
  'migration': { aliases: ['migration', 'migrate', '迁移', 'db push', '改表结构', '加字段', '加列', 'prisma migrate', 'drizzle-kit'] },
  'websocket': { aliases: ['websocket', 'socket', 'socket.io', '实时', 'realtime', 'real-time', '实时聊天', '长连接', '推送'], href: 'https://vibedict.dev/zh/terms/websocket' },
  'cors': { aliases: ['cors', '跨域', '跨域错误', 'cors 错误', 'cors policy', 'origin', '同源策略'] },
  'sql': { aliases: ['sql', '查询', 'query', 'sql 语句', 'select', 'insert', 'update', 'delete', 'where', 'postgres'] },
  'schema': { aliases: ['schema', '表结构', '数据库设计', '表设计', 'erd', '字段', 'column', '列', 'field'] },
  'jwt': { aliases: ['jwt', '令牌', 'token', 'access token', '访问令牌', 'refresh token', '刷新令牌', 'bearer', '认证令牌'] },
  'rate-limit': { aliases: ['rate limit', '限流', '请求限制', '频率限制', '429', '配额', 'quota', '用量限制', 'throttle', '节流'], href: 'https://vibedict.dev/zh/terms/rate-limit' },
  'deploy': { aliases: ['上线', '发布', '部署网站', 'deploy', 'vercel', 'netlify', '放到网上', '公开网站'], href: 'https://vibedict.dev/zh/terms/deploy' },
  'hosting': { aliases: ['主机', '虚拟主机', '服务器租用', 'vercel', 'netlify', 'cloudflare', '云服务', 'aws'], href: 'https://vibedict.dev/zh/terms/hosting' },
  'serverless': { aliases: ['无服务器', 'serverless', 'neon', '冷启动', 'cold start', 'scale to zero', '按量付费', '云函数', 'lambda'], href: 'https://vibedict.dev/zh/terms/serverless' },
  'domain': { aliases: ['网址', 'url', '.com', 'dns', '买域名', '自定义域名', '域名解析', '名称服务器'] },
  'https': { aliases: ['https', 'ssl', '安全', '小锁', '证书', 'tls', '不安全', '网站不安全提示'], href: 'https://vibedict.dev/zh/terms/https' },
  'build': { aliases: ['打包', 'npm run build', '构建错误', '构建失败', '编译', 'compile', 'bundle'] },
  'seo': { aliases: ['搜索优化', '搜索引擎', '百度收录', '谷歌搜索', 'meta 标签', 'meta', 'sitemap', '站点地图', 'search console'] },
  'open-graph': { aliases: ['og', 'og 图片', '缩略图', '链接分享', '分享卡片', '分享图', 'open graph', '预览卡片'], href: 'https://vibedict.dev/zh/terms/open-graph' },
  'favicon': { aliases: ['标签页图标', '小图标', 'favicon.ico', '应用图标', 'favicon'], href: 'https://vibedict.dev/zh/terms/favicon' },
  'analytics': { aliases: ['ga', '谷歌分析', '百度统计', '数据统计', '访问量', '浏览量', '埋点', '事件追踪', '分析'] },
  'cdn': { aliases: ['cdn', '内容分发网络', 'cloudflare', '边缘节点', 'edge', '静态资源', '静态文件', '加速', '图片优化'] },
  'redirect': { aliases: ['redirect', '跳转', '页面跳转', '301', '302', '地址跳转', '转址'], href: 'https://vibedict.dev/zh/terms/redirect' },
  'dns': { aliases: ['dns', '域名解析', '解析', 'nameserver', 'dns 服务器', 'a 记录', 'a record', 'cname', '解析记录', 'dns 设置'] },
  'http-status-code': { aliases: ['状态码', '响应码', 'status code', 'http 状态码', '200', '401', '403', '404', '500', '错误码'] },
  'environments': { aliases: ['开发环境', '生产环境', '测试环境', '预发布环境', 'production', 'prod', 'staging', 'development', 'dev', '本地环境'], href: 'https://vibedict.dev/zh/terms/environments' },
  'ci-cd': { aliases: ['ci', 'cd', 'ci/cd', 'github actions', '持续集成', '持续部署', '自动部署', '自动测试', '流水线', 'pipeline'] },
  'logs': { aliases: ['log', 'logs', '服务器日志', 'server log', 'runtime logs', '运行日志', '记录', 'sentry', '监控'], href: 'https://vibedict.dev/zh/terms/logs' },
  'cron': { aliases: ['cron', 'cron job', '计划任务', '定时执行', 'schedule', '定期执行', '自动执行', 'crontab'], href: 'https://vibedict.dev/zh/terms/cron' },
  'vibe-coding': { aliases: ['氛围编程', 'vibe coding', 'ai 编程', '零代码', '用嘴编程', 'ai 做网站', '对话式编程'], href: 'https://vibedict.dev/zh/terms/vibe-coding' },
  'prompt': { aliases: ['prompt', '提问', '指令', '要求', '咒语', '提示工程'] },
  'context': { aliases: ['记忆', '上下文窗口', 'context window', 'AI 忘了', '对话长度', '新对话'], href: 'https://vibedict.dev/zh/terms/context' },
  'token': { aliases: ['token', '词元', '用量', '费用', '额度', '限额', 'limit', '字数', '计费'] },
  'hallucination': { aliases: ['幻觉', '胡说八道', '瞎编', '错误信息', '不存在的功能', 'hallucination', '一本正经胡说'] },
  'ai-agent': { aliases: ['智能体', 'agent', 'ai 代理', 'claude code', 'cursor', 'codex', 'windsurf', 'copilot', '自动编程'], href: 'https://vibedict.dev/zh/terms/ai-agent' },
  'mcp': { aliases: ['mcp', '模型上下文协议', '插件', '连接工具', '工具接入', '集成', 'integration', '连接器'] },
  'rules-file': { aliases: ['claude.md', 'agents.md', 'cursorrules', '规则', 'rules', '项目规范', '工作手册', '系统提示词'], href: 'https://vibedict.dev/zh/terms/rules-file' },
  'plan-first': { aliases: ['计划', '规划', 'plan', '设计方案', '先出方案', '步骤', 'plan mode', '计划模式'], href: 'https://vibedict.dev/zh/terms/plan-first' },
  'checkpoint': { aliases: ['回滚', 'rollback', '撤销', 'undo', '恢复原样', '检查点', '上一个版本', 'revert', '改坏了'], href: 'https://vibedict.dev/zh/terms/checkpoint' },
  'refactoring': { aliases: ['代码整理', '整理代码', '优化代码', '去重', '结构优化', 'clean code', 'refactor'], href: 'https://vibedict.dev/zh/terms/refactoring' },
  'screenshot-reference': { aliases: ['截图', '截屏', '上传图片', '参考图', '参考', 'reference', '线框图', '手绘草图', '原型图'], href: 'https://vibedict.dev/zh/terms/screenshot-reference' },
  'model': { aliases: ['llm', '大模型', '大语言模型', 'gpt', 'claude', 'gemini', 'chatgpt', '人工智能', '模型'], href: 'https://vibedict.dev/zh/terms/model' },
  'diff': { aliases: ['改动', '变更', '改动对比', '差异', 'changes', '接受', 'accept', 'reject', '红绿对比'], href: 'https://vibedict.dev/zh/terms/diff' },
  'mock-data': { aliases: ['mock', 'mockup', '假数据', 'dummy', '测试数据', '示例数据', 'sample data', 'lorem ipsum', '种子数据', 'seed'], href: 'https://vibedict.dev/zh/terms/mock-data' },

  // 游戏开发
  'frame-rate': { aliases: ['帧数', 'fps', '掉帧'] },
  'frame-time': { aliases: ['帧耗时', '帧预算', '一帧多久'] },
  'draw-call': { aliases: ['draw call', 'dc', '绘制批次'] },
  'batching': { aliases: ['批处理', '合批', '静态合批'] },
  'instancing': { aliases: ['gpu instancing', '实例化渲染', '批量实例'] },
  'lod': { aliases: ['level of detail', '细节层级', '多级细节'] },
  'mipmap': { aliases: ['mip', '纹理金字塔', '多级纹理'] },
  'occlusion-culling': { aliases: ['遮挡裁剪', 'oc', '遮挡剔除'] },
  'frustum-culling': { aliases: ['视锥裁剪', '视锥', '视野剔除'] },
  'lightmap': { aliases: ['烘焙光照', '光照贴图', 'bake'] },
  'pbr': { aliases: ['物理渲染', 'physically based rendering', '基于物理'] },
  'normal-map': { aliases: ['法线', 'normal', '法线贴图'] },
  'post-processing': { aliases: ['后效', 'post fx', '后期处理'] },
  'anti-aliasing': { aliases: ['aa', '抗锯齿', 'msaa', 'taa'] },
  'shadow-map': { aliases: ['阴影', '阴影贴图'] },
  'vfx': { aliases: ['特效', '粒子', '视觉特效'] },
  'material': { aliases: ['材质球', 'shader', '表面材质'] },
  'render-pipeline': { aliases: ['渲染流程', 'srp', '管线'] },
  'game-loop': { aliases: ['主循环', 'update loop', '游戏主循环'] },
  'state-machine': { aliases: ['fsm', '有限状态机', '状态切换'] },
  'behavior-tree': { aliases: ['bt', '行为树', 'ai 决策树'] },
  'prefab': { aliases: ['预设体', '预制件', '模板对象'] },
  'object-pool': { aliases: ['池化', '对象池', '复用池'] },
  'hitbox': { aliases: ['判定框', '碰撞盒', '受击框'] },
  'hitstun': { aliases: ['硬直', '受击僵直', '受击硬直'] },
  'i-frames': { aliases: ['无敌时间', '无敌', '无敌帧'] },
  'input-buffer': { aliases: ['预输入', '指令缓冲', '输入缓存'] },
  'coyote-time': { aliases: ['土狼跳', '边缘宽限', '土狼时间'] },
  'jump-buffer': { aliases: ['跳跃预输入', '预跳', '跳跃缓冲'] },
  'hit-feel': { aliases: ['打击感', '命中反馈', '手感'] },
  'lockstep': { aliases: ['帧同步', 'lock step', '确定性同步'] },
  'state-sync': { aliases: ['状态同步', '状态复制', '服务器同步'] },
  'client-prediction': { aliases: ['客户端预测', '预测', '本地预测'] },
  'server-authority': { aliases: ['服务器权威', '权威服务器', '服务端判定'] },
  'lag-compensation': { aliases: ['延迟补偿', '回滚补偿', 'lag comp'] },
  'rollback-netcode': { aliases: ['回滚网络', 'rollback', '回滚同步'] },
  'matchmaking': { aliases: ['匹配', '排位匹配', '组队匹配'] },
  'anti-cheat': { aliases: ['反外挂', '防作弊', '反作弊'] },
  'level-design': { aliases: ['关卡', '地图设计', '关卡策划'] },
  'greybox': { aliases: ['灰模', '灰盒', 'grey box', '白模', '白盒', 'white box'] },
  'difficulty-curve': { aliases: ['难度', '难度设计', '难度曲线'] },
  'save-point': { aliases: ['存档', '检查点', '存档位置'] },
  'readability': { aliases: ['可读性', '辨识度', '一眼看清'] },
  'user-acquisition': { aliases: ['买量', 'ua', '获客'] },
  'd1-retention': { aliases: ['次留', '次日留存', 'd1'] },
  'arpu': { aliases: ['每用户平均收入', '平均收入'] },
  'ltv': { aliases: ['生命周期价值', '用户终身价值', '终身价值'] },
  'gacha': { aliases: ['抽卡', '扭蛋', '随机抽取'] },
  'battle-pass': { aliases: ['通行证', '战令', '赛季通行证'] },
  'hotfix': { aliases: ['热修', '在线修复', '紧急修复'] },
  'season': { aliases: ['赛季', 'season', '赛季制'] },

  // 笔记库 · TA 教材与 UE 笔记：帧管线与延迟
  'input-latency': { aliases: ['input lag', '输入滞后', '操作延迟', '跟手延迟'], href: UE_DOCS },
  'frame-pacing': { aliases: ['帧调度', '帧节流', '帧率节奏'], href: UE_DOCS },
  'jitter': { aliases: ['jitter', '帧抖动', '时间抖动'], href: UE_DOCS },
  'delta-time': { aliases: ['delta time', 'dt', '帧间隔', '时间步长'], href: UE_DOCS },
  'swap-chain': { aliases: ['swap chain', '缓冲交换', '呈现链'], href: UE_DOCS },
  'vertical-sync': { aliases: ['vsync', '垂直刷新同步', '同步垂直'], href: UE_DOCS },
  'screen-tearing': { aliases: ['tearing', '撕裂', '画面断裂'], href: UE_DOCS },
  'variable-refresh-rate': { aliases: ['vrr', 'freesync', 'g-sync', '自适应刷新率'], href: UE_DOCS },
  'front-back-buffer': { aliases: ['front buffer', 'back buffer', '前缓冲', '后缓冲'], href: UE_DOCS },
  'game-thread': { aliases: ['game thread', '逻辑线程', '玩法线程'], href: UE_DOCS },
  'render-thread': { aliases: ['render thread', 'draw 线程', '绘制线程'], href: UE_DOCS },
  'rhi-thread': { aliases: ['rhi thread', 'rhi', '图形接口线程'], href: UE_DOCS },

  // 材质与光照
  'albedo': { aliases: ['base color', 'basecolor', '反照率', '漫反射颜色'], href: UE_DOCS },
  'ambient-occlusion': { aliases: ['ao', '环境遮蔽', '接触阴影'], href: UE_DOCS },
  'substrate': { aliases: ['UE 材质框架', '物质板材质'], href: UE_DOCS },
  'slab': { aliases: ['材质板', 'Substrate 材质单元'], href: UE_DOCS },
  'f0': { aliases: ['正入射反射率', '垂直反射率', '镜面反射率 f0'], href: UE_DOCS },
  'f90': { aliases: ['掠射反射率', '边缘反射率'], href: UE_DOCS },
  'mean-free-path': { aliases: ['mfp', '散射自由程', '平均散射距离'], href: UE_DOCS },
  'gbuffer': { aliases: ['g-buffer', '几何缓冲区', '延迟渲染缓冲'], href: UE_DOCS },
  'lumen': { aliases: ['动态全局光照', '动态 GI', 'UE 全局光照'], href: UE_DOCS },
  'surface-cache': { aliases: ['surface cache', 'lumen 表面缓存', '场景表面缓存'], href: UE_DOCS },
  'distance-field': { aliases: ['sdf', 'signed distance field', '有符号距离场'], href: UE_DOCS },
  'virtual-shadow-map': { aliases: ['vsm', 'virtual shadow map', '虚拟阴影'], href: UE_DOCS },

  // UE 渲染
  'base-pass': { aliases: ['base pass', '基础渲染通道', '材质通道'], href: UE_DOCS },
  'depth-prepass': { aliases: ['prepass', 'pre pass', '深度预渲染', '预深度'], href: UE_DOCS },
  'overdraw': { aliases: ['over draw', '重复绘制', '叠加绘制'], href: UE_DOCS },
  'nanite': { aliases: ['虚拟化几何', '虚拟几何体', '高模流送'], href: UE_DOCS },
  'fallback-mesh': { aliases: ['fallback mesh', '回退网格', '光追代理网格'], href: UE_DOCS },
  'megalights': { aliases: ['mega lights', '大量动态光源', 'UE 动态光源'], href: UE_DOCS },
  'world-position-offset': { aliases: ['wpo', '顶点偏移', '世界坐标偏移'], href: UE_DOCS },
  'temporal-super-resolution': { aliases: ['tsr', '时序超采样', '时间超分'], href: UE_DOCS },
  'motion-vector': { aliases: ['motion vectors', '运动向量', '速度缓冲'], href: UE_DOCS },
  'tonemapper': { aliases: ['tone mapping', '色调映射器', 'hdr 映射'], href: UE_DOCS },
  'color-grading': { aliases: ['调色', '颜色分级', '色彩调整'], href: UE_DOCS },
  'lookup-table': { aliases: ['lut', 'color lut', '调色查找表'], href: UE_DOCS },

  // 特效与动画
  'niagara': { aliases: ['尼亚加拉', 'UE 粒子系统', 'UE 特效系统'], href: UE_DOCS },
  'emitter': { aliases: ['粒子发射器', '发射器层', '特效发射器'], href: UE_DOCS },
  'effect-type': { aliases: ['effect type', '特效类型', '效果类型资产'], href: UE_DOCS },
  'spawn-index': { aliases: ['spawn index', '粒子索引', '生成顺序索引'], href: UE_DOCS },
  'simulation-stage': { aliases: ['simulation stage', 'gpu 模拟阶段', '迭代模拟'], href: UE_DOCS },
  'data-interface': { aliases: ['data interface', 'niagara 数据接口', '外部数据接口'], href: UE_DOCS },
  'subuv': { aliases: ['sub uv', 'flipbook', '图集动画', '翻页动画'], href: UE_DOCS },
  'ribbon-trail': { aliases: ['ribbon', 'trail', '条带', '轨迹拖尾'], href: UE_DOCS },
  'blend-space': { aliases: ['blend space', '动画混合空间', '混合树'], href: UE_DOCS },
  'animation-montage': { aliases: ['montage', '蒙太奇', '一次性动画'], href: UE_DOCS },
  'control-rig': { aliases: ['control rig', '骨骼控制', '动画绑定'], href: UE_DOCS },
  'skeletal-mesh': { aliases: ['skeletal mesh', '骨骼模型', '蒙皮网格'], href: UE_DOCS },

  // 资产与工具链
  'material-instance': { aliases: ['material instance', '母材质实例', '实例材质'], href: UE_DOCS },
  'material-parameter-collection': { aliases: ['mpc', '全局材质参数', '材质参数集'], href: UE_DOCS },
  'editor-utility-widget': { aliases: ['euw', '编辑器控件', '编辑器工具面板'], href: UE_DOCS },
  'editor-utility-blueprint': { aliases: ['eub', '编辑器蓝图', '资产工具蓝图'], href: UE_DOCS },
  'data-validation': { aliases: ['asset validation', '资产校验', '数据验证'], href: UE_DOCS },
  'interchange': { aliases: ['资产导入框架', 'UE 导入管线', '交换导入'], href: UE_DOCS },
  'datasmith': { aliases: ['CAD 导入', 'DCC 导入', '设计数据导入'], href: UE_DOCS },
  'visual-dataprep': { aliases: ['visual dataprep', '可视化数据预处理', '资产预处理'], href: UE_DOCS },
  'asset-registry': { aliases: ['asset registry', '资产索引', '资产元数据'], href: UE_DOCS },
  'commandlet': { aliases: ['command let', '编辑器批处理', '无界面任务'], href: UE_DOCS },
  'unreal-automation-tool': { aliases: ['uat', 'runuat', '虚幻自动化', '自动化打包'], href: UE_DOCS },
  'cook': { aliases: ['烘焙资产', '打包烘焙', '平台资产转换'], href: UE_DOCS },

  // Godot 官方文档
  'godot-node': { aliases: ['godot node', '节点类', '场景节点'], href: GODOT_DOCS },
  'godot-scene': { aliases: ['godot scene', '场景资源', '节点场景'], href: GODOT_DOCS },
  'godot-scene-tree': { aliases: ['scene tree', '节点树', '场景节点树'], href: GODOT_DOCS },
  'godot-signal': { aliases: ['godot signal', '事件信号', '信号槽'], href: GODOT_DOCS },
  'godot-gdscript': { aliases: ['gd script', 'godot 脚本', 'godot 语言'], href: GODOT_DOCS },
  'godot-gdextension': { aliases: ['gd extension', '原生扩展', 'godot 扩展'], href: GODOT_DOCS },
  'godot-resource': { aliases: ['godot resource', '资源基类', '数据资源'], href: GODOT_DOCS },
  'godot-packed-scene': { aliases: ['packed scene', '场景模板', '可实例化场景'], href: GODOT_DOCS },
  'godot-autoload': { aliases: ['auto load', '全局节点', '自动加载节点'], href: GODOT_DOCS },
  'godot-input-map': { aliases: ['input map', '动作映射', '输入动作'], href: GODOT_DOCS },
  'godot-node-path': { aliases: ['node path', '节点引用路径', '场景路径'], href: GODOT_DOCS },
  'godot-export': { aliases: ['export', '导出属性', '检查器变量'], href: GODOT_DOCS },
  'godot-onready': { aliases: ['onready', 'ready 初始化', '就绪初始化'], href: GODOT_DOCS },
  'godot-tool-script': { aliases: ['tool', 'editor script', '编辑器脚本'], href: GODOT_DOCS },
  'godot-process': { aliases: ['process', 'idle process', '每帧更新'], href: GODOT_DOCS },
  'godot-physics-process': { aliases: ['physics process', '固定帧更新', '物理更新'], href: GODOT_DOCS },
  'godot-control': { aliases: ['control 节点', 'ui 控件', 'gui 控件'], href: GODOT_DOCS },
  'godot-character-body': { aliases: ['characterbody2d', 'characterbody3d', '角色体', '角色节点'], href: GODOT_DOCS },
  'godot-area': { aliases: ['area2d', 'area3d', '区域节点', '触发区域'], href: GODOT_DOCS },
  'godot-tilemap-layer': { aliases: ['tilemap', 'tile map layer', '瓦片地图', '瓦片层'], href: GODOT_DOCS },
  'godot-navigation-agent': { aliases: ['navigationagent2d', 'navigationagent3d', '导航代理节点', '寻路代理'], href: GODOT_DOCS },
  'godot-animation-player': { aliases: ['animation player', '动画播放节点', '动画播放'], href: GODOT_DOCS },
  'godot-animation-tree': { aliases: ['animation tree', '动画状态树', '动画混合树'], href: GODOT_DOCS },
  'godot-editor-plugin': { aliases: ['editor plugin', 'godot 插件', '编辑器扩展'], href: GODOT_DOCS },
  'godot-multiplayer-api': { aliases: ['multiplayer api', '多人游戏 api', '网络接口'], href: GODOT_DOCS },

  // Unity 6.1 官方手册与 Glossary
  'unity-gameobject': { aliases: ['game object', '游戏物体', '场景对象'], href: UNITY_DOCS },
  'unity-component': { aliases: ['unity component', '组件基类', '游戏对象组件'], href: UNITY_DOCS },
  'unity-transform': { aliases: ['transform 组件', '位置旋转缩放', '变换'], href: UNITY_DOCS },
  'unity-monobehaviour': { aliases: ['mono behaviour', 'mono', '脚本组件'], href: UNITY_DOCS },
  'unity-scriptable-object': { aliases: ['scriptable object', 'so', '数据资产', '脚本对象'], href: UNITY_DOCS },
  'unity-coroutine': { aliases: ['协同程序', 'unity 协程', 'yield 协程'], href: UNITY_DOCS },
  'unity-unity-event': { aliases: ['unity event', '序列化事件', '检查器事件'], href: UNITY_DOCS },
  'unity-serialize-field': { aliases: ['serialize field', '字段序列化', '私有字段显示'], href: UNITY_DOCS },
  'unity-prefab-variant': { aliases: ['prefab variant', '预制体变种', '预制体继承'], href: UNITY_DOCS },
  'unity-rigidbody': { aliases: ['刚体组件', '物理刚体', 'rigid body'], href: UNITY_DOCS },
  'unity-collider': { aliases: ['碰撞器', '碰撞组件', '碰撞形状'], href: UNITY_DOCS },
  'unity-physics-material': { aliases: ['physic material', '物理材质', '摩擦弹性'], href: UNITY_DOCS },
  'unity-asset-bundle': { aliases: ['asset bundle', 'ab 包', '资产包'], href: UNITY_DOCS },
  'unity-addressables': { aliases: ['addressable', '可寻址资产', '地址资源系统'], href: UNITY_DOCS },
  'unity-package-manager': { aliases: ['package manager', 'upm', 'unity 包管理'], href: UNITY_DOCS },
  'unity-assembly-definition': { aliases: ['assembly definition', 'asmdef', '程序集定义文件'], href: UNITY_DOCS },
  'unity-navmesh': { aliases: ['nav mesh', '导航网格', '寻路网格'], href: UNITY_DOCS },
  'unity-navmesh-agent': { aliases: ['navmesh agent', 'nav mesh agent', '寻路代理', '导航组件'], href: UNITY_DOCS },
  'unity-animator-controller': { aliases: ['animator', 'animator controller', '动画状态机', '动画控制资产'], href: UNITY_DOCS },
  'unity-timeline': { aliases: ['时间轴', '时间线', '过场编排'], href: UNITY_DOCS },
  'unity-cinemachine': { aliases: ['cinema machine', '虚拟相机', '镜头系统'], href: UNITY_DOCS },
  'unity-shader-graph': { aliases: ['shader graph', '着色器图', '材质节点图'], href: UNITY_DOCS },
  'unity-urp': { aliases: ['urp', 'universal render pipeline', '通用管线'], href: UNITY_DOCS },
  'unity-hdrp': { aliases: ['hdrp', 'high definition render pipeline', '高清管线'], href: UNITY_DOCS },
  'unity-input-system': { aliases: ['input system', '新输入系统', '输入动作系统'], href: UNITY_DOCS },
};

    /* ---------------------------------------------------------- core：词库 */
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


const DICTIONARY_BASE = 'https://www.vibecodingdictionary.com/dictionary/'
const GAME_REFERENCE = 'https://zhuanlan.zhihu.com/p/2085115388258423982'

const CATEGORIES = [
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
const PROMPT_CARDS = SOURCES.reduce((cards, source) => {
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

const PROMPT_COUNT = PROMPT_CARDS.length

    /* ------------------------------------------------- core：拼音读音表 */
/** 由 .tmp/pinyin-map.mjs 生成，勿手改；数据来源 pinyin-data@1.0.0（Unicode Unihan 衍生）。 */
const PINYIN_READINGS = {
  "一": "yi",
  "三": "san",
  "上": "shang",
  "下": "xia",
  "不": "bu,fou",
  "与": "yu",
  "专": "zhuan",
  "业": "ye",
  "两": "liang",
  "个": "ge",
  "中": "zhong",
  "临": "lin",
  "主": "zhu",
  "么": "me,mo,ma,yao",
  "义": "yi",
  "乐": "le,yue,yao,lao",
  "也": "ye",
  "习": "xi",
  "书": "shu",
  "买": "mai",
  "乱": "luan",
  "了": "le,liao",
  "事": "shi",
  "二": "er",
  "于": "yu",
  "云": "yun",
  "互": "hu",
  "交": "jiao",
  "产": "chan",
  "享": "xiang",
  "人": "ren",
  "什": "shen,shi",
  "介": "jie",
  "从": "cong,zong",
  "仓": "cang",
  "付": "fu",
  "代": "dai",
  "令": "ling",
  "仪": "yi",
  "件": "jian",
  "价": "jia,jie",
  "任": "ren",
  "份": "fen,bin",
  "优": "you",
  "会": "hui,kuai",
  "传": "chuan,zhuan",
  "伪": "wei",
  "估": "gu",
  "位": "wei",
  "住": "zhu",
  "体": "ti",
  "作": "zuo",
  "使": "shi",
  "例": "li",
  "依": "yi",
  "侧": "ce,ze,zhai",
  "保": "bao",
  "信": "xin,shen",
  "修": "xiu",
  "值": "zhi",
  "假": "jia",
  "偏": "pian",
  "做": "zuo",
  "停": "ting",
  "储": "chu",
  "像": "xiang",
  "元": "yuan",
  "先": "xian",
  "克": "ke",
  "免": "mian",
  "入": "ru",
  "全": "quan",
  "八": "ba",
  "公": "gong",
  "共": "gong",
  "关": "guan",
  "具": "ju",
  "内": "nei,na",
  "册": "ce",
  "冒": "mao,mo",
  "写": "xie",
  "冲": "chong",
  "决": "jue",
  "况": "kuang",
  "冷": "leng",
  "准": "zhun",
  "出": "chu",
  "击": "ji",
  "函": "han",
  "分": "fen",
  "切": "qie",
  "划": "hua",
  "列": "lie",
  "则": "ze",
  "创": "chuang",
  "删": "shan",
  "别": "bie",
  "到": "dao",
  "制": "zhi",
  "刷": "shua",
  "前": "qian",
  "剪": "jian",
  "割": "ge",
  "力": "li",
  "办": "ban",
  "功": "gong",
  "加": "jia",
  "务": "wu",
  "动": "dong",
  "助": "zhu,chu",
  "勾": "gou",
  "包": "bao",
  "化": "hua",
  "北": "bei",
  "区": "qu,ou",
  "半": "ban",
  "协": "xie",
  "单": "dan,shan,chan",
  "南": "nan,na",
  "占": "zhan",
  "卡": "ka,qia",
  "印": "yin",
  "即": "ji",
  "历": "li",
  "压": "ya",
  "原": "yuan",
  "厨": "chu",
  "去": "qu",
  "参": "can,shen,cen,san",
  "叉": "cha",
  "反": "fan",
  "发": "fa",
  "取": "qu",
  "受": "shou",
  "变": "bian",
  "叙": "xu",
  "叠": "die",
  "口": "kou",
  "句": "ju,gou",
  "召": "zhao,shao",
  "可": "ke",
  "台": "tai",
  "史": "shi",
  "右": "you",
  "号": "hao",
  "司": "si",
  "合": "he,ge",
  "同": "tong",
  "名": "ming",
  "后": "hou",
  "向": "xiang",
  "启": "qi",
  "吸": "xi",
  "告": "gao",
  "员": "yuan,yun",
  "命": "ming",
  "咒": "zhou",
  "品": "pin",
  "哈": "ha",
  "响": "xiang",
  "嘴": "zui",
  "器": "qi",
  "囊": "nang",
  "四": "si",
  "回": "hui",
  "因": "yin",
  "围": "wei",
  "固": "gu",
  "图": "tu",
  "圆": "yuan",
  "圈": "quan,juan",
  "在": "zai",
  "地": "di,de",
  "场": "chang",
  "址": "zhi",
  "坏": "huai",
  "块": "kuai",
  "垂": "chui",
  "型": "xing",
  "埋": "mai,man",
  "域": "yu",
  "基": "ji",
  "堡": "bao,bu,pu",
  "填": "tian,zhen",
  "境": "jing",
  "墙": "qiang",
  "增": "zeng",
  "处": "chu",
  "复": "fu",
  "外": "wai",
  "多": "duo",
  "夜": "ye",
  "大": "da,dai,tai",
  "天": "tian",
  "太": "tai",
  "失": "shi",
  "头": "tou",
  "契": "qi,qie,xie",
  "套": "tao",
  "好": "hao",
  "如": "ru",
  "媒": "mei",
  "子": "zi",
  "字": "zi",
  "存": "cun",
  "学": "xue",
  "安": "an",
  "完": "wan",
  "定": "ding",
  "宝": "bao",
  "实": "shi",
  "审": "shen",
  "客": "ke",
  "宣": "xuan",
  "宫": "gong",
  "家": "jia,jie",
  "容": "rong",
  "宽": "kuan",
  "密": "mi",
  "富": "fu",
  "对": "dui",
  "导": "dao",
  "射": "she,ye,yi",
  "小": "xiao",
  "少": "shao",
  "局": "ju",
  "层": "ceng",
  "居": "ju",
  "屉": "ti",
  "屏": "ping,bing",
  "屑": "xie",
  "展": "zhan",
  "属": "shu,zhu",
  "峰": "feng",
  "嵌": "qian,kan",
  "工": "gong",
  "左": "zuo",
  "巧": "qiao",
  "巨": "ju",
  "差": "cha,chai,ci",
  "市": "shi",
  "布": "bu",
  "希": "xi",
  "帖": "tie",
  "帧": "zhen",
  "帮": "bang",
  "常": "chang",
  "幂": "mi",
  "幅": "fu",
  "幕": "mu",
  "平": "ping",
  "并": "bing",
  "幻": "huan",
  "广": "guang,an",
  "序": "xu",
  "库": "ku",
  "应": "ying",
  "底": "di,de",
  "度": "du,duo",
  "廓": "kuo",
  "延": "yan",
  "建": "jian",
  "开": "kai",
  "异": "yi",
  "式": "shi",
  "引": "yin",
  "张": "zhang",
  "弹": "tan,dan",
  "强": "qiang,jiang",
  "归": "gui",
  "当": "dang",
  "录": "lu",
  "形": "xing",
  "彩": "cai",
  "影": "ying",
  "径": "jing",
  "待": "dai",
  "得": "de,dei",
  "循": "xun",
  "微": "wei",
  "徽": "hui",
  "心": "xin",
  "忆": "yi",
  "志": "zhi",
  "忘": "wang",
  "快": "kuai",
  "忽": "hu",
  "态": "tai",
  "思": "si,sai",
  "性": "xing",
  "恢": "hui",
  "息": "xi",
  "悬": "xuan",
  "情": "qing",
  "意": "yi",
  "感": "gan",
  "慢": "man",
  "懒": "lan",
  "成": "cheng",
  "我": "wo",
  "截": "jie",
  "户": "hu",
  "扁": "bian,pian",
  "手": "shou",
  "打": "da",
  "托": "tuo",
  "执": "zhi",
  "扩": "kuo",
  "扭": "niu",
  "扰": "rao",
  "批": "pi",
  "找": "zhao",
  "承": "cheng",
  "技": "ji",
  "投": "tou",
  "抖": "dou",
  "折": "zhe,she",
  "护": "hu",
  "报": "bao",
  "披": "pi",
  "抽": "chou",
  "拉": "la",
  "拖": "tuo",
  "拟": "ni",
  "拣": "jian",
  "拨": "bo",
  "择": "ze,zhai",
  "括": "kuo,gua",
  "持": "chi",
  "指": "zhi",
  "按": "an",
  "挡": "dang",
  "挤": "ji",
  "换": "huan",
  "据": "ju",
  "捷": "jie",
  "授": "shou",
  "排": "pai",
  "接": "jie",
  "控": "kong",
  "推": "tui",
  "描": "miao",
  "提": "ti,di",
  "插": "cha",
  "揭": "jie,qi",
  "搜": "sou",
  "撤": "che",
  "播": "bo",
  "操": "cao",
  "擎": "qing",
  "支": "zhi",
  "收": "shou",
  "改": "gai",
  "攻": "gong",
  "放": "fang",
  "故": "gu",
  "效": "xiao",
  "数": "shu,shuo",
  "整": "zheng",
  "文": "wen",
  "斗": "dou",
  "料": "liao",
  "断": "duan",
  "新": "xin",
  "方": "fang",
  "施": "shi",
  "旅": "lv",
  "无": "wu",
  "日": "ri",
  "时": "shi",
  "明": "ming",
  "星": "xing",
  "映": "ying",
  "显": "xian",
  "景": "jing,ying",
  "智": "zhi",
  "暂": "zan",
  "暗": "an",
  "曲": "qu",
  "更": "geng",
  "替": "ti",
  "最": "zui",
  "有": "you",
  "服": "fu",
  "期": "qi,ji",
  "木": "mu",
  "未": "wei",
  "本": "ben",
  "术": "shu,zhu",
  "机": "ji",
  "权": "quan",
  "杠": "gang",
  "条": "tiao",
  "来": "lai",
  "板": "ban",
  "极": "ji",
  "构": "gou",
  "析": "xi",
  "果": "guo",
  "架": "jia",
  "染": "ran",
  "查": "cha,zha",
  "标": "biao",
  "栈": "zhan",
  "栏": "lan",
  "树": "shu",
  "校": "xiao,jiao",
  "样": "yang",
  "核": "he,hu",
  "格": "ge",
  "框": "kuang",
  "案": "an",
  "档": "dang",
  "检": "jian",
  "模": "mo,mu",
  "横": "heng",
  "次": "ci",
  "款": "kuan",
  "歌": "ge",
  "止": "zhi",
  "正": "zheng",
  "步": "bu",
  "段": "duan",
  "比": "bi",
  "毛": "mao",
  "气": "qi",
  "氛": "fen",
  "水": "shui",
  "求": "qiu",
  "汉": "han",
  "没": "mei,mo",
  "泄": "xie,yi",
  "法": "fa",
  "泡": "pao",
  "波": "bo",
  "注": "zhu",
  "活": "huo",
  "流": "liu",
  "浅": "qian,jian",
  "测": "ce",
  "浏": "liu",
  "浪": "lang",
  "浮": "fu",
  "消": "xiao",
  "润": "run",
  "淡": "dan",
  "深": "shen",
  "混": "hun",
  "清": "qing",
  "渐": "jian",
  "渡": "du",
  "温": "wen",
  "渲": "xuan",
  "源": "yuan",
  "溢": "yi",
  "滑": "hua",
  "滚": "gun",
  "漏": "lou",
  "激": "ji",
  "瀑": "pu,bao",
  "灯": "deng",
  "灰": "hui",
  "点": "dian",
  "烟": "yan",
  "焦": "jiao",
  "照": "zhao",
  "熔": "rong",
  "父": "fu",
  "片": "pian",
  "版": "ban",
  "牌": "pai",
  "状": "zhuang",
  "率": "lv,shuai",
  "环": "huan",
  "现": "xian",
  "玻": "bo",
  "理": "li",
  "璃": "li",
  "生": "sheng",
  "用": "yong",
  "由": "you",
  "电": "dian",
  "画": "hua",
  "界": "jie",
  "留": "liu",
  "略": "lve",
  "痛": "tong",
  "登": "deng",
  "白": "bai",
  "百": "bai",
  "的": "de,di",
  "监": "jian",
  "盒": "he",
  "盖": "gai,ge,he",
  "盘": "pan",
  "目": "mu",
  "直": "zhi",
  "省": "sheng,xing",
  "眉": "mei",
  "看": "kan",
  "督": "du",
  "瞎": "xia",
  "知": "zhi",
  "码": "ma",
  "砂": "sha",
  "研": "yan",
  "础": "chu",
  "确": "que",
  "碍": "ai",
  "磁": "ci",
  "磨": "mo",
  "示": "shi",
  "社": "she",
  "禁": "jin",
  "离": "li",
  "种": "zhong,chong",
  "秘": "mi,bi",
  "租": "zu",
  "积": "ji",
  "称": "cheng,chen",
  "移": "yi",
  "程": "cheng",
  "究": "jiu",
  "空": "kong",
  "突": "tu",
  "窗": "chuang",
  "立": "li",
  "竖": "shu",
  "站": "zhan",
  "竞": "jing",
  "章": "zhang",
  "端": "duan",
  "符": "fu",
  "第": "di",
  "等": "deng",
  "答": "da",
  "策": "ce",
  "筛": "shai",
  "签": "qian",
  "简": "jian",
  "管": "guan",
  "箭": "jian",
  "箱": "xiang",
  "类": "lei",
  "粗": "cu",
  "粘": "nian,zhan",
  "糊": "hu",
  "系": "xi,ji",
  "素": "su",
  "索": "suo",
  "累": "lei",
  "红": "hong,gong",
  "级": "ji",
  "线": "xian",
  "练": "lian",
  "组": "zu",
  "细": "xi",
  "终": "zhong",
  "绍": "shao",
  "经": "jing",
  "结": "jie",
  "绘": "hui",
  "络": "luo,lao",
  "统": "tong",
  "续": "xu",
  "维": "wei",
  "绿": "lv,lu",
  "缓": "huan",
  "编": "bian",
  "缘": "yuan",
  "缝": "feng",
  "缩": "suo,su",
  "缺": "que",
  "网": "wang",
  "罩": "zhao",
  "置": "zhi",
  "署": "shu",
  "美": "mei",
  "翻": "fan",
  "考": "kao",
  "者": "zhe",
  "而": "er",
  "聊": "liao",
  "联": "lian",
  "聚": "ju",
  "背": "bei",
  "胡": "hu",
  "胶": "jiao",
  "能": "neng,nai",
  "脑": "nao",
  "脚": "jiao",
  "自": "zi",
  "航": "hang",
  "色": "se",
  "节": "jie",
  "花": "hua",
  "英": "ying",
  "范": "fan",
  "草": "cao",
  "荷": "he",
  "获": "huo",
  "菊": "ju",
  "菜": "cai",
  "营": "ying",
  "落": "luo,la,lao",
  "藏": "cang,zang",
  "虚": "xu",
  "虹": "hong",
  "行": "xing,hang",
  "补": "bu",
  "表": "biao",
  "被": "bei,pi",
  "裁": "cai",
  "装": "zhuang",
  "要": "yao",
  "覆": "fu",
  "见": "jian,xian",
  "观": "guan",
  "规": "gui",
  "视": "shi",
  "览": "lan",
  "觉": "jue,jiao",
  "角": "jiao,jue",
  "解": "jie,xie",
  "言": "yan",
  "警": "jing",
  "计": "ji",
  "订": "ding",
  "认": "ren",
  "让": "rang",
  "训": "xun",
  "议": "yi",
  "记": "ji",
  "设": "she",
  "访": "fang",
  "证": "zheng",
  "评": "ping",
  "识": "shi,zhi",
  "词": "ci",
  "译": "yi",
  "试": "shi",
  "话": "hua",
  "询": "xun",
  "详": "xiang,yang",
  "语": "yu",
  "误": "wu",
  "说": "shuo,shui,yue",
  "请": "qing",
  "诺": "nuo",
  "读": "du,dou",
  "调": "tiao,diao,zhou",
  "谷": "gu",
  "象": "xiang",
  "负": "fu",
  "败": "bai",
  "购": "gou",
  "贮": "zhu",
  "费": "fei",
  "资": "zi",
  "赖": "lai",
  "走": "zou",
  "起": "qi",
  "超": "chao",
  "跑": "pao",
  "距": "ju",
  "跟": "gen",
  "跨": "kua",
  "路": "lu",
  "跳": "tiao,tao",
  "踪": "zong",
  "身": "shen",
  "转": "zhuan,zhuai",
  "轮": "lun",
  "轻": "qing",
  "载": "zai",
  "辑": "ji",
  "输": "shu",
  "边": "bian",
  "迁": "qian",
  "过": "guo",
  "运": "yun",
  "进": "jin",
  "远": "yuan",
  "连": "lian",
  "迟": "chi",
  "追": "zhui,dui",
  "退": "tui",
  "送": "song",
  "适": "shi",
  "选": "xuan",
  "透": "tou",
  "逐": "zhu",
  "通": "tong",
  "速": "su",
  "造": "zao",
  "逻": "luo",
  "道": "dao",
  "遮": "zhe",
  "那": "na,nei",
  "部": "bu",
  "配": "pei",
  "采": "cai",
  "里": "li",
  "重": "zhong,chong",
  "量": "liang",
  "金": "jin",
  "针": "zhen",
  "钥": "yue,yao",
  "钩": "gou",
  "钮": "niu",
  "链": "lian",
  "销": "xiao",
  "锁": "suo",
  "错": "cuo",
  "锚": "mao",
  "键": "jian",
  "镜": "jing",
  "长": "chang,zhang",
  "闪": "shan",
  "闭": "bi",
  "问": "wen",
  "间": "jian",
  "阅": "yue",
  "队": "dui",
  "防": "fang",
  "阴": "yin",
  "附": "fu",
  "限": "xian",
  "除": "chu",
  "隆": "long",
  "随": "sui",
  "隔": "ge",
  "隙": "xi",
  "障": "zhang",
  "雄": "xiong",
  "集": "ji",
  "零": "ling",
  "需": "xu",
  "露": "lou,lu",
  "静": "jing",
  "面": "mian",
  "音": "yin",
  "页": "ye",
  "顶": "ding",
  "项": "xiang",
  "顺": "shun",
  "预": "yu",
  "频": "pin,bin",
  "题": "ti",
  "颜": "yan",
  "额": "e",
  "风": "feng",
  "馈": "kui",
  "首": "shou",
  "马": "ma",
  "驱": "qu",
  "验": "yan",
  "骤": "zhou",
  "骨": "gu",
  "高": "gao",
  "黑": "hei",
  "鼠": "shu",
  "齐": "qi",
}

    /* ---------------------------------------------------- core：拼音索引 */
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

const MAX_VARIANTS = 8
const ASCII_TOKEN = /^[a-z]+$/

function readingsOf(char) {
  const raw = PINYIN_READINGS[char]
  return raw ? raw.split(',') : null
}

function isAsciiToken(token) {
  return typeof token === 'string' && ASCII_TOKEN.test(token)
}

/**
 * 给一段文字建立拼音变体。
 * 返回 { variants: [{ py, initials, chars: [{ index, start, end }] }] }，
 * chars 记录每个原文字符对应的全拼区间，用于把拼音命中范围映射回汉字。
 */
function buildPinyin(text) {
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
function pinyinScore(pyField, token) {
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
function pinyinRanges(pyField, token) {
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
function mergeRanges(ranges) {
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

    /* ------------------------------------------------------ core：检索引擎 */
/**
 * 术语工具箱 · 检索引擎（core 层，与框架无关）
 *
 * 只做几件事：按领域取卡片、按关键词检索、按领域/二级分组切开、
 * 把卡片变成要插入的文本。不关心 UI、不关心宿主是 DSH 还是别的 Agent。
 */


const DEFAULT_LIMIT = 2000

function normalize(value) {
  return String(value === undefined || value === null ? '' : value).toLowerCase()
}

/** 检索词按空白切分；中文没有分词需求，整句子串匹配即可。 */
function tokenize(query) {
  const text = normalize(query).replace(/\s+/g, ' ').trim()
  if (text === '') return []
  return text.split(' ').filter((token) => token !== '')
}

function indexCard(card) {
  return {
    title: normalize(card.title),
    subtitle: normalize(card.subtitle),
    group: normalize(card.group),
    tags: (card.tags || []).map(normalize),
    aliases: (card.aliases || []).map(normalize),
    intro: normalize(card.intro),
    prompt: normalize(card.prompt),
    pinyin: {
      title: buildPinyin(card.title),
      aliases: (card.aliases || []).map(buildPinyin),
    },
  }
}

/**
 * 一个 token 在卡片里的最佳命中分值；0 表示没命中。
 * 标题命中权重最高，其次是标签、分组、副标题、介绍，正文只作为兜底。
 */
function scoreToken(index, token) {
  let best = 0
  if (index.title === token) best = 14
  else if (index.aliases.some((alias) => alias === token)) best = 12
  else if (index.title.indexOf(token) !== -1) best = 9
  else if (index.tags.some((tag) => tag === token)) best = 8
  else if (index.aliases.some((alias) => alias.indexOf(token) !== -1)) best = 7
  else if (index.tags.some((tag) => tag.indexOf(token) !== -1)) best = 6
  else if (index.group.indexOf(token) !== -1) best = 5
  else if (index.subtitle.indexOf(token) !== -1) best = 5
  else if (index.intro.indexOf(token) !== -1) best = 3
  else if (index.prompt.indexOf(token) !== -1) best = 1

  // 拼音兜底：中文名/别名可以打成全拼或首字母；命中拼音通常比正文更相关
  const pyTitle = pinyinScore(index.pinyin.title, token)
  if (pyTitle > best) best = pyTitle
  let pyAlias = 0
  for (const field of index.pinyin.aliases) {
    pyAlias = Math.max(pyAlias, pinyinScore(field, token))
  }
  if (pyAlias - 1 > best) best = pyAlias - 1
  return best
}

/**
 * @param {object} options
 * @param {Array} options.cards 卡片数组，保持原始顺序
 * @param {Array} options.categories 领域数组，决定分组顺序
 */
function createPromptEngine(options) {
  const sourceCards = Array.isArray(options && options.cards) ? options.cards : []
  const categories = Array.isArray(options && options.categories) ? options.categories : []

  const cards = []
  const indexById = new Map()
  for (const card of sourceCards) {
    if (!card || typeof card.id !== 'string' || card.id === '') continue
    if (indexById.has(card.id)) continue
    const copy = {
      id: card.id,
      category: card.category || (categories[0] && categories[0].id) || 'default',
      group: card.group || '',
      title: card.title || card.id,
      subtitle: card.subtitle || '',
      tags: Array.isArray(card.tags) ? card.tags.slice() : [],
      aliases: Array.isArray(card.aliases) ? card.aliases.slice() : [],
      intro: card.intro || '',
      prompt: card.prompt || '',
      href: card.href || '',
    }
    indexById.set(copy.id, copy)
    cards.push(copy)
  }

  const index = new Map(cards.map((card) => [card.id, indexCard(card)]))
  const categoryOrder = new Map(categories.map((category, position) => [category.id, position]))
  const positionOf = (card) => {
    const position = categoryOrder.get(card.category)
    return position === undefined ? categories.length : position
  }
  cards.sort((a, b) => positionOf(a) - positionOf(b))

  const categoryById = new Map(categories.map((category) => [category.id, category]))

  function listCards(categoryId) {
    if (!categoryId || categoryId === 'all') return cards.slice()
    return cards.filter((card) => card.category === categoryId)
  }

  /**
   * 检索：多个 token 之间是「且」，返回按相关度排序的卡片。
   * 空查询按领域顺序返回全部卡片（保持词库里的编排顺序）。
   */
  function search(query, extra) {
    const settings = extra || {}
    const limit = typeof settings.limit === 'number' && settings.limit > 0 ? settings.limit : DEFAULT_LIMIT
    const tokens = tokenize(query)
    const pool = listCards(settings.categoryId)
    if (tokens.length === 0) return pool.slice(0, limit)

    const hits = []
    for (const card of pool) {
      const cardIndex = index.get(card.id)
      let total = 0
      let matched = 0
      for (const token of tokens) {
        const score = scoreToken(cardIndex, token)
        if (score === 0) {
          matched = 0
          break
        }
        total += score
        matched += 1
      }
      if (matched === 0) continue
      // 整句命中标题时额外加权，让「drawcall」这种整词查询把最相关的排在前面。
      const whole = normalize(query).trim()
      if (whole !== '' && cardIndex.title.indexOf(whole) !== -1) total += 5
      hits.push({ card, score: total })
    }

    hits.sort((a, b) => b.score - a.score || positionOf(a.card) - positionOf(b.card))
    return hits.slice(0, limit).map((hit) => hit.card)
  }

  /** 扁平分组：[{ category, cards }]，跳过空领域。 */
  function group(list) {
    const input = Array.isArray(list) ? list : cards
    const buckets = new Map()
    for (const card of input) {
      const bucket = buckets.get(card.category) || []
      bucket.push(card)
      buckets.set(card.category, bucket)
    }
    const groups = []
    for (const category of categories) {
      const bucket = buckets.get(category.id)
      if (bucket && bucket.length > 0) groups.push({ category, cards: bucket })
    }
    for (const [categoryId, bucket] of buckets) {
      if (categoryById.has(categoryId)) continue
      groups.push({
        category: { id: categoryId, title: categoryId, icon: '·', summary: '' },
        cards: bucket,
      })
    }
    return groups
  }

  /**
   * 二级分组：[{ category, groups: [{ title, cards }] }]。
   * 领域顺序跟 CATEGORIES，领域内的分组按词库里首次出现的顺序排，
   * 这样卡片列表读起来是一条稳定的线，不会因为检索结果而抖动。
   */
  function groupSections(list) {
    return group(list).map((section) => {
      const buckets = new Map()
      for (const card of section.cards) {
        const title = card.group || '其他'
        const bucket = buckets.get(title) || []
        bucket.push(card)
        buckets.set(title, bucket)
      }
      const order = Array.isArray(section.category.groupOrder) ? section.category.groupOrder : []
      const rank = (title) => {
        const position = order.indexOf(title)
        return position === -1 ? order.length : position
      }
      const groups = []
      for (const [title, cardsInGroup] of buckets) {
        groups.push({ title, cards: cardsInGroup })
      }
      groups.sort((a, b) => rank(a.title) - rank(b.title))
      return { category: section.category, groups }
    })
  }

  function categoriesWithCounts(list) {
    const source = Array.isArray(list) ? list : cards
    return categories.map((category) => ({
      ...category,
      count: source.filter((card) => card.category === category.id).length,
    }))
  }

  /** 收集一段文字里的字面命中与拼音命中区间，合并后给 UI 画高亮。 */
  function collectHighlightRanges(text, tokens, pyField) {
    const source = String(text === undefined || text === null ? '' : text)
    const lower = normalize(source)
    const ranges = []
    for (const token of tokens) {
      let from = 0
      while (token !== '' && from <= lower.length - token.length) {
        const start = lower.indexOf(token, from)
        if (start === -1) break
        ranges.push([start, start + token.length])
        from = start + token.length
      }
    }
    if (pyField) {
      for (const token of tokens) {
        for (const range of pinyinRanges(pyField, token)) ranges.push(range)
      }
    }
    return mergeRanges(ranges)
  }

  /**
   * 一张卡片在当前查询下的高亮区间：标题（字面 + 拼音）和副标题（字面）。
   * 区间是原文下标，适配层直接切片渲染 <mark>。
   */
  function highlightCard(card, query) {
    const tokens = tokenize(query)
    if (tokens.length === 0 || !card || !card.id) return { title: [], subtitle: [] }
    const cardIndex = index.get(card.id)
    return {
      title: collectHighlightRanges(card.title, tokens, cardIndex ? cardIndex.pinyin.title : null),
      subtitle: collectHighlightRanges(card.subtitle, tokens, null),
    }
  }

  /**
   * 把卡片变成要插入的文本。
   * 卡片里存的是一个「词」而不是一段话：草稿为空时直接落地，
   * 草稿已有内容时用一个空格接上，连续点几张卡片就能拼出一句话。
   */
  function composeInsert(card, draft) {
    const prompt = card && typeof card.prompt === 'string' ? card.prompt : ''
    const current = typeof draft === 'string' ? draft : ''
    if (prompt === '') return { text: '', mode: 'empty' }
    if (current.trim() === '') return { text: prompt, mode: 'empty' }
    if (/[\n\s]$/.test(current)) return { text: prompt, mode: 'append' }
    return { text: ' ' + prompt, mode: 'append' }
  }

  function composeCopy(card) {
    return card && typeof card.prompt === 'string' ? card.prompt : ''
  }

  return {
    cards,
    categories,
    listCards,
    search,
    group,
    groupSections,
    categoriesWithCounts,
    highlightCard,
    composeInsert,
    composeCopy,
    byId(id) {
      return indexById.get(id) || null
    },
    get size() {
      return cards.length
    },
  }
}

    /* -------------------------------------------------- core：动作与降级 */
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
function createPromptToolboxController(options) {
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

    /* -------------------------------------------------- core：自定义术语 */
/**
 * 术语工具箱 · 自定义术语（core 层，与框架无关）
 *
 * 内置词库随插件版本发布，改一次要重新构建、发版、等用户升级。
 * 这个模块给用户一条免发版的通道：把自己的术语写成 JSON 导入，
 * 存在本机 localStorage 里，和内置词库合并后一起检索、插入。
 *
 * 输入格式（数组，或者单个对象，或者 { terms: [...] }）：
 *   { "group": "我的项目", "title": "结算弹窗", "subtitle": "Checkout Modal",
 *     "intro": "一句话介绍", "prompt": "可选，默认用 中文名 + 英文名",
 *     "aliases": ["别名1", "别名2"] }
 *
 * 只做校验和归一化，不碰文件、不碰 DOM。
 */

const CUSTOM_CATEGORY = {
  id: 'custom',
  title: '我的术语',
  icon: '★',
  summary: '本地导入，只存在这台机器',
  groupOrder: [],
}

const CUSTOM_TERMS_TEMPLATE = JSON.stringify([
  {
    group: '我的项目',
    title: '结算弹窗',
    subtitle: 'Checkout Modal',
    intro: '项目里的支付确认弹窗，导入后方便跟 AI 统一叫法',
  },
  {
    group: '我的项目',
    title: '背包拖拽',
    subtitle: 'Inventory Drag',
    aliases: ['物品拖放'],
    intro: '背包里拖动物品换位的交互',
  },
], null, 2)

const MAX_TERMS = 500
const MAX_PROMPT_LENGTH = 80

function asText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function shortHash(value) {
  let hash = 5381
  for (let index = 0; index < value.length; index += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(index)) | 0
  }
  return (hash >>> 0).toString(36)
}

function slugFor(value) {
  const slug = asText(value)
    .toLowerCase()
    .replace(/[^0-9a-z\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
  return slug === '' ? 'term' : slug
}

function normalizeAliases(value) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const aliases = []
  for (const item of value) {
    const alias = asText(item)
    if (alias === '' || seen.has(alias)) continue
    seen.add(alias)
    aliases.push(alias.slice(0, 40))
  }
  return aliases
}

function normalizeEntry(entry, index, errors) {
  const position = index + 1
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    errors.push('第 ' + position + ' 条不是对象')
    return null
  }
  const title = asText(entry.title || entry.name || entry.zh).slice(0, 40)
  if (title === '') {
    errors.push('第 ' + position + ' 条缺少 title')
    return null
  }
  const subtitle = asText(entry.subtitle || entry.en || entry.english).slice(0, 60)
  const group = asText(entry.group).slice(0, 30) || '我的术语'
  const intro = asText(entry.intro || entry.description).slice(0, 200)
  const aliases = normalizeAliases(entry.aliases)
  const fallbackPrompt = subtitle === '' ? title : title + ' ' + subtitle
  const prompt = asText(entry.prompt || fallbackPrompt).replace(/\s+/g, ' ')
  if (prompt === '') {
    errors.push('第 ' + position + ' 条没有可插入的文本')
    return null
  }
  if (prompt.length > MAX_PROMPT_LENGTH) {
    errors.push('第 ' + position + ' 条的 prompt 太长（最多 ' + MAX_PROMPT_LENGTH + ' 个字符）')
    return null
  }
  const tags = []
  if (subtitle !== '') tags.push(subtitle.toLowerCase())
  tags.push(group)
  for (const alias of aliases) tags.push(alias.toLowerCase())
  return {
    // 同一个 中文名 + 英文名 反复导入得到同一个 id，方便合并去重
    id: 'custom:' + slugFor(title) + '-' + shortHash(title + '|' + subtitle),
    category: CUSTOM_CATEGORY.id,
    group: group,
    title: title,
    subtitle: subtitle,
    tags: tags,
    aliases: aliases,
    intro: intro,
    prompt: prompt,
    href: '',
  }
}

/**
 * 把用户提供的 JSON（字符串或已解析的值）变成卡片。
 * 返回 { cards, errors }：合法条目全部收下，非法条目跳过并给出一条中文原因。
 */
function parseCustomTerms(input) {
  let data = input
  if (typeof input === 'string') {
    if (input.trim() === '') return { cards: [], errors: [] }
    try {
      data = JSON.parse(input)
    } catch (error) {
      return { cards: [], errors: ['JSON 解析失败：' + (error && error.message ? error.message : '格式不对')] }
    }
  }
  if (data && !Array.isArray(data) && Array.isArray(data.terms)) data = data.terms
  if (data && !Array.isArray(data) && typeof data === 'object') data = [data]
  if (!Array.isArray(data)) return { cards: [], errors: ['需要一个术语数组'] }

  const errors = []
  if (data.length > MAX_TERMS) {
    errors.push('一次最多导入 ' + MAX_TERMS + ' 条，后面的已忽略')
  }
  const cards = []
  const seen = new Set()
  data.slice(0, MAX_TERMS).forEach(function (entry, index) {
    const card = normalizeEntry(entry, index, errors)
    if (!card || seen.has(card.id)) return
    seen.add(card.id)
    cards.push(card)
  })
  return { cards: cards, errors: errors }
}

    /* ------------------------------------------------------ core：收藏 */
/**
 * 术语工具箱 · 收藏（core 层，与框架无关）
 *
 * 只处理「id 列表」：归一化、切换、按收藏顺序取卡片。
 * 持久化留给适配层（DSH 用 localStorage），别的 Agent 可以存数据库、文件或内存。
 */

const FAVORITES_LIMIT = 500

/** 去重、去空白、过滤非字符串；超过上限的部分丢掉，避免 localStorage 无限膨胀。 */
function normalizeFavoriteIds(input) {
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

function isFavoriteId(ids, id) {
  return normalizeFavoriteIds(ids).indexOf(id) !== -1
}

/** 新收藏放最前，取消收藏只移除该 id；不修改入参。 */
function toggleFavoriteId(ids, id) {
  const current = normalizeFavoriteIds(ids)
  if (typeof id !== 'string' || id === '') return current
  if (current.indexOf(id) !== -1) return current.filter((item) => item !== id)
  return normalizeFavoriteIds([id].concat(current))
}

/** 按收藏顺序返回卡片；词库里不存在的 id（例如自定义术语被清空）自动跳过。 */
function favoriteCards(cards, ids) {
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

    /* ------------------------------------------------------ core：隐藏 */
/**
 * 术语工具箱 · 隐藏（core 层，与框架无关）
 *
 * 隐藏只是一串卡片 id：被隐藏的词不进入「全部」、领域、收藏和搜索结果，
 * 只出现在「隐藏」分类里。和收藏一样，持久化交给宿主适配层。
 */
const HIDDEN_LIMIT = 500

function normalizeHiddenIds(input) {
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

function isHiddenId(ids, id) {
  return Array.isArray(ids) && typeof id === 'string' && ids.indexOf(id) !== -1
}

/** 已隐藏则取消，否则放到最前；不修改入参。 */
function toggleHiddenId(ids, id) {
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
function hiddenCards(cards, ids) {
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

    /* ------------------------------------------------ core：分类可见性 */
/**
 * 术语工具箱 · 分类可见性（core 层，与框架无关）
 *
 * 用户可以在设置里关掉某个分类。关闭后该分类的卡片不再出现在
 * 「全部」、搜索、收藏和隐藏里；设置页仍保留开关，随时可以打开。
 * 这里只存分类 id，不碰 localStorage、DOM 或 UI。
 */

const DISABLED_CATEGORIES_LIMIT = 100

const SPECIAL_IDS = new Set(['all', 'favorites', 'hidden'])

/** 去重、过滤空值和保留分类 id，保持用户关闭的顺序。 */
function normalizeDisabledCategories(ids) {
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

function isCategoryDisabled(ids, id) {
  if (typeof id !== 'string' || !Array.isArray(ids)) return false
  return ids.indexOf(id) !== -1
}

function toggleDisabledCategoryId(ids, id) {
  const current = normalizeDisabledCategories(ids)
  if (isCategoryDisabled(current, id)) {
    return current.filter((value) => value !== id)
  }
  return normalizeDisabledCategories([id].concat(current))
}

/** 关闭分类后过滤卡片；没有关闭任何分类时直接返回原数组。 */
function filterCardsByCategories(cards, ids) {
  if (!Array.isArray(cards)) return []
  const disabled = normalizeDisabledCategories(ids)
  if (disabled.length === 0) return cards
  return cards.filter((card) => !isCategoryDisabled(disabled, card && card.category))
}

    /* ------------------------------------------------------ DSH 适配层 */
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
function createDshClient(deps) {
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

    return createDshClient({ React: React, ReactDOM: ReactDOM, styles: STYLES })
  },
})
