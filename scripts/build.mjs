#!/usr/bin/env node
/**
 * 术语工具箱 · 构建脚本。
 *
 * 目标：把一个「多文件、可读、可测」的源码树，压成一个 DSH 客户端能直接吃的
 * 单文件 bundle（client.js），因为客户端模块加载器只接受 window.__ModuleLoader__.load
 * 形式、并且 bundle 内部不支持相对 require。
 *
 * 做法：
 *   1. 读 core（词条、装配、拼音、检索、动作、自定义、收藏、隐藏）+ DSH 适配层 + 样式表
 *   2. 去掉 import / export 语法，按固定顺序拼进同一个 factory 作用域
 *   3. CSS 以 JSON 字符串注入，运行时由适配层插进 <head>
 *
 * 输出是确定性的：同样的输入一定得到同样的 client.js（不含时间戳）。
 *
 * 用法：node scripts/build.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

function read(relativePath) {
  return readFileSync(resolve(root, relativePath), 'utf8')
}

/**
 * 把 ESM 源文件变成可以塞进同一作用域的普通脚本片段。
 * 只处理本项目用到的形态（单行 import、行首 export），遇到别的语法直接报错，
 * 免得生成一个看起来能跑、实际语义变了的 bundle。
 */
function stripModuleSyntax(source, label) {
  const withoutImports = source
    .split('\n')
    .filter((line) => !/^import\s/.test(line))
    .join('\n')
  const withoutExports = withoutImports
    .split('\n')
    .map((line) => line.replace(/^export\s+(?=(?:async\s+)?(?:function|const|let|class)\b)/, ''))
    .join('\n')

  if (/^\s*(?:import|export)\s/m.test(withoutExports)) {
    throw new Error(label + ' 里还有 ESM 语法，无法安全内联')
  }
  return withoutExports.trim()
}

const packageJson = JSON.parse(read('package.json'))
const termModules = ['frontend', 'ai', 'backend', 'product', 'tech', 'game', 'git', 'design'].map((domain) => ({
  domain,
  source: stripModuleSyntax(read('src/core/terms/' + domain + '.js'), 'src/core/terms/' + domain + '.js'),
}))
const annotations = stripModuleSyntax(read('src/core/terms/annotations.js'), 'src/core/terms/annotations.js')
const catalog = stripModuleSyntax(read('src/core/catalog.js'), 'src/core/catalog.js')
const pinyinData = stripModuleSyntax(read('src/core/pinyin-data.js'), 'src/core/pinyin-data.js')
const pinyin = stripModuleSyntax(read('src/core/pinyin.js'), 'src/core/pinyin.js')
const engine = stripModuleSyntax(read('src/core/engine.js'), 'src/core/engine.js')
const controller = stripModuleSyntax(read('src/core/controller.js'), 'src/core/controller.js')
const custom = stripModuleSyntax(read('src/core/custom.js'), 'src/core/custom.js')
const favorites = stripModuleSyntax(read('src/core/favorites.js'), 'src/core/favorites.js')
const hidden = stripModuleSyntax(read('src/core/hidden.js'), 'src/core/hidden.js')
const categoryVisibility = stripModuleSyntax(read('src/core/category-visibility.js'), 'src/core/category-visibility.js')
const adapter = stripModuleSyntax(read('src/adapters/dsh/index.js'), 'src/adapters/dsh/index.js')
const styles = read('src/adapters/dsh/styles.css')

