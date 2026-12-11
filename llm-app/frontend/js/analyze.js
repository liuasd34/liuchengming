/*!
 * 评论分析页脚本 analyze.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：示例填充、提交分析、渲染结构化结果、加载系统提示词
 */

const lcm_samples = [
  "菜很好吃，骑手也很快，包装完好，下次还会点。",
  "等了一个多小时才到，饭都凉了，非常失望，再也不会点了。",
  "这家的麻辣烫分量足，辣度刚好，就是配送慢了点。"
];

const lcm_textEl = document.getElementById("lcm_text");
const lcm_btn = document.getElementById("lcm_analyze_btn");
const lcm_hint = document.getElementById("lcm_hint");
const lcm_resultCard = document.getElementById("lcm_result_card");

/* ---------- 示例填充 ---------- */
document.querySelectorAll("[data-lcm_sample]").forEach((lcm_el) => {
  lcm_el.addEventListener("click", () => {
    lcm_textEl.value = lcm_samples[Number(lcm_el.dataset.lcm_sample)] || "";
    lcm_textEl.focus();
  });
});

/* ---------- 渲染结果 ---------- */
function lcm_renderResult(lcm_data) {
  const lcm_r = lcm_data.result;

  const lcm_badge = document.getElementById("lcm_sentiment");
  lcm_badge.textContent = lcm_sentimentText(lcm_r.sentiment);
  lcm_badge.className = "lcm_sentiment lcm_" + lcm_r.sentiment;

  document.getElementById("lcm_conf").textContent = "置信度 " + Number(lcm_r.confidence).toFixed(2);

  document.getElementById("lcm_summary").textContent = lcm_r.summary || "-";

  document.getElementById("lcm_aspects").innerHTML = lcm_r.aspects && lcm_r.aspects.length
    ? lcm_r.aspects.map((a) => `<span class="lcm_tag">${lcm_escape(a)}</span>`).join("")
    : '<span class="lcm_tag">未识别</span>';

  document.getElementById("lcm_entities").innerHTML = lcm_r.entities && lcm_r.entities.length
    ? lcm_r.entities.map((e) => `<span class="lcm_tag">${lcm_escape(e.name)}（${lcm_escape(e.type)}）</span>`).join("")
    : '<span class="lcm_tag">无</span>';

  document.getElementById("lcm_review").innerHTML = lcm_r.need_review
    ? '<span class="lcm_sentiment lcm_neutral">需要人工复核</span>'
    : '<span class="lcm_sentiment lcm_positive">无需复核</span>';

  document.getElementById("lcm_meta").textContent =
    `模式：${lcm_data.mode} ｜ 模型：${lcm_data.model} ｜ 耗时：${lcm_data.elapsed_ms} ms ｜ 尝试次数：${lcm_data.attempts}`;

  lcm_resultCard.classList.add("lcm_show");
}

/* ---------- 提交分析 ---------- */
lcm_btn.addEventListener("click", async () => {
  const lcm_text = lcm_textEl.value.trim();
  if (!lcm_text) {
    lcm_toast("请先输入评论内容");
    lcm_textEl.focus();
    return;
  }

  lcm_btn.disabled = true;
  lcm_hint.textContent = "正在调用大模型分析……";
  lcm_resultCard.classList.remove("lcm_show");

  try {
    const lcm_res = await lcm_api("/api/ai/analyze", { method: "POST", body: { text: lcm_text } });
    if (lcm_res.code !== 0) {
      lcm_toast(lcm_res.msg || "分析失败");
      lcm_hint.textContent = lcm_res.msg || "分析失败";
      return;
    }
    lcm_renderResult(lcm_res.data);
    lcm_hint.textContent = "分析完成，结果已写入记录表";
  } catch (e) {
    console.error(e);
    lcm_toast("网络异常：" + e.message);
    lcm_hint.textContent = "网络异常，请确认后端已启动";
  } finally {
    lcm_btn.disabled = false;
  }
});

/* ---------- 加载系统提示词 ---------- */
let lcm_promptLoaded = false;
document.getElementById("lcm_prompt_box").addEventListener("toggle", async (ev) => {
  if (!ev.target.open || lcm_promptLoaded) return;
  lcm_promptLoaded = true;
  const lcm_res = await lcm_api("/api/ai/prompt");
  const lcm_pre = document.getElementById("lcm_prompt_text");
  if (lcm_res.code === 0) {
    lcm_pre.textContent = `模式：${lcm_res.data.mode}\n模型：${lcm_res.data.model}\n接口：${lcm_res.data.base_url}\n\n${lcm_res.data.system_prompt}`;
  } else {
    lcm_pre.textContent = "提示词加载失败：" + lcm_res.msg;
  }
});

lcm_loadMode();

/* ---------- 演示模式：地址带 ?demo=1 时自动填入示例并分析，便于截图 ---------- */
if (new URLSearchParams(location.search).get("demo") === "1") {
  lcm_textEl.value = lcm_samples[2];
  lcm_btn.click();
}
