<div align="center">

<img src="docs/media/mimir-cover.png" alt="Mimir——开源 AI 科研工作台" width="720">

<h1>Mimir</h1>

<p><strong><a href="https://github.com/deepseek-ai/deepseek-harness">DeepSeek Harness</a> 里的科研生命周期副驾：</strong><br>
文献 · 实验与远程 GPU · 图表 · LaTeX 写作 → 编译 → 预览 · 组会 PPT——一个工作台，由你的 agent 驱动。</p>

<p>
<a href="https://github.com/1692775560/dsh-Mimir-Academic-research/actions/workflows/ci.yml"><img src="https://github.com/1692775560/dsh-Mimir-Academic-research/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
<a href="https://www.npmjs.com/package/dsh-mimir"><img src="https://img.shields.io/npm/v/dsh-mimir?label=dsh-mimir" alt="npm: dsh-mimir"></a>
<a href="https://mimir.smartlarkai.com"><img src="https://img.shields.io/badge/website-mimir.smartlarkai.com-47608c" alt="官网"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
</p>

<p><a href="README.md">English</a> · <strong>中文</strong> · <a href="https://mimir.smartlarkai.com">官网</a></p>

</div>

## 这是什么

Mimir 是单个 npm 包（`dsh-mimir`），装进 dsh 即可获得：

- **九视图 Web 工作台**（侧栏开关呼出浮层，深色/浅色、中/EN）：
  **总览** 管线进度与统计 · **论文** Overleaf 式 LaTeX 工作室（编辑 → 编译 → PDF 预览，每条报错可一键让 AI 修） · **文献** arXiv + Web 搜索、AI 相关度评分、全屏 PDF 阅读 · **实验** 指标对比图、一键生成论文图 · **图表** 上传/归纳命名/插入论文 · **组会** 一键生成组会 PPT（论文原图 + 可选 AI 配图） · **服务器** GPU 集群探测 + 远程任务 · **记录** 人本化科研日志——想法演化自动收进 worktree、六视角摘要胶囊、一键进展报告 · **会议** CCF 会议截稿倒计时（ccfddl 目录，按项目关注列表）+ CCF-A 期刊目录——全部视图经 SSE 实时推送，agent/同伴写入即刻上屏，无需手动刷新
- **Agent 工具与斜杠命令**：`/research-idea` `/research-plan` `/research-review` `/paper-write` `/paper-compile`，以及 `arxiv_search`、`web_search`、`wiki_note`、`figure_save`、`latex_compile`、`meeting_deck`、`venue_search`，与远程计算四件套 `server_list` / `server_check` / `server_submit_job` / `server_list_jobs`（与服务器页共享同一批已登记服务器与任务）
- **十一个内置科研技能**（文献综述、novelty 检查、实验规划、引用审计、中英双语去 AI 味润色、rebuttal……），直接教 agent 走流程，零配置

| 总览 | 论文 | 文献 | 实验 |
| --- | --- | --- | --- |
| ![总览](docs/screenshots/tab-overview.png) | ![论文](docs/screenshots/tab-paper.png) | ![文献](docs/screenshots/tab-papers.png) | ![实验](docs/screenshots/tab-experiments.png) |

| 图表 | 组会 | 服务器 | 记录 |
| --- | --- | --- | --- |
| ![图表](docs/screenshots/tab-figures.png) | ![组会](docs/screenshots/tab-meetings.png) | ![服务器](docs/screenshots/tab-servers.png) | ![记录](docs/screenshots/tab-ledger.png) |

