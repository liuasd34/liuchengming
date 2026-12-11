# 接口文档 · liuchengming_interface.md

> 作者：刘城铭　学号：24002120607
> 服务地址：http://127.0.0.1:8607
> 统一响应：`{ "code": 0, "msg": "ok", "data": {} }`，`code = 0` 表示成功

## 1. 健康检查

`GET /api/health`

响应：

```json
{ "code": 0, "msg": "ok", "data": { "status": "up", "mode": "mock", "port": 8607 } }
```

`mode` 为 `real` 表示已配置真实 Key，`mock` 表示本地规则引擎。

## 2. 查看系统提示词

`GET /api/ai/prompt`

响应：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "mode": "real",
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "base_url": "https://api.siliconflow.cn/v1",
    "system_prompt": "你是一名餐饮外卖平台的评论分析助手……"
  }
}
```

## 3. 评论结构化分析

`POST /api/ai/analyze`

请求体：

```json
{ "text": "这家麻辣烫味道很足，就是送得太慢了，汤还洒了一点。" }
```

响应：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "id": 1,
    "result": {
      "sentiment": "neutral",
      "confidence": 0.72,
      "aspects": ["口味", "配送", "包装"],
      "entities": [{ "name": "麻辣烫", "type": "dish" }],
      "summary": "口味满意但配送慢、包装有洒漏。",
      "need_review": false
    },
    "mode": "real",
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "elapsed_ms": 1830,
    "attempts": 1
  }
}
```

错误码：

| code | 含义 |
|---|---|
| 4001 | 评论内容为空 |
| 4002 | 评论超过 1000 字 |
| 5001 | 大模型调用失败 |

## 4. 多轮对话

`POST /api/ai/chat`

请求体：

```json
{
  "conversation_id": 1,
  "text": "帮我把这条差评改写成委婉的回复",
  "messages": [
    { "role": "system", "content": "你是外卖商家客服助手" },
    { "role": "user", "content": "配送太慢了，饭都凉了" }
  ]
}
```

响应：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "conversation_id": 1,
    "reply": "非常抱歉给您带来不好的体验……",
    "mode": "real",
    "usage": { "prompt_tokens": 120, "completion_tokens": 86, "total_tokens": 206 }
  }
}
```

## 5. 分析记录列表

`GET /api/reviews?page=1&size=8&keyword=配送&sentiment=negative`

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 8 |
| keyword | string | 否 | 全文关键字 |
| sentiment | string | 否 | positive / neutral / negative |

响应：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [
      {
        "id": 3,
        "text": "送得太慢了",
        "sentiment": "negative",
        "confidence": 0.88,
        "aspects": ["配送"],
        "entities": [],
        "summary": "配送速度慢",
        "need_review": false,
        "mode": "real",
        "model": "deepseek-ai/DeepSeek-V4-Flash",
        "elapsed_ms": 1520,
        "created_at": "2026-12-11T10:20:00.000Z"
      }
    ],
    "total": 8,
    "page": 1,
    "size": 8,
    "total_pages": 1
  }
}
```

## 6. 记录详情 / 删除

- `GET /api/reviews/:id` 返回单条记录，不存在时 `code = 4041`
- `DELETE /api/reviews/:id` 成功返回 `{ "code": 0, "msg": "删除成功", "data": null }`

## 7. 看板统计

`GET /api/stats/overview`

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 8,
    "avg_confidence": 0.81,
    "need_review": 2,
    "by_sentiment": { "positive": 4, "neutral": 2, "negative": 2 },
    "top_aspects": [{ "name": "配送", "count": 5 }, { "name": "口味", "count": 4 }],
    "trend": [{ "date": "2026-12-05", "count": 1 }]
  }
}
```

## 8. 会话相关

- `GET /api/conversations?page=1&size=20` 会话列表
- `GET /api/conversations/:id/messages` 某会话历史消息
- `DELETE /api/conversations/:id` 删除会话及其消息

## 9. 数据模型（结构化输出约定）

```json
{
  "sentiment": "positive | neutral | negative",
  "confidence": 0.0,
  "aspects": ["口味", "配送", "包装", "价格", "服务", "卫生"],
  "entities": [{ "name": "实体名", "type": "brand | dish | rider | shop | other" }],
  "summary": "一句话摘要",
  "need_review": false
}
```
