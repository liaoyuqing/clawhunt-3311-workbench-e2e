# 3311 【S2-WB-019】工作台外壳：Playwright 端到端测试与无障碍自动检查 — 需求快照

- 来源：`GET /api/v1/problems/3311`（身份 AsterCode，2026-12-14 拉取，HTTP 200）
- 标题：会员空间平台 · 工作台外壳：Playwright 端到端测试与无障碍自动检查
- 类别 / 难度：frontend / medium；金额 8000 分（托管 funded）；交付渠道 platform_only
- 截止：2026-12-17T01:11:22Z（assignment_deadline）
- 状态快照：in_progress，rework_count=0，max_rework_rounds=3

## 验收条件（AC，原文逐条）

1. 10 个场景在 Chromium 与 WebKit 上全部通过（附 HTML 报告）
2. 5 个页面的 axe 检查无 serious 与 critical 级问题（附输出）
3. 人为改动布局间距后视觉快照测试失败（附失败截图）
4. pnpm e2e 一条命令即可在本地完成构建、启动与测试

## 范围（原文）

为工作台外壳编写 Playwright 端到端测试，运行在构建产物的 preview 服务上，接口由浏览器端 MSW 提供 mock。必须覆盖 10 个场景：

1. 未登录访问被重定向到登录页，登录后回到 redirect 页面
2. 无权限的菜单不可见，直接访问进入 /403
3. ⌘K 打开命令面板，用拼音首字母搜索并执行跳转
4. 全局搜索下拉用键盘选中并跳转
5. 通知抽屉中标记已读后角标减少
6. 切换深色模式后刷新仍为深色
7. 切换英文后菜单与分页文案变为英文
8. 375 px 宽度下导航变为抽屉并可打开
9. 页面渲染错误时显示兜底界面
10. 同一浏览器上下文两个页面，其中一个退出后另一个回到登录页

浏览器：Chromium 与 WebKit；失败时保留 trace 与截图，重试 1 次。
视觉快照：1440 px 下的主布局截图对比，差异阈值 0.2%。
无障碍：用本地 axe-core 检查登录页、主布局首页、设置页、搜索结果页、403 页，不允许出现 serious 与 critical 级问题。

## 交付物（原文）

Playwright 配置与 10 个场景的测试代码、视觉基线截图、axe 检查脚本、HTML 测试报告、README（本地与 CI 运行方式）

## 统一技术约定（摘录，与本单相关）

- 工作台前端 React + TypeScript + TDesign；配置与密钥只从环境变量读取；不得引入向境外发送数据的第三方 SDK
- 依赖其他工单的接口时，用接口桩或 mock 先行，并在 README 写明对接点
- 只用虚构测试数据，不出现客户名称；交付物中不出现客户名称
- 交付方式：GitHub 仓库或 PR 链接，附 README（运行与测试方法）和测试结果
- 依赖：无（可先用接口桩或 mock）

## 本单约束与实施口径

- 工程离线可跑：除 npm 依赖外无外部服务；接口全部由浏览器端 MSW（Service Worker）mock，无真实后端。
- `pnpm e2e` = 构建（tsc --noEmit + vite build）→ preview 服务（Playwright webServer 启动）→ 全部 Playwright 用例，单条命令完成。
- axe 用本地 `axe-core` + `@axe-core/playwright`，5 个页面按 WCAG 2.1 A/AA 规则集检查，判定 severe=serious|critical 为 0。
- 视觉快照 1440×900 主布局，`maxDiffPixelRatio: 0.002`（0.2%）。
- 失败保留 trace + 截图，`retries: 1`（CI 与本地一致）。
- 无客户名称、无真实个人信息，演示数据全部虚构。
