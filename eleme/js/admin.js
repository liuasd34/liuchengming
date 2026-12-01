/*!
 * 饿了么三级项目 —— 后台管理公共脚本 admin.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：后台鉴权守卫、侧边栏/顶栏渲染、通用 CRUD 引擎（列表/搜索/分页/增删改）
 */

/* ===================== 鉴权守卫 ===================== */
(function lcm_adminGuard() {
  if (!lcm_isLogin()) {
    location.href = "login.html";
  }
})();

/* ===================== 侧边栏 / 顶栏 ===================== */
const lcm_adminNav = [
  { key: "index", label: "仪表盘", href: "index.html", icon: "📊" },
  { key: "restaurants", label: "商家管理", href: "restaurants.html", icon: "🏪" },
  { key: "menus", label: "菜品管理", href: "menus.html", icon: "🍜" },
  { key: "orders", label: "订单管理", href: "orders.html", icon: "📋" },
  { key: "users", label: "用户管理", href: "users.html", icon: "👤" }
];

/** 渲染后台布局（侧边栏 + 顶栏），active 为当前页 key */
function lcm_adminLayout(active) {
  const sidebar = document.getElementById("lcm_admin_sidebar");
  sidebar.innerHTML = `
    <div class="lcm_admin_logo">🍔 饿了么后台</div>
    <nav class="lcm_admin_nav">
      ${lcm_adminNav.map(n =>
        `<a class="lcm_admin_nav_item ${n.key === active ? "lcm_on" : ""}" href="${n.href}">
           <span class="lcm_nav_icon">${n.icon}</span><span>${n.label}</span>
         </a>`).join("")}
    </nav>`;

  const topbar = document.getElementById("lcm_admin_topbar");
  const user = lcm_getUser();
  const pageTitle = (lcm_adminNav.find(n => n.key === active) || {}).label || "后台管理";
  topbar.innerHTML = `
    <div class="lcm_admin_page_title">${pageTitle}</div>
    <div class="lcm_admin_user">
      <span class="lcm_admin_user_name">👤 ${user ? user.username : ""}</span>
      <a class="lcm_admin_logout" href="#" onclick="lcm_adminLogout()">退出登录</a>
    </div>`;
}

function lcm_adminLogout() {
  lcm_logout();
  location.href = "login.html";
}

/* ===================== 工具 ===================== */
/** HTML 转义，防止 XSS */
function lcm_esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** 用 count=exact 获取满足条件的记录总数 */
async function lcm_fetchCount(where) {
  const lcm_buildUrl = (lcm_table) => {
    let url = lcm_REST + "/" + lcm_table;
    const qs = Object.entries(where)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join("&");
    if (qs) url += "?" + qs;
    return url;
  };
  const lcm_headers = {
    "apikey": lcm_ANON_KEY,
    "Authorization": "Bearer " + lcm_ANON_KEY,
    "Prefer": "count=exact",
    "Range": "0-0"
  };

  let res = await fetch(lcm_buildUrl(lcm_cfg.table), { headers: lcm_headers });

  // 表不存在时回退旧表名计数
  const lcm_fb = lcm_TABLE_FALLBACK["/" + lcm_cfg.table];
  if (!res.ok && lcm_fb) {
    res = await fetch(lcm_buildUrl(lcm_fb.replace("/", "")), { headers: lcm_headers });
  }

  const cr = res.headers.get("content-range");
  return cr ? parseInt(cr.split("/")[1], 10) : 0;
}

/* ===================== 通用 CRUD 引擎 ===================== */
let lcm_cfg = null;
let lcm_list = [];
let lcm_total = 0;
let lcm_page = 1;
let lcm_size = 8;
let lcm_keyword = "";
let lcm_editingId = null;

/**
 * 初始化 CRUD 页面
 * @param {object} cfg {
 *   table, title, searchField, searchPlaceholder, order, pageSize,
 *   columns: [{key,label,render}],
 *   fields: [{key,label,type,placeholder,options,required,step,numeric,default}],
 *   beforeSubmit(body, editingId)  // 可选，返回 body 或 null(中止)
 * }
 */
