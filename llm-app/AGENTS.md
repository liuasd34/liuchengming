# AGENTS.md —— LLM 应用设计项目协作规则

> 本文件约束「LLM应用设计」（高级网页设计 I，实验编号 52001CC0DM）项目的目录、命名与接口约定。
> 作者：刘城铭　学号：24002120607

## 一、项目信息

| 项 | 内容 |
|---|---|
| 实验名称 | LLM应用设计（综合设计性实验） |
| 应用方向 | Harness Engineering —— 外卖评论情感分类与结构化输出 |
| 技术栈 | 前端原生 HTML/CSS/JavaScript；后端 Node.js + Express；大模型 chat/completions |
| 后端端口 | 8607（学号后三位 607，前缀 8） |
| 大模型 | 硅基流动 siliconflow，默认 deepseek-ai/DeepSeek-V4-Flash |

## 二、目录约定

```
llm-app/
├── frontend/                  # 前端（原生，无框架、无 CDN）
│   ├── index.html             # 首页与功能入口
│   ├── analyze.html           # 评论分析（核心页）
│   ├── history.html           # 分析记录（搜索/筛选/分页）
│   ├── dashboard.html         # 数据看板（纯 CSS 图表）
│   ├── chat.html              # 多轮对话
│   ├── css/style.css
│   └── js/                    # 各页脚本 + common.js
├── backend/
│   ├── server.js              # 入口，端口 8607
│   ├── routes/                # ai / reviews / stats / conversations
│   ├── lib/                   # llm.js、store.js、validate.js
│   ├── data/                  # 本地 JSON 数据（不入库）
│   ├── .env                   # 密钥配置（禁止提交）
│   ├── liuchengming_interface.md
│   └── liuchengming_database.md
├── AGENTS.md
├── README.md
└── liuchengming_prompt.md     # 提示词记录
```

## 三、命名规范

- 前端类名、id：`lcm_` 前缀 + 下划线小写，如 `lcm_card`、`lcm_btn_primary`。
- JS 变量与函数：`lcm_` 前缀 + 小驼峰，如 `lcm_loadList()`、`lcm_token`。
- 常量：`lcm_` 前缀 + 全大写，如 `lcm_API_BASE`。
- 数据集合：`reviews`、`conversations`、`messages`，字段小写下划线。
- 文件名：全英文小写，禁止汉字。

## 四、接口约定

- 所有接口以 `/api/` 为前缀。
- 统一响应：`{ "code": 0, "msg": "提示信息", "data": {} }`，`code` 为 0 表示成功。
- 前端只传业务数据，**不得出现任何 API Key**。
- 后端从 `.env` 读取 `LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL`。
- 大模型返回必须是 JSON，后端需完成解析、字段校验、失败重试与兜底。

## 五、禁止事项

- 禁止使用 Vue、React、jQuery 及任何 UI 框架，禁止 CDN 引入资源。
- 禁止把 `.env`、密钥、node_modules 提交到 Git。
- 禁止直接信任模型输出，必须先校验再入库。

## 六、Git 约定

- 提交前缀：`feat` / `fix` / `docs` / `style` / `chore`。
- 按功能拆分提交，提交次数不少于 3 次。
