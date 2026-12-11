# 提示词记录 · liuchengming_prompt.md

> 作者：刘城铭　学号：24002120607
> 项目：LLM应用设计（高级网页设计 I）
> 记录格式：时间 | 提示词全文 | 使用的大模型

---

## 2026-12-11 14:40:00

**提示词**：

```text
帮我完成项目
（附《LLM应用设计-项目报告》模板与《LLM应用设计-实验指导书》）
```

**大模型**：DeepSeek-V4.1-Flash

**结果**：解析指导书要求，确定技术方案：方向选 Harness Engineering（外卖评论情感分类），Node.js + Express 中间层，端口 8607，MySQL 表结构文档化，无 Key 时降级 Mock 模式。

---

## 2026-12-11 14:50:00

**提示词**：

```text
按推荐方案执行：Harness 评论情感分类 + Express 中间层 + 本地 JSON 存储 + Mock 降级
```

**大模型**：DeepSeek-V4.1-Flash

**结果**：生成后端 server.js、routes（ai/reviews/stats/conversations）、lib（llm/store/validate），统一响应结构与 JSON 校验重试机制。

---

## 2026-12-11 14:40:00

**提示词**：

```text
你全做了
（自动截取五个页面截图并插入报告，打包源码）
```

**大模型**：DeepSeek-V4.1-Flash

**结果**：新增 ?demo=1 演示参数，用 Edge 无头模式截取 5 张页面图存入 docs/screenshots，写入报告 docx，并重新打包源码压缩包。

---

## 2026-12-11 15:30:00

**提示词**：

```text
好的，按这个方案来
（输出真实大模型调用操作清单，并按学号打包源码压缩包）
```

**大模型**：DeepSeek-V4.1-Flash

**结果**：生成 docs/liuchengming-realcall-guide.md（申请密钥、配置、验证、截图、错误排查、提示词优化说明），并打包 24002120607-刘城铭.zip。

---

## 2026-12-11 15:05:00

**提示词**：

```text
完成前端五个页面与接口联调，输出接口文档和数据库文档
```

**大模型**：DeepSeek-V4.1-Flash

**结果**：生成 frontend 五个页面与公共样式脚本，编写 liuchengming_interface.md、liuchengming_database.md（含建表 SQL 与 8 条测试数据）。