function lcm_initCrud(cfg) {
  lcm_cfg = cfg;
  lcm_size = cfg.pageSize || 8;

  document.getElementById("lcm_toolbar").innerHTML = `
    <div class="lcm_admin_search">
      <input class="lcm_admin_input" id="lcm_search_input" placeholder="${cfg.searchPlaceholder || "请输入关键字"}" />
      <button class="lcm_admin_btn lcm_admin_btn_primary" onclick="lcm_doSearch()">搜索</button>
      <button class="lcm_admin_btn lcm_admin_btn_ghost" onclick="lcm_resetSearch()">重置</button>
    </div>
    <button class="lcm_admin_btn lcm_admin_btn_primary" onclick="lcm_openForm()">+ 新增</button>`;

  document.getElementById("lcm_search_input").addEventListener("keydown", e => {
    if (e.key === "Enter") lcm_doSearch();
  });

  document.getElementById("lcm_modal_close").addEventListener("click", lcm_closeForm);
  document.getElementById("lcm_modal_mask").addEventListener("click", e => {
    if (e.target === e.currentTarget) lcm_closeForm();
  });

  lcm_fetchList();
}

function lcm_doSearch() {
  lcm_keyword = document.getElementById("lcm_search_input").value.trim();
  lcm_page = 1;
  lcm_fetchList();
}

function lcm_resetSearch() {
  lcm_keyword = "";
  document.getElementById("lcm_search_input").value = "";
  lcm_page = 1;
  lcm_fetchList();
}

/* 拉取列表（搜索 + 分页，服务端 limit/offset + 精确计数） */
async function lcm_fetchList() {
  const tb = document.getElementById("lcm_table_body");
  tb.innerHTML = `<tr><td colspan="${lcm_cfg.columns.length + 1}" class="lcm_admin_loading">加载中…</td></tr>`;

  const where = {};
  if (lcm_keyword && lcm_cfg.searchField) {
    where[lcm_cfg.searchField] = "ilike.*" + lcm_keyword + "*";
  }
  const q = {
    select: "*",
    order: lcm_cfg.order || "id",
    limit: lcm_size,
    offset: (lcm_page - 1) * lcm_size,
    ...where
  };

  const [res, total] = await Promise.all([
    lcm_request("/" + lcm_cfg.table, { query: q }),
    lcm_fetchCount(where)
  ]);

  if (res.code !== 0) {
    tb.innerHTML = `<tr><td colspan="${lcm_cfg.columns.length + 1}" class="lcm_admin_empty">加载失败：${lcm_esc(res.message)}</td></tr>`;
    return;
  }

  lcm_list = res.data || [];
  lcm_total = total;
  lcm_renderTable();
  lcm_renderPagination();
}

function lcm_renderTable() {
  const tb = document.getElementById("lcm_table_body");
  if (!lcm_list.length) {
    tb.innerHTML = `<tr><td colspan="${lcm_cfg.columns.length + 1}" class="lcm_admin_empty">暂无数据</td></tr>`;
    return;
  }

  tb.innerHTML = lcm_list.map(row => {
    const cells = lcm_cfg.columns.map(col => {
      let v = row[col.key];
      if (col.render) v = col.render(v, row);
      else if (v === true) v = '<span class="lcm_tag lcm_tag_ok">是</span>';
      else if (v === false) v = '<span class="lcm_tag lcm_tag_no">否</span>';
      else v = lcm_esc(v);
      return `<td>${v}</td>`;
    }).join("");
    const ops = `<td class="lcm_admin_ops">
      <a class="lcm_admin_link" href="#" onclick="lcm_openFormById(${row.id})">编辑</a>
      <a class="lcm_admin_link lcm_admin_link_danger" href="#" onclick="lcm_deleteById(${row.id})">删除</a>
    </td>`;
    return `<tr>${cells}${ops}</tr>`;
  }).join("");
}

function lcm_renderPagination() {
  const totalPage = Math.max(1, Math.ceil(lcm_total / lcm_size));
  const box = document.getElementById("lcm_pagination");
  box.innerHTML = `
    <span class="lcm_page_info">共 ${lcm_total} 条 / ${totalPage} 页</span>
    <button class="lcm_page_btn" ${lcm_page <= 1 ? "disabled" : ""} onclick="lcm_gotoPage(${lcm_page - 1})">上一页</button>
    <button class="lcm_page_btn lcm_on">${lcm_page}</button>
    <button class="lcm_page_btn" ${lcm_page >= totalPage ? "disabled" : ""} onclick="lcm_gotoPage(${lcm_page + 1})">下一页</button>`;
}

function lcm_gotoPage(p) {
  lcm_page = p;
  lcm_fetchList();
}

