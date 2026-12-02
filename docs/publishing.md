# 发布术语工具箱

本文是 `dsh-glossary-toolbox` 的发布清单。插件是纯前端 bundle：宿主半只打一行日志，浏览器半在 `conversation.input.left` 注册入口；安装包只需要 `package.json` 的 `files` 列表里的文件。

## 0. 一次性准备

- npm 包名：`dsh-glossary-toolbox`（2026-12 查询时未被占用）。
- GitHub：账号 `ChongYuGit`，目标仓库 `https://github.com/ChongYuGit/dsh-glossary-toolbox`。
- DSH 自带的 Node 与 pnpm 不在 `PATH` 时，先指定绝对路径：

```sh
NODE="C:/Users/重玉/.dsh/dsh-runtimes/dsh-next-primary-runtime/dependencies/node/bin/node.exe"
PNPM="C:/Users/重玉/.dsh/dsh-runtimes/dsh-next-primary-runtime/dependencies/pnpm/bin/pnpm.mjs"
"$NODE" "$PNPM" --version
```

- 登录 npm（只需一次；会打开浏览器或提示输入 token）：

```sh
"$NODE" "$PNPM" login
"$NODE" "$PNPM" whoami
```

## 1. 发布前检查

```sh
cd dsh-glossary-toolbox
"$NODE" scripts/build.mjs
"$NODE" tests/smoke.mjs
```

冒烟测试应输出 458 张卡片、7 个领域、150 条带别名，并以退出码 0 结束。构建会重写 `client.js`；产物是确定性的，没有时间戳。

`package.json` 里的 `prepublishOnly` 会在发布时再跑一遍 build + smoke。若 `node` 不在 `PATH`，先把 Node 目录加进去：

```sh
export PATH="C:/Users/重玉/.dsh/dsh-runtimes/dsh-next-primary-runtime/dependencies/node/bin:$PATH"
```

## 2. 发布到 npm

```sh
"$NODE" "$PNPM" publish --no-git-checks
"$NODE" "$PNPM" view dsh-glossary-toolbox version
```

- 包名没有 scope，`--access public` 可省略。
- 若开了 2FA，pnpm 会要求一次性验证码。
- 首次发布后，用户可以用 `dsh plugin add dsh-glossary-toolbox` 安装；预构建包不需要 `allowBuilds` 构建授权。

## 3. 建 GitHub 仓库并推送

先在 GitHub 网页创建一个 **public、空** 仓库 `ChongYuGit/dsh-glossary-toolbox`（不要勾选自动生成 README）。本仓库的提交已经压缩成一个 `v0.1.0` 根提交，直接推送：

```sh
git remote add origin https://github.com/ChongYuGit/dsh-glossary-toolbox.git
git push -u origin main
git push origin v0.1.0
```

如果 `origin` 已存在，用 `git remote set-url origin <url>`；只有从零重建仓库时，才需要 `git init`、`git add .`、`git commit`、`git branch -M main`。

到仓库设置里添加 topic `dsh-plugin`。awesome-dsh-plugin 要求仓库创建满 1 天，才接受收录 PR；当天先发 npm 不影响。

## 4. 投稿 awesome-dsh-plugin

仓库满 1 天后，fork `awesome-dsh-plugin/awesome-dsh-plugin`，只新增一个文件：

`data/plugins/ChongYuGit__dsh-glossary-toolbox.yml`

```yaml
url: https://github.com/ChongYuGit/dsh-glossary-toolbox
name: ChongYuGit/dsh-glossary-toolbox
category: ui
description:
  en: Adds a searchable glossary of 458 UI, AI, backend, product, engineering, Git and design terms to the DSH composer, with pinyin search, highlighting, favorites, hiding and custom terms.
  zh: 在输入框旁加入可检索的 458 条术语卡片，支持拼音搜索、命中高亮、收藏、隐藏与自定义术语。
```

注意：

- 描述必须与代码一致：458 条、7 个领域、拼音、高亮、收藏、隐藏、自定义术语都真实存在。
- `description.en` 必须单行、以句号结尾；英文里不要出现 `: `，否则 YAML 要加引号。
- 不要手改两个 README；列表由 `data/plugins/*.yml` 生成。
- 仓库根目录的 `package.json` 已声明 `dsh.bundle`，这是 `dsh plugin add` 能安装的前提。
- PR 只加这一个 YAML，不动别人的条目。

合并后，列表站点与 dshmarket 通常一天内更新。dsh 0.2.1+ 也可以在 **插件 → 发现 → 索引源** 添加：

```
https://cdn.jsdelivr.net/npm/dsh-plugin-catalog/index.json
```

## 5. tarball 兜底

npm 暂时不可用，或想让市场直接给预构建包时：

```sh
mkdir -p dist
"$NODE" "$PNPM" pack --pack-destination dist
```

把 `dist/dsh-glossary-toolbox-0.1.0.tgz` 附到 GitHub Release `v0.1.0`，用户可以：

```sh
dsh plugin add ./dsh-glossary-toolbox-0.1.0.tgz
```

投稿 YAML 可以加一行（必须是 GitHub 托管的 `.tgz`）：

```yaml
tarball: https://github.com/ChongYuGit/dsh-glossary-toolbox/releases/download/v0.1.0/dsh-glossary-toolbox-0.1.0.tgz
```

## 6. 后续版本

1. 改 `src/core/terms/*.js`、`annotations.js` 或适配层。
2. 升 `package.json` 的 `version`。
3. `build` + `smoke`，提交并打同名 tag。
4. `pnpm publish`；需要时补 GitHub Release。
5. 用户到插件页卸载重装或升级后刷新页面。

awesome 的条目不需要每次发版都改；只有仓库地址、描述、分类变化时才更新 YAML。

## 7. 发布检查表

- [ ] `pnpm whoami` 显示 npm 账号
- [ ] `node scripts/build.mjs` 成功
- [ ] `node tests/smoke.mjs` 退出码 0
- [ ] `git status` 干净，版本号与 tag 一致
- [ ] `pnpm publish` 成功，`pnpm view <包名> version` 与本地一致
- [ ] GitHub 仓库 public，有 `dsh-plugin` topic，创建满 1 天
- [ ] awesome PR 只新增 `data/plugins/ChongYuGit__dsh-glossary-toolbox.yml`
