# agents.md —— 项目协作规则

> 本文件是「饿了么」移动端外卖平台（三级项目）的开发协作约定，
> 所有代码、命名、目录与提交必须遵守以下规则。

## 一、项目信息

| 项 | 内容 |
|---|---|
| 项目名称 | 饿了么移动端外卖平台（仿） |
| 课程 | 高级网页设计 I（三级项目） |
| 作者 | 刘城铭 |
| 学号 | 24002120607 |
| 后端路径 | 路径 B —— Supabase（BAAS） |
| 端类型 | 移动端（不要求响应式） |

## 二、命名约定（评分项：命名规范）

所有**类名、id、JS 变量、函数名、自定义属性、表名**统一以本人姓名拼音首字母 `lcm_` 开头（刘城铭 = liu cheng ming）。

### 2.1 类名与 id（CSS / HTML）
- 一律使用 `lcm_` 前缀 + 语义化小写单词，多个单词用下划线连接。
- 示例：`lcm_nav`、`lcm_card_item`、`lcm_btn_primary`、`lcm_search_input`。
- 禁止：驼峰、拼音全拼、无意义命名（如 `a1`、`box`、`div1`）。

### 2.2 JS 变量与函数
- 变量：`lcm_` 前缀 + 小驼峰，如 `lcm_userToken`、`lcm_currentPage`。
- 函数：`lcm_` 前缀 + 小驼峰动词开头，如 `lcm_fetchList()`、`lcm_renderCards()`、`lcm_checkLogin()`。
- 常量：`lcm_` 前缀 + 全大写下划线，如 `lcm_API_BASE`、`lcm_PAGE_SIZE`。

### 2.3 数据表与字段
- 数据表名：`lcm_` 前缀 + 英文复数，如 `lcm_restaurants`、`lcm_menu_items`、`lcm_orders`、`lcm_users`。
- 字段名：小写英文下划线，如 `restaurant_id`、`created_at`、`user_name`。
- 主键统一为 `id`（bigint 自增），外键命名 `{实体}_id`。
- 说明：早期 Supabase 中三张表以无前缀名（`restaurants` 等）创建，已通过 `ALTER TABLE ... RENAME` 迁移为 `lcm_` 前缀，详见数据库文档。

## 三、目录约定（评分项：目录结构）

```
eleme/
├── index.html          # 首页（一级）
├── list.html           # 商家列表页（二级）
├── detail.html         # 商家详情页（三级）
├── login.html          # 登录页
├── register.html       # 注册页
├── profile.html        # 个人中心
├── search.html         # 搜索结果页
├── orders.html         # 我的订单页
├── admin/              # 后台管理（不计入 8 页）
│   ├── login.html
│   ├── index.html      # 仪表盘
│   ├── restaurants.html
│   ├── menus.html
│   ├── orders.html
│   └── users.html
├── css/                # 外部样式
│   ├── liuchengming.css    # 全局公共样式（文件名 = 姓名全拼）
│   └── admin.css           # 后台样式
├── js/                 # 公共脚本与各页脚本
│   ├── common.js       # 公共函数（fetch 封装、鉴权、工具）
│   └── ...
├── images/             # 图片素材（全部本地，禁 CDN）
├── fonts/              # iconfont 字体文件及配套 CSS（本地）
├── data/               # 本地 JSON（仅备用/降级）
├── docs/               # 接口文档、数据库文档、提示词记录
├── agents.md           # 本文件
└── README.md           # 项目说明
```

## 四、代码风格约定

### 4.1 HTML
- 每个文件头必须包含注释（姓名 / 学号 / 时间），模板如下：

```html
<!DOCTYPE html>
<!--
  作者：刘城铭
  学号：（填写学号）
  建立时间：YYYY-MM-DD
  功能名称：XX 页面
-->
<html lang="zh-CN">
```

- `head` 中必须设置 `<meta name="viewport" content="width=device-width, initial-scale=1.0">`。
- 页面结构完整：页头 `<header>` + 主体 `<main>` + 页脚 `<footer>`。

### 4.2 CSS
- 全部使用外部 CSS，禁止内联 `<style>` 与行内 `style` 属性（个别动态样式除外）。
- 布局优先使用 **Flex / Grid**，禁止使用 `float` 布局。
- 移动端使用相对单位（`%`、`rem`、`vw`）控制宽度。
- 命名一律 `lcm_` 前缀（见 2.1）。

### 4.3 JavaScript
- 使用原生 ES6+（`let/const`、箭头函数、模板字符串、`async/await`）。
- 事件绑定使用 `addEventListener`，DOM 操作使用 `querySelector` / `classList` / `innerHTML` / `dataset`。
- 数据请求统一走 `fetch`，响应统一解析 `{ code, message, data }` 结构。

### 4.4 禁止事项（评分项：资源方案 / 常见错误）
- ❌ 禁止使用 Vue、React、jQuery、Bootstrap 及任何 UI 组件库 / CSS 框架。
- ❌ 禁止通过 CDN 在线引入任何资源（图片、图标、字体、库全部本地）。
- ❌ 禁止使用带文字的截图充当页面图片（文字一律用 HTML + CSS 实现）。
- ❌ 禁止汉字文件名 / 目录名。

## 五、允许使用的库（全部本地引入）

| 库 | 用途 |
|---|---|
| Swiper | 首页轮播图 |
| ECharts | 后台仪表盘图表 |
| animate.css | 入场动画 |
| iconfont（本地字体文件） | 自定义图标（≥3 处） |

## 六、Git 提交约定

- 提交信息使用 Conventional Commits 前缀：`feat` / `fix` / `docs` / `style` / `refactor` / `test` / `chore`。
- 每完成一个功能提交一次，禁止一次性 push，提交次数 ≥ 3 次。
- 提交信息示例：`feat: 完成首页轮播图与商家推荐列表`、`fix: 修复详情页 URL 传参取 id 失败问题`。
- `.gitignore` 中排除 `node_modules/`、`.env`、`*.zip` 等无关文件。

## 七、接口与数据约定

- 后端采用 Supabase（路径 B），前端通过 `fetch` 直连 REST API。
- 所有接口响应统一为 `{ "code": 0, "message": "ok", "data": {...} }`。
- 登录成功后 token 存入 `localStorage`，后续请求在请求头携带。
- 未登录（401）统一拦截并跳转登录页。
- 接口清单与文档见 `docs/liuchengming-interface.md`。
