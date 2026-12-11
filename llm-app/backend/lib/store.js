/*!
 * 数据存储模块 store.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：以本地 JSON 文件实现会话、消息、分析记录持久化
 *       表结构与 MySQL 版一致，详见 backend/liuchengming_database.md
 */
const fs = require("fs");
const path = require("path");

const lcm_DATA_DIR = path.join(__dirname, "..", "data");

/** 读取集合（文件不存在时返回默认值） */
function lcm_read(lcm_name, lcm_def) {
  try {
    const lcm_txt = fs.readFileSync(path.join(lcm_DATA_DIR, lcm_name + ".json"), "utf8");
    return JSON.parse(lcm_txt);
  } catch (e) {
    return lcm_def;
  }
}

/** 写入集合 */
function lcm_write(lcm_name, lcm_rows) {
  fs.mkdirSync(lcm_DATA_DIR, { recursive: true });
  fs.writeFileSync(path.join(lcm_DATA_DIR, lcm_name + ".json"), JSON.stringify(lcm_rows, null, 2), "utf8");
}

/** 自增主键 */
function lcm_nextId(lcm_rows) {
  return lcm_rows.reduce((max, row) => Math.max(max, Number(row.id) || 0), 0) + 1;
}

/** 列表查询，支持关键字、字段过滤与分页 */
function lcm_list(lcm_name, lcm_opt = {}) {
  let lcm_rows = lcm_read(lcm_name, []);
  const { keyword, field, value, page = 1, size = 10 } = lcm_opt;

  if (field && value) {
    lcm_rows = lcm_rows.filter((row) => String(row[field]) === String(value));
  }
  if (keyword) {
    const lcm_kw = String(keyword).toLowerCase();
    lcm_rows = lcm_rows.filter((row) => JSON.stringify(row).toLowerCase().indexOf(lcm_kw) !== -1);
  }

  lcm_rows = lcm_rows.slice().sort((a, b) => (b.id || 0) - (a.id || 0));
  const lcm_total = lcm_rows.length;
  const lcm_start = (Math.max(1, Number(page)) - 1) * Number(size);

  return {
    list: lcm_rows.slice(lcm_start, lcm_start + Number(size)),
    total: lcm_total,
    page: Number(page),
    size: Number(size),
    total_pages: Math.max(1, Math.ceil(lcm_total / Number(size)))
  };
}

/** 新增一条记录 */
function lcm_insert(lcm_name, lcm_row) {
  const lcm_rows = lcm_read(lcm_name, []);
  const lcm_item = {
    id: lcm_nextId(lcm_rows),
    ...lcm_row,
    created_at: new Date().toISOString()
  };
  lcm_rows.push(lcm_item);
  lcm_write(lcm_name, lcm_rows);
  return lcm_item;
}

/** 按 id 查询 */
function lcm_findById(lcm_name, lcm_id) {
  return lcm_read(lcm_name, []).find((row) => Number(row.id) === Number(lcm_id)) || null;
}

/** 按 id 删除 */
function lcm_removeById(lcm_name, lcm_id) {
  const lcm_rows = lcm_read(lcm_name, []);
  const lcm_rest = lcm_rows.filter((row) => Number(row.id) !== Number(lcm_id));
  lcm_write(lcm_name, lcm_rest);
  return lcm_rest.length !== lcm_rows.length;
}

/** 按条件批量查询（不分页） */
function lcm_all(lcm_name) {
  return lcm_read(lcm_name, []);
}

module.exports = { lcm_list, lcm_insert, lcm_findById, lcm_removeById, lcm_all, lcm_write, lcm_read };
