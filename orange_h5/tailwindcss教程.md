# uni-app 中使用 Tailwind CSS（含踩坑记录）

本文以本项目 [orange_h5](file:///f:/learning/agent/python/orange_plant_rag/orange_h5) 为例，记录在 uni-app（HBuilderX / uni-app 构建链路）里接入 Tailwind CSS 的完整做法，以及我实际踩过的坑与排查路径。

## 目标与结论（先讲人话）

- Tailwind 是否“安装成功”，不等于“页面会生效”
- 真正决定生效的是：Tailwind 指令（`@tailwind base/components/utilities`）有没有被构建链路编译成最终 CSS
- 在 HBuilderX/uni-app 的某些场景里，`tailwind.css` 里的 `@tailwind ...` 可能不会被正确处理，导致你写了 `p-4/bg-slate-100` 但最终根本没有对应的 CSS 规则
- 最稳妥的兜底方案：把 Tailwind **预编译**成普通的 `.css` 文件，然后在 `App.vue` 里以 `style src` 的方式全局引入

## 1. 安装依赖（Tailwind 必备三件套）

在项目根目录确保至少有：

- `tailwindcss`
- `postcss`
- `autoprefixer`

本项目对应配置见 [package.json](file:///f:/learning/agent/python/orange_plant_rag/orange_h5/package.json)。

验证是否真实安装（而不是只写进 package.json）：

```bash
npm ls tailwindcss --depth=0
node -p "require.resolve('tailwindcss/package.json')"
```

## 2. Tailwind 最小文件结构（推荐）

建议你在根目录放这些文件（本项目已具备）：

- [tailwind.css](file:///f:/learning/agent/python/orange_plant_rag/orange_h5/tailwind.css)：只放 Tailwind 指令
- [tailwind.config.js](file:///f:/learning/agent/python/orange_plant_rag/orange_h5/tailwind.config.js)：扫描内容路径 content
- [postcss.config.js](file:///f:/learning/agent/python/orange_plant_rag/orange_h5/postcss.config.js)：接入 tailwindcss + autoprefixer（小程序可选 weapp-tailwindcss）
- [App.vue](file:///f:/learning/agent/python/orange_plant_rag/orange_h5/App.vue)：全局引入最终 CSS

`tailwind.css` 推荐内容：

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## 3. 配置 Tailwind 扫描范围（content 很关键）

Tailwind 只会为它扫描到的 class 生成 CSS。如果 `content` 配错，你写再多 class 也不会生成样式。

本项目 [tailwind.config.js](file:///f:/learning/agent/python/orange_plant_rag/orange_h5/tailwind.config.js) 里做了两点实用处理：

- 扫描 `pages/、components/、hooks/` 等路径
- Windows 路径统一替换成 `/`，避免 glob 匹配失败

建议你至少包含：

- `./App.vue`
- `./pages/**/*.{vue,js,ts}`
- `./components/**/*.{vue,js,ts}`

## 4. PostCSS 管道（tailwindcss + autoprefixer）

本项目 [postcss.config.js](file:///f:/learning/agent/python/orange_plant_rag/orange_h5/postcss.config.js) 目前是：

- 默认启用 `tailwindcss()` + `autoprefixer()`
- 如果是小程序平台（`mp-*`），额外启用 `weapp-tailwindcss()`

如果你仅做 H5，也可以先只保留：

```js
module.exports = {
  plugins: [require('tailwindcss')(), require('autoprefixer')()],
}
```

## 5. 全局引入方式（核心踩坑点）

### 5.1 常见做法：在入口 import（可能踩坑）

很多 Web 项目习惯在入口文件里引入：

```js
import './tailwind.css'
```

但在 uni-app / HBuilderX 的构建链路下，这种方式有时会出现“看起来引入了，但 Tailwind 指令没被编译”的情况，表现为：

- 页面 class 都写对了
- 但 DevTools 里找不到 `.bg-slate-100` 之类的 CSS 规则
- 说明 `@tailwind ...` 没被处理

### 5.2 更稳的方式：在 App.vue 全局引入（推荐）

把全局 CSS 放到 `App.vue` 里，uni-app 更容易当作“全局样式”处理。

本项目当前采用：

```vue
<style src="./tailwind.generated.css"></style>
```

对应文件见 [App.vue](file:///f:/learning/agent/python/orange_plant_rag/orange_h5/App.vue)。

## 6. 终极兜底：预编译 Tailwind（解决“引入了但不生效”）

这是本次最关键的踩坑结论：

> HBuilderX/uni-app 某些链路下不会把 `tailwind.css` 里的 `@tailwind ...` 指令编译成最终 CSS。

解决方法：手动把 Tailwind 编译成普通 CSS 文件，再让 uni-app 直接加载普通 CSS。

在项目根目录执行：

```bash
npx tailwindcss -c tailwind.config.js -i ./tailwind.css -o ./tailwind.generated.css --minify
```

生成的文件在本项目是 [tailwind.generated.css](file:///f:/learning/agent/python/orange_plant_rag/orange_h5/tailwind.generated.css)。

### 6.1 如何确认“真的生成了你写的 class”

比如你页面写了：

- `bg-slate-100`
- `from-blue-500`
- `text-emerald-600`

你可以直接在生成的 CSS 里搜索：

```bash
rg "\\.bg-slate-100|\\.from-blue-500|\\.text-emerald-600" tailwind.generated.css
```

如果搜得到，说明 Tailwind “生成没问题”；接下来就只剩“有没有被加载进页面”。

## 7. 快速验证页（建议保留一个测试页面）

本项目有一个 Tailwind 测试页面：[pages/tailwind-test/index.vue](file:///f:/learning/agent/python/orange_plant_rag/orange_h5/pages/tailwind-test/index.vue)

它包含渐变、圆角、阴影、网格等典型 Tailwind 样式。判断标准：

- 能看到渐变块、阴影、圆角：Tailwind 生效
- 全部像“普通白板”：Tailwind 没生效（通常是“没生成”或“没加载”）

## 8. 常见坑清单（按出现概率排序）

### 坑 1：写了 Tailwind class，但最终没有 CSS 规则

现象：

- 页面 class 存在
- 但最终 CSS 里根本没有 `.p-4/.bg-xxx` 等规则

原因：

- Tailwind 没扫描到这些文件（`content` 配错）
- 或构建链路没有跑 Tailwind（`@tailwind` 指令没被处理）

解决：

- 先修 `tailwind.config.js` 的 `content`
- 再用“预编译”方案生成 `tailwind.generated.css`

### 坑 2：`@import "./tailwind.css"` 也引了，但依旧没效果

现象：

- 你看到 `tailwind.css` 确实被 import 了
- 但页面仍无 Tailwind 样式

原因：

- 你 import 的是“带 `@tailwind` 指令的源文件”，而不是编译后的 CSS

解决：

- import / style src 的应该是 `tailwind.generated.css`（普通 CSS）

### 坑 3：以为是 H5 的问题，其实在跑小程序构建目录

现象：

- 看到了 `unpackage/dist/dev/mp-weixin/...` 的产物
- 但你正在调 H5

建议：

- 明确你当前运行的平台，分别检查产物与网络请求
- 小程序需要额外的适配（如 `weapp-tailwindcss`），H5 不需要

### 坑 4：uni-app 自带样式重置与 Tailwind preflight 冲突

现象：

- 一些标签/默认样式表现奇怪

处理策略：

- 本项目在 [tailwind.config.js](file:///f:/learning/agent/python/orange_plant_rag/orange_h5/tailwind.config.js) 里设置了 `corePlugins.preflight = false`，减少与 uni-app 默认样式的冲突

## 9. 推荐工作流（不容易翻车）

1. 正常写页面 class（例如在 [pages/tailwind-test/index.vue](file:///f:/learning/agent/python/orange_plant_rag/orange_h5/pages/tailwind-test/index.vue)）
2. 每次新增 class 后运行一次预编译命令，更新 `tailwind.generated.css`
3. 在 `App.vue` 里用 `<style src="./tailwind.generated.css"></style>` 全局引入
4. 重启一次 H5 预览（避免全局样式没刷新）

如果你希望省掉第 2 步的手动执行，可以后续再加一个脚本或 watch 流程（取决于你在用 npm 还是 HBuilderX 内置构建）。

