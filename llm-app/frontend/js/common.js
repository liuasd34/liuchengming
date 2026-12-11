/*!
 * 公共脚本 common.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：接口请求封装、统一响应解析、提示条、格式化工具
 */

const lcm_API_BASE = ""; // 与后端同源，由 Express 托管静态页

/**
 * 调用后端接口
 * @param {string} lcm_path 如 /api/reviews
 * @param {object} lcm_opt { method, body }
 */
async function lcm_api(lcm_path, lcm_opt = {}) {
  const lcm_res = await fetch(lcm_API_BASE + lcm_path, {
    method: lcm_opt.method || "GET",
    headers: { "Content-Type": "application/json" },
    body: lcm_opt.body ? JSON.stringify(lcm_opt.body) : undefined
  });

  const lcm_json = await lcm_res.json();

  // 控制台留证：便于报告中截图
  console.log("请求：", lcm_opt.method || "GET", lcm_path, lcm_opt.body || "");
  console.log("响应：", lcm_json);

  return lcm_json;
}

/** 轻提示 */
function lcm_toast(lcm_msg) {
  let lcm_el = document.querySelector(".lcm_toast");
  if (!lcm_el) {
    lcm_el = document.createElement("div");
    lcm_el.className = "lcm_toast";
    document.body.appendChild(lcm_el);
  }
  lcm_el.textContent = lcm_msg;
  lcm_el.classList.add("lcm_show");
  clearTimeout(lcm_el._lcmTimer);
  lcm_el._lcmTimer = setTimeout(() => lcm_el.classList.remove("lcm_show"), 2200);
}

/** HTML 转义 */
function lcm_escape(lcm_str) {
  return String(lcm_str == null ? "" : lcm_str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** 时间格式化 */
function lcm_fmtDate(lcm_iso) {
  if (!lcm_iso) return "";
  const lcm_d = new Date(lcm_iso);
  const lcm_pad = (n) => (n < 10 ? "0" + n : "" + n);
  return lcm_d.getFullYear() + "-" + lcm_pad(lcm_d.getMonth() + 1) + "-" + lcm_pad(lcm_d.getDate()) +
    " " + lcm_pad(lcm_d.getHours()) + ":" + lcm_pad(lcm_d.getMinutes());
}

/** 情感中文名 */
function lcm_sentimentText(lcm_s) {
  return { positive: "正向", neutral: "中性", negative: "负向" }[lcm_s] || lcm_s;
}

/** 加载运行模式徽标 */
async function lcm_loadMode() {
  const lcm_el = document.querySelector(".lcm_mode_badge");
  if (!lcm_el) return;
  const lcm_res = await lcm_api("/api/health");
  if (lcm_res.code === 0) {
    const lcm_real = lcm_res.data.mode === "real";
    lcm_el.textContent = lcm_real ? "真实模型调用" : "Mock 演示模式";
    lcm_el.classList.toggle("lcm_mock", !lcm_real);
  }
}
