<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme-header-dark.svg">
    <img src="docs/assets/readme-header-light.svg" alt="System Design Coach：你来画系统，Claude 来批注。" width="640">
  </picture>
</p>

<p align="center">
  <a href="SKILL.md"><img alt="Claude Code skill" src="https://img.shields.io/badge/claude_code-skill-FFC94D?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="scripts/server.py"><img alt="Python 3.8+" src="https://img.shields.io/badge/python-3.8+-3A78FF?style=for-the-badge&logo=python&logoColor=white&labelColor=0B0B0C"></a>
  <a href="#development"><img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-3DDC97?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="assets/board/"><img alt="No build step" src="https://img.shields.io/badge/build_step-none-FF5A5F?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-8FA6C1?style=for-the-badge&labelColor=0B0B0C"></a>
</p>

<p align="center"><a href="README.md">English</a> · <b>简体中文</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <a href="README.hi.md">हिन्दी</a></p>

# System Design Coach

**一个带实时白板的系统设计教练，以 Claude Code 技能（skill）的形式提供。**

你在浏览器画布上画出架构。Claude 把它读成结构化 JSON，按评分标准进行评审，再把反馈写回白板：钉在组件上的评论、圈出问题的红笔圈、1–4 分的评分卡，以及可以预览（绿色为新增，红色为删除）并一键应用（可撤销）的修改建议。

**先画，再问。** 教练评审的是白板上实际画出的内容，而不是你心里想画的东西。所以当你认真确定一个设计、让它接受批注时，收获最大：写下的内容越多（容量估算、API、数据模型），评审就越精准。

