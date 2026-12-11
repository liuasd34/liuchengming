/*!
 * 分析记录接口 routes/reviews.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：分页查询、详情、删除评论分析记录
 */
const express = require("express");
const lcm_store = require("../lib/store");

const router = express.Router();

/* ---------- 分页 + 搜索 + 情感筛选 ---------- */
router.get("/", (req, res) => {
  const lcm_result = lcm_store.lcm_list("reviews", {
    keyword: req.query.keyword || "",
    field: req.query.sentiment ? "sentiment" : "",
    value: req.query.sentiment || "",
    page: Number(req.query.page) || 1,
    size: Number(req.query.size) || 8
  });
  res.json({ code: 0, msg: "ok", data: lcm_result });
});

/* ---------- 详情 ---------- */
router.get("/:id", (req, res) => {
  const lcm_row = lcm_store.lcm_findById("reviews", req.params.id);
  if (!lcm_row) return res.json({ code: 4041, msg: "记录不存在", data: null });
  res.json({ code: 0, msg: "ok", data: lcm_row });
});

/* ---------- 删除 ---------- */
router.delete("/:id", (req, res) => {
  const lcm_ok = lcm_store.lcm_removeById("reviews", req.params.id);
  if (!lcm_ok) return res.json({ code: 4041, msg: "记录不存在", data: null });
  res.json({ code: 0, msg: "删除成功", data: null });
});

module.exports = router;
