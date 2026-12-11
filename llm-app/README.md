# 外卖评论智能分析系统（LLM应用设计）

> 作者：刘城铭　学号：24002120607　课程：高级网页设计 I
> 方向：Harness Engineering —— 把自然语言评论转成结构化 JSON

## 一、项目简介

在饿了么外卖业务场景下，用户评论本身是非结构化文本，运营人员难以统计。本项目通过大模型把评论转换为固定结构的 JSON（情感极性、置信度、评价维度、实体、摘要、是否需人工复核），并提供记录管理、数据看板与多轮问答。

系统采用前后端分离：浏览器只调用本项目的 `/api/*` 接口，API Key 仅保存在后端 `.env`，前端永远拿不到密钥。

## 二、环境要求

- Node.js 18 及以上（实测 v26.13.1）
- Chrome / Edge 浏览器
- 可选：硅基流动（SiliconFlow）API Key

## 三、启动步骤

```powershell
cd llm-app/backend
npm install
npm start
```

启动后访问：http://127.0.0.1:8607

> 未配置 Key 时自动运行 **Mock 演示模式**，返回本地规则引擎结果，功能可完整演示。
> 配置真实 Key：编辑 `backend/.env` 的 `LLM_API_KEY`，重启服务即可切换为真实大模型调用，代码无需修改。

## 四、配置项（backend/.env）

| 变量 | 说明 | 示例 |
|---|---|---|
| PORT | 服务端口 | 8607 |
| LLM_API_KEY | 大模型密钥（禁止提交） | sk-xxxx |
| LLM_BASE_URL | 接口地址 | https://api.siliconflow.cn/v1 |
| LLM_MODEL | 模型名称 | deepseek-ai/DeepSeek-V4-Flash |
| LLM_TIMEOUT | 超时毫秒 | 40000 |

## 五、功能清单

| 页面 | 功能 |
|---|---|
| index.html | 系统介绍、功能入口、运行模式与模型信息 |
| analyze.html | 输入评论 → 调用 /api/ai/analyze → 结构化结果卡片（可一键填入示例） |
| history.html | 分析记录列表，支持关键字搜索、情感筛选、分页、查看详情、删除 |
| dashboard.html | 数据看板：总量、平均置信度、待复核数、情感分布、维度排行、近七日趋势（纯 CSS 绘制） |
| chat.html | 多轮对话，会话与消息落库，支持历史会话切换 |

## 六、接口清单

详见 [backend/liuchengming_interface.md](backend/liuchengming_interface.md)

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | /api/health | 健康检查与运行模式 |
| GET | /api/ai/prompt | 查看系统提示词与模型配置 |
| POST | /api/ai/analyze | 评论结构化分析 |
| POST | /api/ai/chat | 多轮对话 |
| GET | /api/reviews | 分析记录分页查询 |
| GET | /api/reviews/:id | 记录详情 |
| DELETE | /api/reviews/:id | 删除记录 |
| GET | /api/stats/overview | 看板统计 |
| GET | /api/conversations | 会话列表 |
| GET | /api/conversations/:id/messages | 历史消息 |
| DELETE | /api/conversations/:id | 删除会话 |

## 七、数据库

当前实现使用本地 JSON 文件存储（`backend/data/*.json`），集合结构与 MySQL 表一一对应。
MySQL 8.0 建表语句与 8 条测试数据见 [backend/liuchengming_database.md](backend/liuchengming_database.md)。

## 八、提示词记录

开发过程提示词见根目录 [liuchengming_prompt.md](liuchengming_prompt.md)。