[快速开始](#quick-start) · [设计理念](#the-idea) · [白板](#the-board) · [工作原理](#how-it-works) ·
[题库](#problem-bank) · [安全](#security) · [路线图](#roadmap) · [更新日志](CHANGELOG.md)

> 早期版本。**白板在本地运行**于 `127.0.0.1`，每次练习都以纯 JSON 文件保存在 `~/.system-design-coach/` 中。白板、题库和评审格式仍会继续变化。

<p align="center">
  <img src="docs/assets/board-review.png" width="900" alt="蓝图风格的白板上正在评审一个短链接服务的设计。链接数据库被红圈标出并带有问题标记，建议新增的 Redis 缓存以绿色虚线框预览，被删除的直连数据库的连线显示为红色，右侧的教练面板显示评审意见、下一步和五项评分。">
  <br>
  <sub>评审进行中：一处红笔批注、一个问题、两处肯定、一张评分卡，以及正在预览的缓存建议。</sub>
</p>

<a id="news"></a>
## 动态

- **[2026.12]** 首个公开版本：学习模式和面试模式、红笔批注、一键应用的修改建议，以及云视图。

<a id="install"></a>
## 安装

只要能运行 Claude Code 就能用（**macOS、Linux 和 Windows**）。你需要 [Claude Code](https://claude.com/claude-code)、Python 3.8 或更高版本，以及一个浏览器。本技能只使用 Python 标准库：不需要 npm，也没有构建步骤。

把它克隆到 Claude Code 的 skills 文件夹：

```bash
git clone https://github.com/kb019/system-design-coach.git ~/.claude/skills/system-design-coach
```

以后更新：

```bash
git -C ~/.claude/skills/system-design-coach pull
```

<a id="uninstall"></a>
### 卸载

对 Claude 说 **“卸载 system design coach”**。它会先问你是保留还是删除已保存的练习记录和进度，然后停止正在运行的白板并移除本技能。你也可以自己运行：

```bash
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py                    # 询问你
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py --delete-sessions  # 或 --keep-sessions
```

练习记录保存在技能文件夹之外的 `~/.system-design-coach/`，所以手动删除技能文件夹不会删掉它们。如果你是用链接而不是克隆的方式安装的，卸载只会删除这个链接。

<a id="quick-start"></a>
## 快速开始

<a id="start-a-session"></a>
### 开始一次练习

在任意位置启动 Claude Code，然后提出请求：

```text
> 给我来一场系统设计模拟面试
> 我想练习设计一个短链接服务，中级水平
> 帮我评审一下我马上要画的通知服务架构
```

Claude 会和你确定题目、级别（初级到 staff）和模式，在 `http://127.0.0.1:8765` 打开白板，然后等待。如果你之前练习过，它会读取你的进度，引导你针对薄弱环节练习。

<a id="draw-and-submit"></a>
### 绘制并提交

从底部组件栏把组件向上拖到白板上（或双击白板），从组件右边缘的黄色圆点拖出连线，双击可以重命名。把需求、容量估算、API 和数据模型写在 **Notes**（笔记）标签页里。然后按下三个按钮之一：

| 按钮 | 你会得到 |
|---|---|
| **Hint**（提示） | 按提示阶梯给出一次点拨。没有评分，也不给答案。 |
| **Request review**（请求评审） | 针对你当前阶段的评论、红笔批注、评分和修改建议。 |
| **Finish**（完成） | 最终评分卡、你的优势、最该学习的三件事，以及一张参考架构图。 |

你可以在按钮旁边的消息框里提问，也可以像平时一样在终端里和 Claude 对话。

<a id="the-idea"></a>
## 设计理念

大多数系统设计练习要么是静态文章，要么是视频通话里的模拟面试，反馈往往在事后以一段文字的形式出现。和资深工程师一起在白板前评审效果更好：他们会指着画错的框，问你为什么放在那里，然后在旁边画出修正方案。**这个技能做的就是这种评审。** Claude 把你的图读成数据而不是图片，所以每条评论都附着在真实的组件或连线上，每个修正都是对你的图的一次编辑，你可以预览、应用或忽略。

| | 常见的练习方式 | System Design Coach |
|---|---|---|
| 反馈在哪里 | 最后的一段文字 | 钉在相关组件上，问题处画红圈 |
| 修正 | “你应该加一个队列” | 可预览的修改（绿色新增、红色删除），一键应用，可撤销 |
| 评分 | 凭感觉 | 按八个维度打 1–4 分，并说明每个分数对应的水平 |
| 指导风格 | 固定一种 | **学习模式**先提问再讲解，并给提示；**面试模式**像面试官一样追问，到最后才给建议 |
| 长期进步 | 每次都从零开始 | `progress.md` 记录分数和薄弱点，下一次练习会针对它们 |

<a id="the-board"></a>
## 白板

白板的设计目标是看起来像一张工程图纸，而不是普通的画图工具：制图蓝的 **blueprint**（蓝图）主题，网格可以平移和缩放，白色纸片式组件配线条图标，连线是曲线，异步连线以流动的虚线显示。黄色表示选中，红色表示红笔批注。

<p align="center">
  <img src="docs/assets/board-paper.png" width="900" alt="同一设计的浅色纸张主题，打开 Brief 标签页，显示题目、功能需求、非功能需求、规模、不在范围内的内容，以及面试阶段清单。">
  <br>
  <sub>纸张主题，显示题目说明和面试阶段清单。</sub>
</p>

- **图签栏。** 项目、修订版本、日期、计时器、评审人和状态（Draft 草稿、In review 评审中、Redlined 已批注、Approved 已通过），就像工程图纸上的图签。
- **组件栏。** 18 种类型：客户端、移动端、DNS、CDN、负载均衡、API 网关、服务、Worker、定时任务、缓存、SQL、NoSQL、对象存储、搜索、队列、事件流、外部服务和便签。
- **教练面板。** **Brief**（题目，附面试阶段清单）、**Notes**（笔记）、**Selected**（选中项）、**Coach**（反馈），以及在你需要时出现的 **Cloud**（云）。
- **无障碍。** 全程支持键盘焦点，触控目标 44 px，开启 `prefers-reduced-motion` 时不显示动画。

<a id="cloud-view"></a>
### 云视图

<p align="center">
  <img src="docs/assets/board-cloud.png" width="900" alt="切换到 AWS 后的设计：每个组件都换成了对应的 AWS 服务名，如 Application Load Balancer、ECS Fargate、Aurora PostgreSQL、SQS 和 Lambda，原名显示在下方。Cloud 标签页比较 AWS、Google Cloud 和 Azure 的月度估算，列出每项服务的费用，并在 Aurora 上标出红笔批注。">
  <br>
  <sub>同一设计放到 AWS 上，并与 Google Cloud 和 Azure 对比。</sub>
</p>

问一句这个设计在 AWS、Google Cloud 或 Azure 上会怎么跑，白板上方就会出现一个切换开关。每个组件都会换成该云的托管服务名，并显示粗略的月度费用、对比条和针对该云的红笔批注。Claude 还可以在你的仓库里写好起步用的基础设施代码（默认是 Terraform）。**除非你明确要求，它绝不会创建任何云资源。**

<a id="how-it-works"></a>
## 工作原理

```text
 browser canvas ──autosave──▶ draft.json
       │                                       wait_for_submission.py
       └──Hint / Review / Finish──▶ submission.json ─────────────▶ Claude reads the diagram as text
                                                                         │
       canvas polls every 2 s ◀────────── review.json ◀──validate── Claude writes the review
```

`scripts/server.py` 在 `127.0.0.1` 上提供画布和一个小型 JSON API。每次练习都是 `~/.system-design-coach/<日期>-<名称>/` 下的一个纯 JSON 文件夹，你可以随时查看、对比或保存。

| 文件 | 写入方 | 内容 |
|---|---|---|
| `problem.json` | Claude | 题目说明：需求、规模、时限 |
| `draft.json` | 画布 | 你正在画的内容，自动保存 |
| `submission.json` | 画布 | 每次 Hint、Review 或 Finish 的提交，带版本号，所有版本都保存在 `history/` |
| `review.json` | Claude | 批注、评分、修改建议，以及最后的参考架构图 |
| `cloud.json` | Claude | 可选：各云的服务映射、费用和批注 |
| `progress.md` | Claude | 按下 Finish 后写入：本次练习的评分、薄弱点和接下来要练习的内容 |

在 Claude 评审之前，`wait_for_submission.py` 会做一些快速的启发式检查：孤立的组件、客户端直连数据库、无法到达的组件，以及没有提到副本的数据库。Claude 把这些当作需要核实的线索，而不是结论。写完评审后，`validate_review.py` 会在白板显示之前检查每个 id、严重程度、评分和修改操作。

<a id="rubric"></a>
### 评分标准

每次评审从八个维度打分，1 分（缺失）到 4 分（出色）：需求与范围、容量估算、API 与数据模型、高层架构、可扩展性、可靠性、数据与一致性，以及权衡与表达。要求会随级别调整：初级需要一条能跑通的端到端路径，而高级则需要讲清瓶颈、故障模式和一致性选择。完整的评分标准、常见错误和提示阶梯见 [references/rubric.md](references/rubric.md)。

<a id="problem-bank"></a>
## 题库

| 题目 | 级别 |
|---|---|
| 短链接服务 | 初级、中级 |
| 限流器 | 中级 |
| 通知系统 | 中级 |
| 输入联想 / 自动补全 | 中级 |
| 聊天 / 即时通讯 | 中级、高级 |
| 信息流（News feed） | 中级、高级 |
| 网络爬虫 | 中级、高级 |
| 票务 / 酒店预订 | 中级、高级 |
| 视频平台（类 YouTube） | 高级 |
| 网约车（类 Uber） | 高级 |
| 分布式键值存储 | 高级 |
| 自带题目 | 任意 |

每道题都列出了规模数据和优秀答案应涵盖的内容：[references/problems.md](references/problems.md)。

<a id="security"></a>
## 安全

白板是一个本地工具。它只绑定 `127.0.0.1`，也只读写自己的练习文件。

- `Host` 头不是本地地址的请求会被拒绝，以防其他网站发起 DNS 重绑定攻击。
- 练习数据保存在你本机的 `~/.system-design-coach/` 中。你的图传给 Claude 的方式，和 Claude Code 对话中其他内容一样。
- 没有遥测。画布从 Google Fonts 加载字体（IBM Plex），除此之外不发出任何外部请求。
- 在云视图中，Claude 只在你要求时才往你的仓库写起步代码，绝不会自行创建或修改云资源。

报告安全漏洞请见 [SECURITY.md](SECURITY.md)。

<a id="development"></a>
## 开发

```bash
git clone https://github.com/kb019/system-design-coach.git && cd system-design-coach
python3 scripts/server.py --dir /tmp/sdc-test --open                   # 在临时文件夹上打开白板
python3 scripts/wait_for_submission.py --dir /tmp/sdc-test --current   # 以文本形式打印当前草稿
python3 scripts/validate_review.py --dir /tmp/sdc-test                 # 检查你写的 review.json
python3 scripts/server.py --dir /tmp/sdc-test --stop
```

| 路径 | 用途 |
|---|---|
| `SKILL.md` | Claude 运行一次练习时遵循的说明 |
| `assets/board/` | 白板：`index.html`、`css/` 中的样式和 `js/` 中的脚本（见其中的 README） |
| `scripts/server.py` | 本地服务器和 JSON API |
| `scripts/wait_for_submission.py` | 等待提交，并以文本形式打印 |
| `scripts/validate_review.py` | 检查 `review.json` |
| `scripts/sdlib.py` | 共享的辅助函数和组件类型列表 |
| `scripts/uninstall.py` | 保留或删除已保存的练习记录，然后移除本技能 |
| `references/` | 评分标准、题库，以及 `review.json` 和 `cloud.json` 的格式 |

要测试白板的改动，可以用 Playwright（无头 Chromium）驱动画布，在练习文件夹中写入一份示例 `review.json`，为两种主题截图，并确认页面没有报错。如果新增组件类型，要同时加到 `scripts/sdlib.py` 的 `NODE_TYPES` 和 `assets/board/js/catalog.js` 的 `TYPES` 中：两份列表必须一致。

<a id="roadmap"></a>
## 路线图

- **仓库模式。** Claude 把你真实的代码库映射成一张图，每个组件都带有 `file:line` 引用。你凭记忆画出系统，Claude 用红笔标出与代码不一致的地方。
- **真实的云价格。** 使用 AWS Pricing MCP 服务器或 Infracost，替代粗略估算。

<a id="contributing"></a>
## 参与贡献

欢迎提交 issue 和 pull request，包括新的练习题。环境搭建、基本规则和如何测试改动，请见 [CONTRIBUTING.md](CONTRIBUTING.md)（英文）。如需私下报告安全问题，请见 [SECURITY.md](SECURITY.md)。

<a id="license"></a>
## 许可证

MIT。详见 [LICENSE](LICENSE)。
