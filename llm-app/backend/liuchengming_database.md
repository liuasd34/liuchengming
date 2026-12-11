# 数据库设计 · liuchengming_database.md

> 作者：刘城铭　学号：24002120607
> 目标数据库：MySQL 8.0
> 说明：当前代码使用本地 JSON 文件实现同样的集合结构（backend/data/*.json），
> 表结构与本文档完全一致，迁移时只需替换 backend/lib/store.js 的实现。

## 一、设计说明

| 表 | 作用 | 关键字段 |
|---|---|---|
| reviews | 评论分析记录 | text、sentiment、confidence、aspects、entities、summary |
| conversations | 会话 | title |
| messages | 会话消息 | conversation_id、role、content |

主键统一为 `id`（bigint 自增），外键命名 `{实体}_id`，时间字段 `created_at`。

## 二、建表语句

```sql
CREATE DATABASE IF NOT EXISTS lcm_llm_app DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lcm_llm_app;

-- 会话表
CREATE TABLE IF NOT EXISTS conversations (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title       VARCHAR(100) NOT NULL DEFAULT '新会话',
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 消息表
CREATE TABLE IF NOT EXISTS messages (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  conversation_id BIGINT UNSIGNED NOT NULL,
  role            ENUM('system','user','assistant') NOT NULL,
  content         TEXT NOT NULL,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_messages_conv (conversation_id),
  CONSTRAINT fk_messages_conv FOREIGN KEY (conversation_id) REFERENCES conversations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 评论分析记录表
CREATE TABLE IF NOT EXISTS reviews (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  text        VARCHAR(1000) NOT NULL COMMENT '原始评论',
  sentiment   ENUM('positive','neutral','negative') NOT NULL,
  confidence  DECIMAL(3,2) NOT NULL DEFAULT 0.00,
  aspects     JSON NULL COMMENT '评价维度数组',
  entities    JSON NULL COMMENT '实体对象数组',
  summary     VARCHAR(255) NOT NULL DEFAULT '',
  need_review TINYINT(1) NOT NULL DEFAULT 0,
  mode        VARCHAR(10) NOT NULL DEFAULT 'real' COMMENT 'real/mock/fallback',
  model       VARCHAR(64) NOT NULL DEFAULT '',
  elapsed_ms  INT UNSIGNED NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reviews_sentiment (sentiment),
  KEY idx_reviews_created (created_at),
  FULLTEXT KEY ft_reviews_text (text) WITH PARSER ngram
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## 三、测试数据（8 条）

```sql
INSERT INTO conversations (id, title) VALUES
  (1, '差评回复改写'),
  (2, '好评分析');

INSERT INTO messages (conversation_id, role, content) VALUES
  (1, 'user', '配送太慢了，饭都凉了'),
  (1, 'assistant', '非常抱歉给您带来不好的体验，我们会优化配送时效。'),
  (2, 'user', '帮我看看这条好评的亮点'),
  (2, 'assistant', '这条评论主要肯定了口味与包装，情感为正向。');

INSERT INTO reviews (text, sentiment, confidence, aspects, entities, summary, need_review, mode, model, elapsed_ms) VALUES
  ('菜很好吃，骑手也很快，包装完好，下次还会点。', 'positive', 0.95,
   JSON_ARRAY('口味','配送','包装'), JSON_ARRAY(), '口味与配送都满意', 0, 'real', 'deepseek-ai/DeepSeek-V4-Flash', 1620),
  ('等了一个多小时才到，饭都凉了，非常失望。', 'negative', 0.93,
   JSON_ARRAY('配送'), JSON_ARRAY(), '配送严重超时导致体验差', 0, 'real', 'deepseek-ai/DeepSeek-V4-Flash', 1780),
  ('味道一般，价格偏贵，不会回购。', 'negative', 0.87,
   JSON_ARRAY('口味','价格'), JSON_ARRAY(), '口味一般且价格偏高', 0, 'real', 'deepseek-ai/DeepSeek-V4-Flash', 1500),
  ('包装洒了，汤漏了一半，希望改进。', 'negative', 0.84,
   JSON_ARRAY('包装'), JSON_ARRAY(JSON_OBJECT('name','汤','type','dish')), '包装密封性差导致洒漏', 0, 'real', 'deepseek-ai/DeepSeek-V4-Flash', 1410),
  ('这家的麻辣烫分量足，辣度刚好，就是配送慢了点。', 'neutral', 0.72,
   JSON_ARRAY('口味','配送'), JSON_ARRAY(JSON_OBJECT('name','麻辣烫','type','dish')), '口味满意但配送偏慢', 0, 'real', 'deepseek-ai/DeepSeek-V4-Flash', 1690),
  ('米饭有点硬，其他都还行。', 'neutral', 0.64,
   JSON_ARRAY('口味'), JSON_ARRAY(JSON_OBJECT('name','米饭','type','dish')), '米饭口感偏硬，整体一般', 1, 'real', 'deepseek-ai/DeepSeek-V4-Flash', 1550),
  ('客服态度很好，问题处理很及时，点赞。', 'positive', 0.91,
   JSON_ARRAY('服务'), JSON_ARRAY(), '客服响应及时、态度好', 0, 'real', 'deepseek-ai/DeepSeek-V4-Flash', 1330),
  ('还可以吧。', 'neutral', 0.45,
   JSON_ARRAY(), JSON_ARRAY(), '评价信息较少，无法判断', 1, 'mock', 'local-rule', 0);
```

## 四、与代码的对应关系

| 代码位置 | 说明 |
|---|---|
| backend/lib/store.js | 存储实现，方法名与表操作一一对应 |
| backend/data/reviews.json | 对应 reviews 表 |
| backend/data/conversations.json | 对应 conversations 表 |
| backend/data/messages.json | 对应 messages 表 |

## 五、切换到 MySQL 的方法

1. 安装 MySQL 8.0 并执行本文档建表语句。
2. `cd backend && npm install mysql2`
3. 在 `.env` 增加 `DB_HOST / DB_USER / DB_PASSWORD / DB_NAME`
4. 将 `backend/lib/store.js` 中的读写函数替换为 `mysql2/promise` 查询，其余业务代码无需改动。
