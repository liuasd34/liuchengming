/*!
 * 分析记录页脚本 history.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：列表查询、情感筛选、分页、详情展开、删除
 */

let lcm_page = 1;
let lcm_totalPages = 1;

const lcm_listEl = document.getElementById("lcm_list");
const lcm_pagerEl = document.getElementById("lcm_pager");

/* ---------- 加载列表 ---------- */
async function lcm_loadList() {
  const lcm_keyword = document.getElementById("lcm_keyword").value.trim();
  const lcm_sentiment = document.getElementById("lcm_sentiment").value;

  lcm_listEl.innerHTML = '<div class="lcm_loading">加载中……</div>';

  const lcm_qs = new URLSearchParams({ page: lcm_page, size: 8 });
  if (lcm_keyword) lcm_qs.set("keyword", lcm_keyword);
  if (lcm_sentiment) lcm_qs.set("sentiment", lcm_sentiment);

  const lcm_res = await lcm_api("/api/reviews?" + lcm_qs.toString());
  if (lcm_res.code !== 0) {
    lcm_listEl.innerHTML = '<div class="lcm_empty">加载失败：' + lcm_escape(lcm_res.msg) + "</div>";
    return;
  }

  const lcm_data = lcm_res.data;
  lcm_totalPages = lcm_data.total_pages;

  if (!lcm_data.list.length) {
    lcm_listEl.innerHTML = '<div class="lcm_empty">暂无记录，先去「评论分析」页生成一条吧</div>';
    lcm_pagerEl.innerHTML = "";
    return;
  }

  lcm_listEl.innerHTML = lcm_data.list.map((row) => `
    <div class="lcm_list_item" data-lcm_id="${row.id}">
      <div class="lcm_list_top">
        <span class="lcm_sentiment lcm_${row.sentiment}">${lcm_sentimentText(row.sentiment)}</span>
        <span class="lcm_conf">置信度 ${Number(row.confidence).toFixed(2)}</span>
        ${row.need_review ? '<span class="lcm_tag">待复核</span>' : ""}
        <span class="lcm_conf" style="margin-left:auto;">${lcm_fmtDate(row.created_at)}</span>
      </div>
      <div class="lcm_list_text">${lcm_escape(row.text)}</div>
      <div class="lcm_list_meta">
        <span>摘要：${lcm_escape(row.summary)}</span>
        <span>维度：${(row.aspects || []).join("、") || "未识别"}</span>
        <span>模式：${lcm_escape(row.mode)}</span>
      </div>
      <div class="lcm_toolbar" style="margin-top:10px;">
        <button class="lcm_btn lcm_btn_ghost" data-lcm_action="detail">查看详情</button>
        <button class="lcm_btn lcm_btn_danger" data-lcm_action="delete">删除</button>
      </div>
      <div class="lcm_detail" style="display:none;margin-top:10px;"></div>
    </div>
  `).join("");

  lcm_renderPager(lcm_data.total, lcm_page, lcm_totalPages);
}

/* ---------- 分页 ---------- */
function lcm_renderPager(lcm_total, lcm_cur, lcm_pages) {
  lcm_pagerEl.innerHTML = `
    <button id="lcm_prev" ${lcm_cur <= 1 ? "disabled" : ""}>上一页</button>
    <span style="font-size:13px;color:#6b7280;">第 ${lcm_cur} / ${lcm_pages} 页，共 ${lcm_total} 条</span>
    <button id="lcm_next" ${lcm_cur >= lcm_pages ? "disabled" : ""}>下一页</button>
  `;
  const lcm_prev = document.getElementById("lcm_prev");
  const lcm_next = document.getElementById("lcm_next");
  if (lcm_prev) lcm_prev.addEventListener("click", () => { lcm_page--; lcm_loadList(); });
  if (lcm_next) lcm_next.addEventListener("click", () => { lcm_page++; lcm_loadList(); });
}

/* ---------- 详情与删除（事件委托） ---------- */
lcm_listEl.addEventListener("click", async (ev) => {
  const lcm_btn = ev.target.closest("[data-lcm_action]");
  if (!lcm_btn) return;

  const lcm_item = lcm_btn.closest("[data-lcm_id]");
  const lcm_id = lcm_item.dataset.lcm_id;
  const lcm_action = lcm_btn.dataset.lcm_action;
  const lcm_detailEl = lcm_item.querySelector(".lcm_detail");

  if (lcm_action === "detail") {
    if (lcm_detailEl.style.display === "block") {
      lcm_detailEl.style.display = "none";
      return;
    }
    const lcm_res = await lcm_api("/api/reviews/" + lcm_id);
    if (lcm_res.code !== 0) {
      lcm_toast(lcm_res.msg);
      return;
    }
    const lcm_row = lcm_res.data;
    lcm_detailEl.innerHTML = `
      <dl class="lcm_kv" style="margin-top:6px;">
        <dt>记录 ID</dt><dd>${lcm_row.id}</dd>
        <dt>实体</dt><dd>${(lcm_row.entities || []).map((e) => lcm_escape(e.name) + "（" + lcm_escape(e.type) + "）").join("、") || "无"}</dd>
        <dt>模型</dt><dd>${lcm_escape(lcm_row.model)}</dd>
        <dt>耗时</dt><dd>${lcm_row.elapsed_ms} ms</dd>
        <dt>原始返回</dt><dd><pre style="white-space:pre-wrap;font-size:12px;">${lcm_escape(lcm_row.raw || "（Mock 模式无原始返回）")}</pre></dd>
      </dl>`;
    lcm_detailEl.style.display = "block";
    return;
  }

  if (lcm_action === "delete") {
    if (!confirm("确定删除这条分析记录吗？")) return;
    const lcm_res = await lcm_api("/api/reviews/" + lcm_id, { method: "DELETE" });
    if (lcm_res.code === 0) {
      lcm_toast("已删除");
      lcm_loadList();
    } else {
      lcm_toast(lcm_res.msg || "删除失败");
    }
  }
});

/* ---------- 搜索与重置 ---------- */
document.getElementById("lcm_search_btn").addEventListener("click", () => {
  lcm_page = 1;
  lcm_loadList();
});

document.getElementById("lcm_reset_btn").addEventListener("click", () => {
  document.getElementById("lcm_keyword").value = "";
  document.getElementById("lcm_sentiment").value = "";
  lcm_page = 1;
  lcm_loadList();
});

document.getElementById("lcm_keyword").addEventListener("keydown", (ev) => {
  if (ev.key === "Enter") {
    lcm_page = 1;
    lcm_loadList();
  }
});

lcm_loadMode();
lcm_loadList();
