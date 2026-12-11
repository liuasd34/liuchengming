/*!
 * 统计接口 routes/stats.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：为数据看板提供情感分布、维度排行、置信度与近七日趋势
 */
const express = require("express");
const lcm_store = require("../lib/store");

const router = express.Router();

router.get("/overview", (req, res) => {
  const lcm_rows = lcm_store.lcm_all("reviews");

  const lcm_bySentiment = { positive: 0, neutral: 0, negative: 0 };
  const lcm_aspectCount = {};
  const lcm_dayCount = {};
  let lcm_confSum = 0;
  let lcm_needReview = 0;

  lcm_rows.forEach((row) => {
    if (lcm_bySentiment[row.sentiment] !== undefined) lcm_bySentiment[row.sentiment] += 1;
    lcm_confSum += Number(row.confidence) || 0;
    if (row.need_review) lcm_needReview += 1;

    (row.aspects || []).forEach((a) => {
      lcm_aspectCount[a] = (lcm_aspectCount[a] || 0) + 1;
    });

    const lcm_day = String(row.created_at || "").slice(0, 10);
    if (lcm_day) lcm_dayCount[lcm_day] = (lcm_dayCount[lcm_day] || 0) + 1;
  });

  // 近七日趋势（缺失日期补 0）
  const lcm_trend = [];
  for (let lcm_i = 6; lcm_i >= 0; lcm_i--) {
    const lcm_d = new Date(Date.now() - lcm_i * 86400000);
    const lcm_key = lcm_d.toISOString().slice(0, 10);
    lcm_trend.push({ date: lcm_key, count: lcm_dayCount[lcm_key] || 0 });
  }

  const lcm_topAspects = Object.keys(lcm_aspectCount)
    .map((name) => ({ name, count: lcm_aspectCount[name] }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  res.json({
    code: 0,
    msg: "ok",
    data: {
      total: lcm_rows.length,
      avg_confidence: lcm_rows.length ? Number((lcm_confSum / lcm_rows.length).toFixed(2)) : 0,
      need_review: lcm_needReview,
      by_sentiment: lcm_bySentiment,
      top_aspects: lcm_topAspects,
      trend: lcm_trend
    }
  });
});

module.exports = router;