▶ [完整 MP4 演示](https://raw.githubusercontent.com/1692775560/dsh-Mimir-Academic-research/main/docs/media/mimir-demo.mp4)（22 MB）

## 快速上手

前置：Node.js ≥ 22、dsh CLI（`npm install -g @deepseek-ai/dsh`）、agent 会话用的 `DEEPSEEK_API_KEY`。

```sh
dsh plugin --profile web add dsh-mimir@latest   # 安装即自动激活
dsh web                                          # 然后打开 http://127.0.0.1:3080
```

装到了旧版本（比如 0.11.x/0.12.x）？dsh 的插件商店走 pnpm，默认会延迟加载刚发布的新版本。改用精确版本号：`dsh plugin --profile web remove dsh-mimir && dsh plugin --profile web add dsh-mimir@0.24.2`

**0.24.2 需要 dsh ≥ 0.2.0-rc.1**。上一版在 dsh 0.2.0-rc.1 和 0.2.2-rc.5 上通过验证，本版在 0.2.2-rc.5 上验证了任务表单。0.21.0 和 0.21.1 使用已退役的 Typert `schema:` codec，在 dsh 0.2.x 上不可用。dsh 0.1.x 可固定使用 `dsh-mimir@0.21.0`。**0.18.x–0.21.1 需要 dsh ≥ 0.1.2-alpha.4**。更旧的 dsh 请固定使用 0.16.0。

点击侧栏底部的 **Mimir**。wiki 存在 `~/.dsh/storages/research_wiki.json`，工件落盘 `./.research`。

可选能力：

- **论文编译**——装一个 LaTeX 引擎（`brew install tectonic` 最省事），或把 `latex.engine` 指到二进制路径
- **Web 搜索**——digdig CLI（`dg`）已随包安装，一条命令给它一个本地 SearXNG（免 Docker，venv 运行）：
  ```sh
  bash scripts/setup-web-search.sh
  ```
- **Zotero**——在插件配置里填 `zotero.apiKey` / `zotero.userId`（key 在 zotero.org/settings/keys 免费生成）

## 相关项目

- **[Mimir-Desktop](https://github.com/hxhy00/Mimir-Desktop)**——社区桌面版，由 [@hxhy00](https://github.com/hxhy00) 贡献：同一个工作台重写为独立 Electron 应用，免装 dsh、免自起后端，开箱即用，MIT。

## 配置

全部为可选项，写在 profile 的 `cordis.patch.yml` 里（完整带注释示例：[examples/mimir-agent/cordis.yml](examples/mimir-agent/cordis.yml)）。

| 键 | 默认值 | 含义 |
| --- | --- | --- |
| `workspaceDir` | `.research` | 研究工作区根目录（工件、备份） |
| `latex.engine` | `auto` | 依次探测 `latexmk` / `tectonic`，或填二进制绝对路径 |
| `search.command` | `auto` | Web 搜索：`auto` 用 PATH 上的 `dg` 或随包副本 |
| `search.maxResults` | `10` | 单次 Web 搜索的默认结果上限（1–50，独立旋钮，不再借用 `arxiv.maxResults`） |
| `reviewer.maxRounds` | `3` | 每个项目的评审轮次预算 |
| `backup.enabled` / `intervalMinutes` / `keep` | `true` / `60` / `24` | 定时 wiki 快照 |
| `skills.enabled` | `true` | 注册十一个内置科研技能（含 `research-paper-deai` 去 AI 味） |

## 故障排查

- **找不到插件**——dsh 从 profile 目录解析插件名；用 `dsh plugin --profile web add dsh-mimir@latest` 安装，别在当前目录直接跑。
- **启动时报 `Cannot find package '@deepseek-ai/dsh-…'`**——profile 里只有插件、没有宿主本该提供的那批 dsh 包。Mimir 在模块作用域就 import 了 `@deepseek-ai/dsh-storage-domain`、`dsh-tools`、`dsh-atomic-write`、`dsh-llm`、`dsh-typert-protocol`：`@Remote` 装饰器和 wiki domain spec 都在模块加载时求值，既不能懒加载也不能自带副本（它们要把宿主的 `Service` 与工具注册表实例交给插件）。凡是会 provision peer 的安装方式——`dsh plugin … add`，或保持 peer 安装开启的 `npm`/`pnpm`——都能解析到；不 provision peer 的安装方式会留下一个 import 不进来的插件。遇到这个报错请用 `dsh plugin --profile <profile> add dsh-mimir@latest` 重装，不要手工把包拷进 profile。
- **LaTeX 引擎未找到**——`brew install tectonic`，或把 `latex.engine` 指到绝对路径；tectonic 首次编译要联网下载宏包，超时就把 `latex.timeoutMs` 调大。
- **arXiv 失败**——走代理时在启动 dsh 前 export `HTTPS_PROXY`。
- **Web 搜索不可用**——运行 `bash scripts/setup-web-search.sh`（本地 SearXNG），或 `dg init` 对接自己的实例，然后重启 dsh。

## 更新日志

- **0.24.2** — 论文快照恢复保留新草稿，并在部分文件写入失败时回滚。同名 LaTeX 项目并发导入会分配不同目录。Wiki 导入回滚保留 SSH 凭据，对外导出和备份过滤作业提交事件的命令字段。Web 和 Agent 作业在配置的远程目录执行，并从同一目录抓取指标。Windows CI 新增 LaTeX、SSH 和文件边界回归覆盖。（[#339](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/339)、[#340](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/340)）
- **0.24.1** — 工作台与独立审稿适配 dsh `0.2.2-rc.5`，并在 `0.2.0-rc.1` 和 `0.2.2-rc.5` 两版通过浏览器验证（[#328](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/328)）· Windows PATH 探测保留盘符，digdig 安装提示可识别实际使用的包管理器（[#329](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/329)）。两项修复均由 [@hkwuks](https://github.com/hkwuks) 完成。
- **0.24.0**——这一版把 0.23.0 之后合入的全部内容一起发出，外加本轮的增补。功能：**Zotero 一键回推**——把项目的文献推回一个 Zotero collection，补上了前两版只有导入没有回推的缺口 ([#151](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/151)) · **指标自动抓取**——声明了 `workdir` 的 job 成功后，从 `<workdir>/metrics.jsonl` 生成实验草稿，方向是猜测值且用户可改 ([#152](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/152)) · **related work 从文献库起草**，而不是走 prompt 路径，引用因此来自项目真正持有的论文 ([#153](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/153)) · **LaTeX 补全**——命令、环境，以及从项目参考文献里取的 `\cite` key ([#154](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/154)) · **备份健康**——面板显示备份循环的连续失败次数、最后一次错误与最后成功时间，不再只有一个文件数 ([#227](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/227))。**文献库 BibTeX 导出**——`exportLibraryBib` 把整库或选中的子集序列化成 `.bib` 文本（最新在前），论文工具栏加了按钮、作用范围就是屏幕上筛出来的那些；未知 id 返回 `paper-not-found` 而不是静默变短的文档 ([#322](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/322))，[@hkwuks](https://github.com/hkwuks) 贡献。修复：搜索时旧的 arXiv 行保持可见，列表不再在查询途中闪空 ([#208](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/208)) · 面板每条路由共用同一个错误边界，handler 抛错返回结构化失败而不是未处理的 rejection ([#209](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/209)) · 证据图谱拒绝成环的边，并把这个拒绝讲明白 ([#216](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/216)) · 实验回写规则写明确，`activeJobId` 进入 schema，重启后不再丢失运行中 job 的关联 ([#224](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/224)) · 同毫秒的 ledger 事件按序号而非字符串排序，80 条同毫秒事件按真实发生顺序回放 ([#229](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/229)) · Web 搜索有了自己的 `maxResults`，不再借用 `arxiv.maxResults` ([#232](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/232)) · LaTeX 引擎探测失败会被分类（ENOENT / EACCES / 被杀 / 无法描述），不再一律报成通用编译错误 ([#235](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/235)) · 校验 ssh 真正会解析的地址，host 字段里的控制字符在入口就被拒 ([#236](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/236)) · 图表技能的克隆记录来源，并在使用前校验 ([#237](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/237)) · 2026-09 排查的四个 UX 项，含按日历日、经 IANA 时区解析的倒计时（PST 与 PDT 因此不同）([#142](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/142)) · `setup-web-search.sh` 改为合并 digdig 配置而不是重写，重跑不再吃掉 `ollamaApiKey` ([#143](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/143))。内部：ui-mimir 测试树进受门禁的 `typecheck` ([#143](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/143)) · 面板的懒加载切片统一走一个触发矩阵 ([#222](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/222)) · `ResearchRemote` 从生成的 Host face 派生，不再手工维护镜像 ([#226](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/226)) · 所有服务默认值来自一处，服务在一处组装配置 ([#218](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/218))、([#231](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/231)) · HTTP handler 挪到测试够得着的地方 ([#238](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/238)) · lint 门禁跑 type-aware promise 规则，且它自己的 CI 接线真的会触发 ([#239](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/239)) · E2E 从被测提交启动实例，不再要求预先提供 `DSH_E2E_URL` ([#240](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/240)) · 快速演进的导出面挪到 `dsh-mimir/experimental` ([#244](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/244)) · 低频视图收进一个「More」层级，由具名的能力分层控制 ([#242](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/242))、([#243](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/243))。署名：七个功能与其中十四个修复由 [@hxhy00](https://github.com/hxhy00) 完成，四个后续提交由 [@1692775560](https://github.com/1692775560) 完成，BibTeX 导出由 [@hkwuks](https://github.com/hkwuks) 完成。
- **0.23.0**——panel 与宿主之间的协议版本握手：版本漂移现在显示为升级横幅，不再静默错版（[#250](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/250)）· wiki 快照摘要显示真实表集、排除项与逐表影响范围（[#253](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/253)）· 非 `main.tex` 入口的导入项目跨编辑、编译、快照回滚持久化入口文件（[#249](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/249)）· 嵌套图扫描 + 深层 .tex 引用重写（[#255](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/255)）· evidence graph 视觉优化：稳定节点色相、聚焦模式、键盘导航（社区 PR [#287](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/287)）· 内部：panel 双层 Result 信封拆包收敛为单一 helper（[#251](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/251)）；Remote 契约清理死字段，完整 inventory 见 `docs/remote-contract.md`（[#245](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/245)）
- **0.22.0**——已存服务器支持 SSH 密码登录：密码只存本地、从不上线（列表视图只带 `hasPassword` 标记），留空保持已存密码、空字符串清除（[#263](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/263)）· 四路 review 安全加固批次：写边界在 Origin==Host 之上再要求 Host 命中 loopback 白名单（DNS rebinding 下二者天然相等），受信读校验 socket 对端确为 loopback，工作区文件访问全部改按 realpath 约束（约 20 处调用点），导入来源根目录是 symlink 时落实为真实目录（[#213](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/213)）· `paper_fetch` 改走共享的文献 merge 并加逐文献 mutation 锁，重抓不再丢笔记和项目链接（R29 / [#230](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/230)）；其余文献写路径（wiki add/set、Zotero 导入）同样入锁 · job 驱动 rejection 兜底把 job 置 failed，不再拖垮宿主 · `set_project` 接受 skill 指示的生命周期 stage · 图表视图「AI 归纳命名」标记改为随轮询超时，agent 不应答时不再永远卡在「归纳中…」· 模块解析启动失败已写进 troubleshooting 文档，由 [@hkwuks](https://github.com/hkwuks) 完成
- **0.21.2**——修复 dsh 0.2.x 上的空白工作台回归：Typert manifest 仍在输出已退役的 `schema:` codec 形状，而 dsh 整批原子校验，一个陈旧的 codec 就会让 `research` Remote 的全部 strict 端点撤销注册——此前加过的工作区全部消失、新工作区加不进去（[#276](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/276)、[#268](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/268)）；生成器现在为全部 165 个 strict codec 输出 `create()` 工厂，并新增逐 face 的契约单测，回归会挂测试而不是发出去 · **破坏性变更**：Web 搜索集成从 `sxng` CLI 迁移到 `digdig` CLI（`dg`）（[#277](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/277)）——`search.command` 改为解析 `dg`（`auto` 用随包副本），面板配置块与 `getSxngConfig`/`setSxngConfig` Remote 方法改名为对应的 `digdig` 版本，`/skill-sync` 复制 digdig 技能；升级后请重跑 `bash scripts/setup-web-search.sh` 或 `dg init` · Typert codec 修复、digdig 迁移与本次发布由 [@hkwuks](https://github.com/hkwuks) 完成
- **0.21.1**——适配 dsh 0.2.x：上游 runtime-invariants 包已删除（两个 invariant 伴随插件与 `dsh-invariants` peer 一并移除），reviewer 子代理迁移到 `subagents.startActivation`，会话改为 mainView 引用保持语义、切换走 `uiWorkspace.openSession` · 修复 0.21.0 在 dsh ≥ 0.2 无法安装的问题（其 peer 依赖了已被删除的 `dsh-invariants`）
- **0.21.0**——面板内项目管理：新建 / 重命名 / 删除（级联清理实验、图表、会议追踪、想法、文献链接与组会 deck；仅 imported 项目一并删除源码目录），外加「… with AI」目标的 dsh 会话切换（[#160](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/160)）；删除按磁盘优先的编排器在项目 / 文献 mutation 锁下执行，取消选择项目会冲刷草稿并清空所有项目切片 · venue_search 时间线 schema 修复 + arXiv 搜索回退 + 可配置 `arxiv.timeoutMs`（[#264](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/264)）· 组会 PPT 选文优化：预选 top5 候选、搜索、逐篇评分理由
- **0.20.0**——quality 第四批：编译状态跨重启保留（从磁盘上的 PDF 回填为「上次会话已编译」）（[#221](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/221)）· 定时任务失败按有界指数退避，概览页新增逐任务健康行（[#223](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/223)）· 远程 job 生命周期契约统一——超时长杀落 `unknown`（结果失去观测）、超捕获上限落显式 `failed`（[#225](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/225)）· 实验指标支持 min/max 方向与零基线对比图（负值条向左延伸、最优 run 高亮）（[#220](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/220)）· 长任务取消契约统一——编译与组会 deck 在面板取消和宿主 dispose 下都会中止，`lastJob` schema 接受 `cancelled`（[#247](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/247)）· 社区合入：增量证据图谱（含撤回与审计时间线）+ ledger 修复，[@EriXPsy](https://github.com/EriXPsy) 贡献（[#262](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/262)、[#155](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/155)）· PaperViz 暖纸配色与构建内联修复由 [@ZEVIN17](https://github.com/ZEVIN17) 完成（[#258](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/258)）· 待定 wiki 导入恢复，[@hkwuks](https://github.com/hkwuks) 贡献（[#259](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/259)）· 宿主失败码本地化，[@AshlynYang-dev](https://github.com/AshlynYang-dev) 贡献（[#260](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/260)）· 官网与 README 互链社区桌面版 [Mimir-Desktop](https://github.com/hxhy00/Mimir-Desktop)（[@hxhy00](https://github.com/hxhy00)）
- **0.19.0**——issue 批次修复：图片提取端到端响应取消（[#233](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/233)）· LaTeX `main.log` 读取封顶尾部 1 MiB（[#234](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/234)）· venues 缓存逐记录守卫 + localStorage 容错 codec（[#241](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/241)）· reviewer 每轮带超时（新 `reviewer.timeoutMs`，默认 10 分钟）、fresh retry 一次、失败返回结构化结果且不再烧轮次预算（[#246](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/246)）· 阅读笔记面板不再丢段/丢历史笔记（[#248](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/248)）· 评审轮合入：[#138](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/138) PDF/图片路由加固由 [@mikemikimike](https://github.com/mikemikimike) 完成；[#139](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/139) zotero 429 默认等待、[#140](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/140) 会议 deck 路径校验、[#143](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/143) moment 窗口倒置守卫、[#142](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/142) 面板倒计时按日历日（PT 经 IANA 时区）由 [@dchaudhari7177](https://github.com/dchaudhari7177) 完成 · 宿主 dispose 时中断活动 SSH 任务、论文源码读写锁一致性、图片插入/重命名纳入 body 锁（[#156](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/156)–[#159](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/159)）由 [@hkwuks](https://github.com/hkwuks) 完成 · CI style gate（`check-style.mjs`）+ PR 模板 + CONTRIBUTING 硬门禁
- **0.18.1**——订阅文件陈旧锁自愈（写进程崩溃不再卡死后续每次检查）+ 会议缓存并发刷新按工作区合并去重，[@mikemikimike](https://github.com/mikemikimike) 贡献（[#144](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/144)，修复 [#141](https://github.com/1692775560/dsh-Mimir-Academic-research/issues/141)）· sxng 集成，[@hkwuks](https://github.com/hkwuks) 贡献（[#137](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/137)）：可选依赖 `sxng-cli` 跟踪 latest、缺 CLI 的报错按你实际用的包管理器给安装命令、新 `/skill-sync` 命令把上游 sxng 技能同步进 dsh 技能目录 · devDependencies 跟踪 dsh 0.1.2-rc.1（已对 0.1.3-alpha.1 验证；peer 下限不变）· 陈旧订阅锁自愈与 venue 刷新合流由 [@mikemikimike](https://github.com/mikemikimike) 完成（[#144](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/144)）
- **0.18.0**——功能：**会议**（第九视图）：CCF 会议截稿倒计时（ccfddl 目录）、按项目关注列表、CCF-A 期刊目录、`venue_search` agent 工具 · **SSE 实时推送**：wiki 写入经 `/research/events` 推到打开的面板，所有已打开视图跟随 agent/同伴编辑免刷新 · 侧栏可折叠、大纲栏收窄、按钮紧凑化 · 已核实的架构文档：[docs/architecture.zh.md](docs/architecture.zh.md)（[EN](docs/architecture.md)）。修复：两轮排查共 23 项——路径穿越 / SSH 注入等安全项、文献库脏 id 加载期隔离清洗、SSE 心跳写保护 + 断线重连补偿、切项目时的自动保存/保存通道竞态、订阅检查纳入文件锁、live-refresh 饿死与迟到旧读守卫；controller 生命周期隔离由 [@hkwuks](https://github.com/hkwuks) 贡献（[#129](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/129)）；瞬间时间线与 eureka 视图由 [@EriXPsy](https://github.com/EriXPsy) 完成，web_search 取消修复由 [@hxhy](https://github.com/huixiaheyu) 完成（[#124](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/124)）

- **0.17.1**——UI 紧凑化：全部按钮统一降一档（28px / 12px，所有视图共用同一套基础样式）；论文页三栏加最小宽度（源码栏 ≥ 360px），宽度不够时横向滚动，不再压扁源码栏
- **0.17.0**——适配 **dsh 0.1.2-alpha.4**（上游删除 `dsh-client-runtime`，注入改走 `dsh-api-session-controller` + `dsh-client-ui-renderer`；对齐破坏性 API——修复新版 dsh 下 client 类型污染与面板加载失败）。**需要 dsh ≥ 0.1.2-alpha.4；旧版 dsh 请留在 0.16.0。** 同时带来瞬间时间线与 eureka 视图，[@EriXPsy](https://github.com/EriXPsy) 贡献（[#127](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/127)）：五源瞬间候选（爆发 / 休眠后回归 / 跨线汇聚 / 长期搁置 / 里程碑）、canonical-候选-已谢绝时间线、只读 remote
- **0.16.0**——人本化记录视图，[@EriXPsy](https://github.com/EriXPsy) 贡献（[#125](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/125)）：CBE 认知图谱、brief 视图、想法演化 worktree（自动收录）、六视角摘要胶囊；`research-paper-deai` 中英双语去 AI 味技能，[@hkwuks](https://github.com/hkwuks) 贡献（[#126](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/126)，融合 MIT 协议的 aigc-humanizer-zh 与 blader/humanizer，LaTeX 安全且改写后强制编译复核）
- **0.15.1**——取消 `web_search` 时终止 sxng 子进程（不再泄漏僵尸进程），[@hxhy](https://github.com/huixiaheyu) 贡献（[#124](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/124)）
- **0.15.0**——SearXNG Web 搜索增强，[@hkwuks](https://github.com/hkwuks) 贡献（[#122](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/122)）：sxng-cli 配置面板（SxngConfig）、Agent 搜索经 sxng skill 引导；本地 LaTeX 项目导入，[@1692775560](https://github.com/1692775560) 贡献；自然语言项目参数 + PDF 全屏弹窗，[@Nick](https://github.com/Nick) 贡献（[#120](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/120)）
- **0.14.0**——SearXNG Web 搜索，[@hkwuks](https://github.com/hkwuks) 贡献（[#114](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/114)）：`web_search` 工具 + Library Web 搜索源；sxng-cli 随包 + 一键 SearXNG 脚本 · 成长记录与记录视图由 [@EriXPsy](https://github.com/EriXPsy) 完成（[#115](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/115)）
- **0.13.0**——组会 PPT 支持论文原图逐图页、`meeting_deck` agent 工具、集成 academic-Group-meeting-skills 流水线
- **0.12.0**——组会视图（一键组会 PPT）、`research-meeting-deck` 技能
- **0.11.0**——单包安装：工作台直接随 `dsh-mimir` 发布 · 服务按领域拆分成模块由 [@EriXPsy](https://github.com/EriXPsy) 完成（[#68](https://github.com/1692775560/dsh-Mimir-Academic-research/pull/68)）
- **0.10.0**——会议模板（CVPR/NeurIPS/ACL/IEEE/ACM……）、自定义模板上传、按会议排版
- **0.9.0**——文献按项目隔离、AI 相关度评分、图重命名/caption + `figure_organize`、全屏 PDF 阅读
- **0.8.x**——内置科研技能；订阅与项目列表可折叠
- **0.7.0**——Zotero 集成；Linear 风格视觉改版
- **更早**——arXiv 订阅、论文快照（diff/回退）、指标一键生成论文图、related work 草稿、远程任务回写

## 参与贡献

从 `main` 拉分支（`feature/<name>` / `fix/<name>`），保持 `pnpm run build && pnpm test && pnpm run typecheck` 全绿，提 PR——见 [CONTRIBUTING.zh.md](CONTRIBUTING.zh.md)。合并 PR 请用 **merge commit**（不要 squash），这样贡献者署名才能进入 contributors 图表。想看全貌，先读已核实的架构文档：[docs/architecture.zh.md](docs/architecture.zh.md)（[EN](docs/architecture.md)）。

现有贡献者：[@EriXPsy](https://github.com/EriXPsy)（记录视图、人本化日志）· [@hkwuks](https://github.com/hkwuks)（SearXNG Web 搜索、[sxng CLI](https://github.com/hkwuks/sxng-cli)、去 AI 味技能、快照导入中断恢复、文献库 BibTeX 导出）· [@hxhy](https://github.com/huixiaheyu)（web_search 取消修复）· [@hxhy00](https://github.com/hxhy00)（[Mimir-Desktop](https://github.com/hxhy00/Mimir-Desktop)，独立桌面版；`dev` 上 0.23.0 之后的 issue 批量修复——SSH 密码认证、写边界加固、LaTeX 补全、Zotero 推送、related work 起草、More 层级导航）

## 交流群

有问题、想法或想围观开发进度，欢迎扫码进微信群。群二维码 7 天过期一次（当前二维码 11 月 11 日前有效），如果过期了，加 Nick 拉你进群：

<p>
  <img src="docs/wechat-group.jpg" alt="Mimir 交流群" width="180">
  &nbsp;&nbsp;
  <img src="docs/wechat-contact.jpg" alt="Nick（维护者）微信" width="180">
</p>
<p><sub>左：交流群 · 右：Nick（维护者）——群码过期时的兜底入口</sub></p>

## 赞赏

如果 Mimir 帮到了你，可以请开发者喝杯咖啡——每一分都会变成这个项目的维护时间：

<img src="docs/sponsor-wechat.jpg" alt="微信支付赞赏" width="180">

## 致谢

- 工作流灵感：[ARIS / Auto-claude-code-research-in-sleep](https://github.com/wanshuiyin/Auto-claude-code-research-in-sleep)
- 构建于 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 插件平台

## License

[MIT](LICENSE)
