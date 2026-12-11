/*!
 * AI 接口路由 routes/ai.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：评论分析 /api/ai/analyze、多轮对话 /api/ai/chat、系统提示词查询
 */
const express = require("express");
const lcm_llm = require("../lib/llm");
const lcm_store = require("../lib/store");

const router = express.Router();

/* ---------- 评论结构化分析 ---------- */
router.post("/analyze", async (req, res) => {
  const lcm_text = String((req.body && req.body.text) || "").trim();

  if (!lcm_text) {
    return res.json({ code: 4001, msg: "评论内容不能为空", data: null });
  }
  if (lcm_text.length > 1000) {
    return res.json({ code: 4002, msg: "评论内容过长，请控制在 1000 字以内", data: null });
  }

  const lcm_startAt = Date.now();
  try {
    const lcm_result = await lcm_llm.lcm_analyzeReview(lcm_text);
    const lcm_elapsed = Date.now() - lcm_startAt;

    const lcm_saved = lcm_store.lcm_insert("reviews", {
      text: lcm_text,
      sentiment: lcm_result.value.sentiment,
      confidence: lcm_result.value.confidence,
      aspects: lcm_result.value.aspects,
      entities: lcm_result.value.entities,
      summary: lcm_result.value.summary,
      need_review: lcm_result.value.need_review,
      mode: lcm_result.mode,
      model: lcm_llm.lcm_modelName,
      elapsed_ms: lcm_elapsed,
      raw: lcm_result.raw || ""
    });

    res.json({
      code: 0,
      msg: "ok",
      data: {
        id: lcm_saved.id,
        result: lcm_result.value,
        mode: lcm_result.mode,
        model: lcm_llm.lcm_modelName,
        elapsed_ms: lcm_elapsed,
        attempts: lcm_result.attempts
      }
    });
  } catch (e) {
    console.error("分析失败：", e.message);
    res.json({ code: 5001, msg: "大模型调用失败：" + e.message, data: null });
  }
});

/* ---------- 多轮对话 ---------- */
router.post("/chat", async (req, res) => {
  const lcm_body = req.body || {};
  const lcm_messages = Array.isArray(lcm_body.messages) ? lcm_body.messages : [];
  const lcm_userText = String(lcm_body.text || "").trim();

  if (lcm_userText) lcm_messages.push({ role: "user", content: lcm_userText });
  if (!lcm_messages.length) {
    return res.json({ code: 4001, msg: "消息不能为空", data: null });
  }

  try {
    // 会话落库：没有 conversation_id 时自动创建
    let lcm_convId = Number(lcm_body.conversation_id) || 0;
    if (!lcm_convId) {
      const lcm_conv = lcm_store.lcm_insert("conversations", {
        title: lcm_userText.slice(0, 20) || "新会话"
      });
      lcm_convId = lcm_conv.id;
    }

    if (lcm_userText) {
      lcm_store.lcm_insert("messages", { conversation_id: lcm_convId, role: "user", content: lcm_userText });
    }

    const lcm_reply = await lcm_llm.lcm_chat(lcm_messages);
    lcm_store.lcm_insert("messages", { conversation_id: lcm_convId, role: "assistant", content: lcm_reply.content });

    res.json({
      code: 0,
      msg: "ok",
      data: { conversation_id: lcm_convId, reply: lcm_reply.content, mode: lcm_reply.mode, usage: lcm_reply.usage }
    });
  } catch (e) {
    console.error("对话失败：", e.message);
    res.json({ code: 5002, msg: "对话失败：" + e.message, data: null });
  }
});

/* ---------- 查看当前系统提示词 ---------- */
router.get("/prompt", (req, res) => {
  res.json({
    code: 0,
    msg: "ok",
    data: {
      mode: lcm_llm.lcm_getMode(),
      model: lcm_llm.lcm_modelName,
      base_url: lcm_llm.lcm_baseUrl,
      system_prompt: lcm_llm.lcm_systemPrompt
    }
  });
});

module.exports = router;
