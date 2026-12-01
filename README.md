# 涅缇诺 Nitinol · 医疗智能助理 v2

取名自记忆金属「镍钛诺 Ni-Ti-Nol」——无论被弯折多少次，总能恢复原状。
目标是帮助初到异地生病的人、不知道怎么看病挂号的老年人、以及儿童，获得必要的健康保障。

> v2 相比旧版（纯前端规则演示）是一次彻底重构：**完整的全栈架构 + 真实大模型 Agent**，
> 涅缇诺现在会真正调用 17 个站内工具查数据、整理分诊摘要，写操作全部经过用户确认的「提案」。

## 架构

```
pnpm monorepo
├── packages/shared     # 前后端共享：类型 / Zod 校验 / 常量 / 日期工具 / Agent 事件协议
├── apps/server         # Hono + SQLite（drizzle）+ 智谱 GLM Agent
│   └── src/
│       ├── agent/      # llm.ts 流式客户端 · tools.ts 工具层 · guardrails.ts 本地护栏
│       │               # prompt.ts 系统提示 · planner-rules.ts 规则降级引擎
│       ├── db/         # schema / 迁移 / seed（6 医院 46 医生，虚构演示数据）
│       ├── routes/     # auth / catalog / me / chat(SSE) / proposals / uploads
│       ├── services/   # booking（真实余量 + 排队号）/ catalog
│       └── middleware/ # 会话认证（scrypt + httpOnly Cookie）/ 限流
└── apps/web            # Vue 3 + Vite + Tailwind v4 设计系统「临床通透」
    └── src/
        ├── ui/         # tokens.css（品牌色阶/圆角/阴影/三态主题）
        ├── components/ # layout / chat / cards（医院·医生·摘要·急救·晴雨表…）
        └── views/      # 首页 / 预约向导 / 问诊助手 / 个人中心 / 登录 / 关于 / 404
```

## 快速开始

```bash
pnpm install                        # 安装依赖（Node ≥ 22，pnpm ≥ 9）
cp .env.example apps/server/.env    # 填入 LLM_API_KEY（智谱开放平台）
pnpm db:migrate && pnpm db:seed     # 建库 + 演示数据（启动时也会自动迁移）
pnpm dev                            # 同时启动 API(8787) 与 Web(5173)
```

打开 http://localhost:5173 ，用演示账号体验：**13800138000 / demo1234**。

```bash
pnpm test          # 17 个单测（预约余量/排队号/护栏/晴雨表/密码哈希/规则引擎）
pnpm typecheck     # 服务端 + 前端全量类型检查
pnpm build         # 生产构建
pnpm agent:smoke   # Agent 冒烟测试（需先启动 API，走真实 LLM）
pnpm check:secrets # 全仓 API Key 泄漏扫描
```

## Agent 能力（`apps/server/src/agent/`）

| 能力 | 说明 |
| --- | --- |
| 工具调用 | 17 个工具：查医院/排班/公告/节假日、医生 fuzzy 搜索、我的挂号/病历/健康/家庭成员、急救指引、就诊摘要、心情晴雨表、4 类写操作提案 |
| 流式输出 | SSE 事件协议（`meta/status/text_delta/card/done/error`），思考模型可配 |
| 视觉识别 | 消息带图自动路由 `glm-4.6v-flash`（蛇/伤口/报告照片） |
| 本地护栏 | 急症词（蛇咬/胸痛/抽搐…）与自伤风险**先于 LLM** 推送急救卡（120 / 12356），LLM 故障不影响兜底 |
| 提案确认 | 预约/取消/存档/健康记录只生成提案卡，用户点确认后服务端二次校验（归属+余量+Zod）才落库 |
| 自动降级 | LLM 限流（1305/429）自动退避换模型重试 3 次，仍失败则无缝切换本地规则引擎并提示 |
| 防注入 | 工具返回与用户输入一律视为数据；系统提示明确「不诊断、不开剂量、红旗症状必 120」 |

## 安全设计

- **API Key** 只存 `apps/server/.env`（已被 `.gitignore` 排除），`pnpm check:secrets` 可随时扫描全仓泄漏；前端 bundle 不含任何密钥
- 密码 scrypt（N=2^15）加盐哈希 + `timingSafeEqual`；会话 token 落库仅存 SHA-256，httpOnly + SameSite=Lax（生产加 Secure）Cookie，滑动续期
- 登录失败统一文案 + 假哈希对齐耗时（防时序探测/枚举）
- 所有个人数据查询强制携带 session 的 userId；提案绑定用户并 15 分钟过期
- 全接口 Zod 校验，JSON ≤ 1MB；上传 MIME/扩展名白名单 + 随机文件名
- 限流：登录 10/min、聊天 20/min、上传 20/min；`secureHeaders`（CSP / X-Frame-Options: DENY / nosniff / no-referrer）
- Markdown 渲染关闭 HTML 并经 DOMPurify 净化

## 体验细节

- **三态主题**：浅色 / 深色 / 跟随系统 + **适老化大字模式**（根字号 20px、52px 控件、隐藏装饰），偏好本地保存并登录后同步服务端
- **移动端**：底部 Tab 导航、抽屉菜单、safe-area 适配；路由切换动画不依赖 JS 过渡钩子（后台标签也不会卡死）
- **真实挂号模型**：可约 = 医生排班 ∧ 14 天窗口 ∧ 非停诊 ∧ 节假日规则 ∧ 余量>0；排队号 = 已确认预约数 + 1；预计叫号 = 时段开始 + (排队号−1) × 8 分钟
- 聊天旧消息快捷按钮自动失效防误触；工具轨迹可视化（「查询医生排班…✓」）；可随时停止生成

## 页面

| 路由 | 说明 |
| --- | --- |
| `/` | 首页：五大能力、医院检索、急救速达、心情关怀 |
| `/appointment` | 四步预约向导：医院 → 科室 → 日期/时段/医生（真实余量）→ 确认 → 排队号 |
| `/chat` | 问诊助手：三栏布局、SSE 流式 Markdown、结构化卡片、会话管理 |
| `/profile` | 概览 / 我的挂号 / 病历本 / 健康趋势（ECharts）/ 家庭成员 / 设置 |
| `/about` `/login` `*` | 品牌与技术架构说明 · 登录注册（一键演示）· 404 |

## 数据与免责

站内医院、医生、排班、公告、电话均为**虚构演示数据**（虚构城市「滨江市」）；节假日为示例日期，以国务院通知为准。
涅缇诺 AI 答复不能替代医生面诊；**紧急情况请立即拨打 120**；心理援助热线 12356。

## 截图

`docs/screenshots/`：首页（浅色）、深色聊天、适老化大字、移动端、预约成功。
