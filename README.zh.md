# Bijou

![Bijou 演示合集：Bijou 标题、渲染实验室的光线追踪器、实时仪表盘、一个组件的四种输出模式、DOGFOOD 从英语切换到西班牙语、guidedFlow() 与 explainability()、绘图语法、主题切换，以及安装命令](assets/recordings/hero.webp)

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · 简体中文

使用 TypeScript 构建终端应用程序，从一个小型 CLI 到完整的屏幕工作台。

[阅读教学手册](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf) · [设计档案](docs/book/bijou-archive.pdf) · [阅读完整的 Bijou 设计文档](docs/book/bijou-designs.pdf)

![DOGFOOD 在 Ghostty 中运行](assets/screenshots/dogfood-components.png)

DOGFOOD 是用 Bijou 构建的：一个组件浏览器、实时文档和尝试布局与主题的地方。这些都是真实的 Ghostty 截图；[查看主题实验室和设置](assets/screenshots/README.md)。

![组件库每张幻灯片展示](assets/recordings/components.webp)

组件库一次展示一个 Bijou 组件，及其变体和每个模式下的输出。运行 `npm run components` 即可。

## 开始使用 Bijou

使用 Node.js 22.12 或更高版本和 npm，然后运行以下代码：

```sh
 git clone https://github.com/flyingrobots/bijou.git
 cd bijou
 npm ci
 npm run build
 npm run dogfood
```

在标题屏幕按回车键。使用方向键和 Tab 键进行探索，按 F2 打开设置，按 q 或 Ctrl-C 退出。

要尝试一个更小的示例，请运行 `npm run hello` 或 `npm run counter`。

要在不安装任何内容的情况下尝试 Bijou，可以在浏览器中打开 [示例画廊](https://flyingrobots.github.io/bijou/gallery.html)：DOGFOOD、浸泡基准和 [有趣示例](https://flyingrobots.github.io/bijou/gallery.html?app=fun) 在那里运行（基于 canvas）。GitHub Pages 从 `main` 发布它（参见 [`examples/web-gpu`](examples/web-gpu/README.md#published-site)）。

## 构建自己的应用程序

使用发布的 scaffolder 创建一个启动项目：

```sh
 npm create bijou-tui-app@latest my-app
 cd my-app
 npm install
 npm run dev
```

按照 **[作业监视器教程](https://github.com/flyingrobots/bijou-job-monitor)**，从教学手册开始构建、测试和发布完整应用程序。对于一个小型应用和包指导，请参阅 [Build your first Bijou app](docs/guides/getting-started.md)。

## 功能

- **组件:** 提示、表单、表格、树形结构、图表和可重用的 Blocks。
- **应用程序布局:** 面板、标签、抽屉、覆盖和命令面板。
- **类型化应用程序状态:** 模型、更新和视图，以及用于效果的命令。
- **运动和排版:** 弹簧、过渡、渐变和栅格字体。
- **主题和本地化:** 语义颜色令牌、浅色和深色主题以及翻译工具。
- **不同环境下的输出:** 交互式终端、管道和可访问文本。

## v8.0.0 的新内容

配置 Markdown 字体、带有动画标题的 DOGFOOD、受教学手册启发的主题以及广泛的主题覆盖。尝试以下命令中的排版示例：

```sh
 npm run markdown-font -- examples/markdown-font/sample.md --configure
```

详细信息请参阅 [changelog](docs/CHANGELOG.md)。

## 平台支持

Bijou 在 macOS 和 Linux 上开发和验证，使用 Node.js 20 和 22。CI 在 Linux 上运行 Bijou 的完整测试套件。

> [!NOTE]
> **Windows 是部分支持的。** 在每个拉取请求中，CI 在 GitHub 主机提供的 Windows Server 2022 运行器上构建 Bijou 并在那里运行其测试集中的一个子集：事件总线、管道、Node 主机和 MCP 服务器等。其余测试仅在 Linux 上运行。Bijou 在 Windows 终端中未经过测试。

## 继续阅读

[文档](docs/README.md) · [应用指南](docs/guides/getting-started.md) · [贡献者指南](docs/development.md) · [问题](https://github.com/flyingrobots/bijou/issues) · [许可证](LICENSE)
