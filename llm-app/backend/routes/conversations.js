/*!
 * 会话接口 routes/conversations.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：会话列表、历史消息查询、删除会话
 */
const express = require("express");
const lcm_store = require("../lib/store");

const router = express.Router();

/* ---------- 会话列表 ---------- */
router.get("/", (req, res) => {
  const lcm_result = lcm_store.lcm_list("conversations", {
    page: Number(req.query.page) || 1,
    size: Number(req.query.size) || 20
  });
  res.json({ code: 0, msg: "ok", data: lcm_result });
});

/* ---------- 某会话的历史消息 ---------- */
router.get("/:id/messages", (req, res) => {
  const lcm_convId = Number(req.params.id);
  const lcm_rows = lcm_store
    .lcm_all("messages")
    .filter((m) => Number(m.conversation_id) === lcm_convId)
    .sort((a, b) => Number(a.id) - Number(b.id));
  res.json({ code: 0, msg: "ok", data: { list: lcm_rows } });
});

/* ---------- 删除会话及其消息 ---------- */
router.delete("/:id", (req, res) => {
  const lcm_convId = Number(req.params.id);
  lcm_store.lcm_removeById("conversations", lcm_convId);
  const lcm_rest = lcm_store.lcm_all("messages").filter((m) => Number(m.conversation_id) !== lcm_convId);
  lcm_store.lcm_write("messages", lcm_rest);
  res.json({ code: 0, msg: "删除成功", data: null });
});

module.exports = router;