const banner = [
  '/*!',
  ' * ' + packageJson.name + ' v' + packageJson.version + ' · 浏览器半',
  ' *',
  ' * 本文件由 scripts/build.mjs 从下面的源码生成，不要直接改这里：',
  ' *   src/core/terms/*.js       术语原始数据：分组 / 中英名 / 自写简介（与框架无关）',
  ' *   src/core/terms/annotations.js 别名与外部深链（按 id 索引）',
  ' *   src/core/catalog.js       把术语数据装配成卡片与领域（与框架无关）',
  ' *   src/core/pinyin-data.js   763 个汉字的去声调读音表（Unicode Unihan 衍生）',
  ' *   src/core/pinyin.js        全拼 / 首字母索引与高亮区间映射（与框架无关）',
  ' *   src/core/engine.js        检索、分组、命中高亮、插入文本编排（与框架无关）',
  ' *   src/core/controller.js    选卡后的动作与降级（与框架无关）',
  ' *   src/core/custom.js        自定义术语的解析与校验（与框架无关）',
  ' *   src/core/favorites.js     收藏 id 的归一化、切换与取卡（与框架无关）',
  ' *   src/core/hidden.js        隐藏 id 的归一化、切换与取卡（与框架无关）',
  ' *   src/core/category-visibility.js 分类开关的归一化、切换与过滤（与框架无关）',
  ' *   src/adapters/dsh/index.js DSH 适配层（React 组件 + 槽位注册）',
  ' *   src/adapters/dsh/styles.css 样式（构建时以字符串注入）',
  ' */',
].join('\n')

const output = [
  banner,
  'window.__ModuleLoader__.load({',
  "  id: '" + packageJson.name + "',",
  '  factory: function (require) {',
  "    const React = require('react')",
  "    const ReactDOM = require('react-dom')",
  '    const STYLES = ' + JSON.stringify(styles),
  '',
  '    /* --------------------------------------------------------- core：词条 */',
  ...termModules.map(function (module) {
    return '    /* terms/' + module.domain + '.js */\n' + module.source
  }),
  '',
  '    /* --------------------------------------------------- terms/annotations.js */',
  annotations,
  '',
  '    /* ---------------------------------------------------------- core：词库 */',
  catalog,
  '',
  '    /* ------------------------------------------------- core：拼音读音表 */',
  pinyinData,
  '',
  '    /* ---------------------------------------------------- core：拼音索引 */',
  pinyin,
  '',
  '    /* ------------------------------------------------------ core：检索引擎 */',
  engine,
  '',
  '    /* -------------------------------------------------- core：动作与降级 */',
  controller,
  '',
  '    /* -------------------------------------------------- core：自定义术语 */',
  custom,
  '',
  '    /* ------------------------------------------------------ core：收藏 */',
  favorites,
  '',
  '    /* ------------------------------------------------------ core：隐藏 */',
  hidden,
  '',
  '    /* ------------------------------------------------ core：分类可见性 */',
  categoryVisibility,
  '',
  '    /* ------------------------------------------------------ DSH 适配层 */',
  adapter,
  '',
  '    return createDshClient({ React: React, ReactDOM: ReactDOM, styles: STYLES })',
  '  },',
  '})',
  '',
].join('\n')

writeFileSync(resolve(root, 'client.js'), output, 'utf8')

const kb = (value) => (value / 1024).toFixed(1) + ' KB'
console.log('client.js 已生成：' + kb(Buffer.byteLength(output, 'utf8')))
console.log('  词库 ' + kb(Buffer.byteLength(catalog, 'utf8')) +
  ' · 引擎 ' + kb(Buffer.byteLength(engine, 'utf8')) +
  ' · 控制器 ' + kb(Buffer.byteLength(controller, 'utf8')) +
  ' · 自定义 ' + kb(Buffer.byteLength(custom, 'utf8')) +
  ' · 收藏 ' + kb(Buffer.byteLength(favorites, 'utf8')) +
  ' · 隐藏 ' + kb(Buffer.byteLength(hidden, 'utf8')) +
  ' · 分类 ' + kb(Buffer.byteLength(categoryVisibility, 'utf8')) +
  ' · 拼音 ' + kb(Buffer.byteLength(pinyin + pinyinData, 'utf8')) +
  ' · 适配层 ' + kb(Buffer.byteLength(adapter, 'utf8')) +
  ' · 样式 ' + kb(Buffer.byteLength(styles, 'utf8')))
