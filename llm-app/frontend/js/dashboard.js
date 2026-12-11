/*!
 * 数据看板脚本 dashboard.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：拉取统计接口并渲染纯 CSS 条形图与趋势图
 */

/* ---------- 渲染条形图 ---------- */
function lcm_renderBars(lcm_boxId, lcm_rows, lcm_colorMap) {
  const lcm_box = document.getElementById(lcm_boxId);
  if (!lcm_rows.length) {
    lcm_box.innerHTML = '<div class="lcm_empty">暂无数据</div>';
    return;
  }

  const lcm_max = Math.max.apply(null, lcm_rows.map((r) => r.count)) || 1;

  lcm_box.innerHTML = lcm_rows.map((r) => {
    const lcm_pct = Math.round((r.count / lcm_max) * 100);
    const lcm_color = lcm_colorMap && lcm_colorMap[r.name] ? lcm_colorMap[r.name] : "var(--lcm_primary)";
    return `
      <div class="lcm_bar_item">
        <div class="lcm_bar_head"><span>${lcm_escape(r.name)}</span><span>${r.count}</span></div>
        <div class="lcm_bar_track">
          <div class="lcm_bar_fill" style="width:${lcm_pct}%;background:${lcm_color};"></div>
        </div>
      </div>`;
  }).join("");
}

/* ---------- 加载统计 ---------- */
async function lcm_loadStats() {
  const lcm_res = await lcm_api("/api/stats/overview");
  if (lcm_res.code !== 0) {
    lcm_toast("统计数据加载失败");
    return;
  }

  const lcm_d = lcm_res.data;

  document.getElementById("lcm_total").textContent = lcm_d.total;
  document.getElementById("lcm_avg").textContent = Number(lcm_d.avg_confidence).toFixed(2);
  document.getElementById("lcm_review_count").textContent = lcm_d.need_review;
  document.getElementById("lcm_negative_count").textContent = lcm_d.by_sentiment.negative;
  document.getElementById("lcm_updated").textContent = lcm_fmtDate(new Date().toISOString());

  // 情感分布
  const lcm_sentiRows = [
    { name: "正向", count: lcm_d.by_sentiment.positive },
    { name: "中性", count: lcm_d.by_sentiment.neutral },
    { name: "负向", count: lcm_d.by_sentiment.negative }
  ];
  lcm_renderBars("lcm_sentiment_bars", lcm_sentiRows, {
    正向: "var(--lcm_positive)",
    中性: "var(--lcm_neutral)",
    负向: "var(--lcm_negative)"
  });

  // 维度排行
  lcm_renderBars("lcm_aspect_bars", lcm_d.top_aspects, null);

  // 趋势图
  const lcm_trendEl = document.getElementById("lcm_trend");
  const lcm_max = Math.max.apply(null, lcm_d.trend.map((t) => t.count).concat([1]));
  lcm_trendEl.innerHTML = lcm_d.trend.map((t) => {
    const lcm_h = Math.max(4, Math.round((t.count / lcm_max) * 140));
    return `
      <div class="lcm_trend_col">
        <span style="font-size:12px;color:#6b7280;">${t.count}</span>
        <div class="lcm_trend_bar" style="height:${lcm_h}px;"></div>
        <span class="lcm_trend_label">${t.date.slice(5)}</span>
      </div>`;
  }).join("");
}

document.getElementById("lcm_refresh").addEventListener("click", () => {
  lcm_toast("正在刷新");
  lcm_loadStats();
});

lcm_loadMode();
lcm_loadStats();