/* ===================== 表单 ===================== */
function lcm_openFormById(id) {
  const row = lcm_list.find(r => r.id === id);
  if (row) lcm_openForm(row);
}

function lcm_openForm(row) {
  lcm_editingId = row ? row.id : null;
  document.getElementById("lcm_modal_title").textContent = row ? "编辑" : "新增";
  document.getElementById("lcm_form_body").innerHTML = lcm_cfg.fields.map(f => {
    const val = row ? row[f.key] : (f.default !== undefined ? f.default : "");
    return lcm_renderField(f, val);
  }).join("");
  document.getElementById("lcm_modal_mask").classList.add("lcm_show");
}

function lcm_renderField(f, val) {
  const req = f.required ? ' <span class="lcm_req">*</span>' : "";
  const label = `<label>${f.label}${req}</label>`;
  let input = "";

  if (f.type === "boolean") {
    input = `<select class="lcm_admin_input" id="lcm_f_${f.key}">
      <option value="true" ${val === true ? "selected" : ""}>是</option>
      <option value="false" ${val === false ? "selected" : ""}>否</option>
    </select>`;
  } else if (f.type === "select") {
    const opts = (f.options || []).map(o => {
      const ov = typeof o === "object" ? o.value : o;
      const ol = typeof o === "object" ? o.label : o;
      return `<option value="${lcm_esc(ov)}" ${String(val) === String(ov) ? "selected" : ""}>${lcm_esc(ol)}</option>`;
    }).join("");
    input = `<select class="lcm_admin_input" id="lcm_f_${f.key}">${opts}</select>`;
  } else if (f.type === "textarea") {
    input = `<textarea class="lcm_admin_input" id="lcm_f_${f.key}" rows="3">${lcm_esc(val)}</textarea>`;
  } else {
    const type = f.type === "number" ? "number" : (f.type === "password" ? "password" : "text");
    const step = f.step ? ` step="${f.step}"` : "";
    input = `<input class="lcm_admin_input" id="lcm_f_${f.key}" type="${type}"${step} value="${lcm_esc(val)}" placeholder="${lcm_esc(f.placeholder || "")}" />`;
  }

  const full = f.type === "textarea" ? " lcm_full" : "";
  return `<div class="lcm_admin_form_item${full}">${label}${input}</div>`;
}

function lcm_closeForm() {
  document.getElementById("lcm_modal_mask").classList.remove("lcm_show");
}

function lcm_collectForm() {
  const body = {};
  for (const f of lcm_cfg.fields) {
    const el = document.getElementById("lcm_f_" + f.key);
    let v = el.value;
    if (f.type === "number" || f.numeric || /_id$/.test(f.key)) {
      v = v === "" ? null : Number(v);
    } else if (f.type === "boolean") {
      v = v === "true";
    }
    if (f.required && (v === "" || v === null || v === undefined)) {
      alert("请填写：" + f.label);
      return null;
    }
    body[f.key] = v;
  }
  return body;
}

async function lcm_submitForm() {
  let body = lcm_collectForm();
  if (body === null) return;

  if (lcm_cfg.beforeSubmit) {
    body = await lcm_cfg.beforeSubmit(body, lcm_editingId);
    if (body === null) return;
  }

  if (lcm_editingId == null) {
    const res = await lcm_request("/" + lcm_cfg.table, { method: "POST", body });
    if (res.code === 0) {
      alert("新增成功");
      lcm_closeForm();
      lcm_fetchList();
    } else {
      alert("新增失败：" + res.message);
    }
  } else {
    const res = await lcm_request("/" + lcm_cfg.table, {
      method: "PATCH",
      query: { id: "eq." + lcm_editingId },
      body
    });
    if (res.code === 0) {
      alert("修改成功");
      lcm_closeForm();
      lcm_fetchList();
    } else {
      alert("修改失败：" + res.message);
    }
  }
}

async function lcm_deleteById(id) {
  if (!confirm("确认删除该条记录？此操作不可恢复。")) return;
  const res = await lcm_request("/" + lcm_cfg.table, {
    method: "DELETE",
    query: { id: "eq." + id }
  });
  if (res.code === 0) {
    alert("删除成功");
    if (lcm_list.length === 1 && lcm_page > 1) lcm_page--;
    lcm_fetchList();
  } else {
    alert("删除失败：" + res.message);
  }
}
