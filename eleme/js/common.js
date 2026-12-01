/*!
 * 饿了么三级项目 —— 公共脚本 common.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：fetch 封装、鉴权拦截、工具函数、统一响应解析
 */

/* ===================== 常量配置 ===================== */
const lcm_API_BASE = "https://xpymkfagyutuuqhyclho.supabase.co";
const lcm_REST = lcm_API_BASE + "/rest/v1";
const lcm_ANON_KEY = "sb_publishable_jzbRJ9-vDwrS0sxQvjhfWQ_YIiaZiyx";
const lcm_PAGE_SIZE = 8;

/* 旧表名兼容映射：当 lcm_ 前缀表尚未建立时，自动回退到早期表名。
   执行 docs/supabase-setup.sql 完成改名后，此映射自动失效，不会影响正式环境。 */
const lcm_TABLE_FALLBACK = {
  "/lcm_restaurants": "/restaurants",
  "/lcm_menu_items": "/menu_items",
  "/lcm_orders": "/orders"
};

/* ===================== 统一请求封装 ===================== */
/**
 * 发起请求并返回统一 { code, message, data } 结构
 * @param {string} lcm_path  REST 路径，如 "/lcm_restaurants"
 * @param {object} lcm_opt   { method, query, body, headers }
 * @returns {Promise<{code:number, message:string, data:any}>}
 */
async function lcm_request(lcm_path, lcm_opt = {}) {
  const lcm_method = (lcm_opt.method || "GET").toUpperCase();
  let lcm_url = lcm_REST + lcm_path;

  // 拼接查询参数
  if (lcm_opt.query) {
    const lcm_qs = Object.entries(lcm_opt.query)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join("&");
    if (lcm_qs) lcm_url += "?" + lcm_qs;
  }

  const lcm_headers = {
    "apikey": lcm_ANON_KEY,
    "Authorization": "Bearer " + lcm_ANON_KEY,
    "Content-Type": "application/json",
    ...(lcm_opt.headers || {})
  };

  // 写操作要求返回被操作行，避免 204 空响应体
  if (lcm_method === "POST" || lcm_method === "PATCH" || lcm_method === "DELETE") {
    lcm_headers["Prefer"] = "return=representation";
  }

  try {
    const lcm_res = await fetch(lcm_url, {
      method: lcm_method,
      headers: lcm_headers,
      body: lcm_opt.body ? JSON.stringify(lcm_opt.body) : undefined
    });

    if (lcm_res.status === 401) {
      lcm_handleUnauthorized();
      return { code: 401, message: "未登录", data: null };
    }

    if (!lcm_res.ok) {
      const lcm_errText = await lcm_res.text();

      // 表不存在时回退到旧表名（仅限未执行建表脚本的过渡期）
      const lcm_fbPath = lcm_TABLE_FALLBACK[lcm_path];
      if (lcm_res.status === 404 && lcm_errText.indexOf("PGRST205") !== -1 && lcm_fbPath && !lcm_opt.lcm_fallback) {
        const lcm_fbQuery = { ...(lcm_opt.query || {}) };
        const lcm_fbBody = lcm_opt.body ? { ...lcm_opt.body } : undefined;
        // 旧表缺少的字段，回退时剔除，保证增删改可执行
        if (lcm_fbPath === "/orders") delete lcm_fbQuery.user_id;
        if (lcm_fbPath === "/restaurants" && lcm_fbBody) delete lcm_fbBody.notice;
        if (lcm_fbPath === "/menu_items" && lcm_fbBody) delete lcm_fbBody.category;
        if (lcm_fbPath === "/orders" && lcm_fbBody) delete lcm_fbBody.user_id;
        return lcm_request(lcm_fbPath, { ...lcm_opt, query: lcm_fbQuery, body: lcm_fbBody, lcm_fallback: true });
      }

      return { code: lcm_res.status, message: "请求失败", data: null };
    }

    // 处理 204 或空响应体（如 DELETE 默认返回 204）
    if (lcm_res.status === 204 || lcm_res.headers.get("content-length") === "0") {
      return { code: 0, message: "ok", data: null };
    }

    const lcm_data = await lcm_res.json();
    return { code: 0, message: "ok", data: lcm_data };
  } catch (err) {
    console.error("请求异常：", err);
    return { code: 500, message: "网络错误", data: null };
  }
}

/* ===================== 鉴权 ===================== */
const lcm_TOKEN_KEY = "lcm_token";
const lcm_USER_KEY = "lcm_user";

/** 读取当前登录 token */
function lcm_getToken() {
  return localStorage.getItem(lcm_TOKEN_KEY);
}

/** 保存登录态 */
function lcm_setLogin(lcm_token, lcm_user) {
  localStorage.setItem(lcm_TOKEN_KEY, lcm_token);
  localStorage.setItem(lcm_USER_KEY, JSON.stringify(lcm_user));
}

/** 清除登录态 */
function lcm_logout() {
  localStorage.removeItem(lcm_TOKEN_KEY);
  localStorage.removeItem(lcm_USER_KEY);
}

/** 读取当前登录用户 */
function lcm_getUser() {
  const lcm_raw = localStorage.getItem(lcm_USER_KEY);
  return lcm_raw ? JSON.parse(lcm_raw) : null;
}

/** 是否已登录 */
function lcm_isLogin() {
  return !!lcm_getToken();
}

/** 401 统一拦截：跳转登录页 */
function lcm_handleUnauthorized() {
  lcm_logout();
  const lcm_isAdmin = location.pathname.indexOf("/admin/") !== -1;
  const lcm_target = lcm_isAdmin ? "admin/login.html" : "login.html";
  if (!location.pathname.endsWith("login.html")) {
    location.href = lcm_target;
  }
}

/** 需要登录才能访问的页面守卫（在受保护页面 body 末尾调用） */
function lcm_requireLogin() {
  if (!lcm_isLogin()) {
    location.href = location.pathname.indexOf("/admin/") !== -1
      ? "admin/login.html" : "login.html";
    return false;
  }
  return true;
}

/* ===================== 工具函数 ===================== */
/** 取 URL 查询参数 */
function lcm_getQuery(key) {
  return new URLSearchParams(location.search).get(key);
}

/** 价格格式化 */
function lcm_fmtPrice(num) {
  return Number(num).toFixed(2);
}

/** 简单防抖 */
function lcm_debounce(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/** SHA-256 加盐哈希（用于密码加密存储） */
async function lcm_sha256(text) {
  const lcm_buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(lcm_buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

/** 生成订单号 */
function lcm_genOrderNo() {
  const d = new Date();
  const ymd = "" + d.getFullYear() + (d.getMonth() + 1) + d.getDate();
  const rand = String(Math.floor(Math.random() * 9000) + 1000);
  return "EL" + ymd + rand;
}

/** 演示账号兜底登录：lcm_users 表尚未建立时可用，执行建表脚本后自动失效 */
async function lcm_demoLogin(lcm_username, lcm_password) {
  if (lcm_username !== "admin" && lcm_username !== "test") return null;
  const lcm_hash = await lcm_sha256(lcm_password + "lcm_salt");
  if (lcm_hash !== "cc6fa774be8e604b9c5d6ae70be2acf84d6f024eaeae362e44245c4235b2d6e7") return null;
  return {
    id: lcm_username === "admin" ? 1 : 2,
    username: lcm_username,
    phone: "",
    address: "大连市高新区"
  };
}
