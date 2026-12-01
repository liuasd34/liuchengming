/*!
 * 饿了么三级项目 —— 本地图片映射 images.js
 * 作者：刘城铭
 * 学号：24002120607
 * 建立时间：2026-12-01
 * 使用大模型：是（图片由 AI 生成后保存到本地 images 目录）
 * 功能：按商家/菜品名称关键词匹配本地图片，未匹配时返回空字符串由页面降级为图标
 */

/* 商家图片规则：关键词 → 本地图片路径（顺序匹配，建议具体在前） */
const lcm_shopImageRules = [
  ["沙县", "images/shops/shaxian.jpg"],
  ["麦当劳", "images/shops/burger.jpg"],
  ["汉堡", "images/shops/burger.jpg"],
  ["喜茶", "images/shops/teadrink.jpg"],
  ["奶茶", "images/shops/teadrink.jpg"],
  ["川湘", "images/shops/sichuan.jpg"],
  ["海底捞", "images/shops/hotpot.jpg"],
  ["火锅", "images/shops/hotpot.jpg"],
  ["烧烤", "images/shops/bbq.jpg"],
  ["便利", "images/shops/convenience.jpg"],
  ["日式", "images/shops/sushi.jpg"],
  ["寿司", "images/shops/sushi.jpg"]
];

/* 菜品图片规则：关键词 → 本地图片路径 */
const lcm_menuImageRules = [
  ["汉堡", "images/menus/bigmac.jpg"],
  ["鸡翅", "images/menus/wings.jpg"],
  ["葡萄", "images/menus/grape-tea.jpg"],
  ["麻婆豆腐", "images/menus/mapo-tofu.jpg"],
  ["羊肉串", "images/menus/lamb-skewers.jpg"],
  ["番茄锅", "images/menus/tomato-hotpot.jpg"],
  ["拌面", "images/menus/noodles.jpg"],
  ["三文鱼", "images/menus/salmon.jpg"]
];

/**
 * 按名称匹配本地图片
 * @param {Array} rules 规则表
 * @param {string} name 商家或菜品名称
 * @returns {string} 图片相对路径，未匹配返回 ""
 */
function lcm_matchImage(rules, name) {
  if (!name) return "";
  for (const [kw, path] of rules) {
    if (name.indexOf(kw) !== -1) return path;
  }
  return "";
}

/** 获取商家图片路径 */
function lcm_getShopImage(name) {
  return lcm_matchImage(lcm_shopImageRules, name);
}

/** 获取菜品图片路径 */
function lcm_getMenuImage(name) {
  return lcm_matchImage(lcm_menuImageRules, name);
}

/**
 * 渲染图片或降级文字图标
 * @param {string} imgPath 图片路径（可能为空）
 * @param {string} alt 替代文字
 * @param {string} fallback 无图时的文字图标
 */
function lcm_renderPic(imgPath, alt, fallback) {
  return imgPath
    ? `<img class="lcm_img_fill" src="${imgPath}" alt="${alt}">`
    : fallback;
}
