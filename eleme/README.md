# 饿了么移动端外卖平台（三级项目）

## 一、项目概况

本项目是《高级网页设计 I》三级项目「网站设计与实现」的课程作品，选题为 **饿了么** 外卖平台。项目实现一个移动端外卖网站的前台 + 后台管理，覆盖「商家浏览 → 菜品点餐 → 下单 → 订单管理」完整业务流程。

### 核心功能
- **前台（8 页）**：首页、商家列表、商家详情、登录、注册、个人中心、搜索结果、我的订单。
- **后台管理**：仪表盘（ECharts 图表）、商家管理、菜品管理、订单管理、用户管理（均含增删改查 + 搜索 + 分页）。
- **登录鉴权**：注册 / 登录 / token 状态保持 / 未登录拦截跳转。
- **LLM 能力**：AI 点餐推荐（调用大模型接口）。

### 项目亮点
- 前后端分离，数据驱动渲染（列表、详情通过 JSON + fetch 加载）。
- 详情页 URL 传参按 id 加载数据，一份模板对应多条数据。
- 6 个 JavaScript 交互效果 + 3 处动画（canvas / transition / animation）。
- 全部静态资源本地化，零 CDN 依赖。

## 二、技术架构

| 层 | 技术选型 |
|---|---|
| 前端 | HTML5 + CSS3（Flex/Grid）+ 原生 JavaScript（ES6+） |
| 后端 | Supabase（路径 B，BAAS） |
| 数据 | Supabase Postgres 数据库（`lcm_restaurants` / `lcm_menu_items` / `lcm_orders` / `lcm_users`） |
| 鉴权 | Supabase Auth（返回真实 JWT token） |
| 图表 | ECharts（本地引入） |
| 轮播 | Swiper（本地引入） |
| 图标 | iconfont（本地字体文件） |
| 动画 | CSS3 transition / animation + Canvas + animate.css |

### 目录结构
```
eleme/
├── index.html / list.html / detail.html / login.html / register.html
├── profile.html / search.html / orders.html
├── admin/          # 后台管理页
├── css/            # 外部样式（liuchengming.css 等）
├── js/             # 公共脚本与页面脚本
├── images/         # 本地图片素材
├── fonts/          # iconfont 字体文件
├── data/           # 本地 JSON（备用）
├── docs/           # 接口文档、数据库文档、提示词记录
├── agents.md       # 项目规则
└── README.md       # 本文件
```

## 三、本地运行步骤

> 项目为纯前端 + BAAS 架构，**无需安装任何依赖、无需构建**。

1. **克隆 / 下载源码**
   - 方式一：`git clone <仓库地址>`
   - 方式二：直接下载源码包并解压。

2. **配置 Supabase 连接**
   - 打开 `js/common.js`，确认 `lcm_API_BASE`（Supabase 项目 URL）与 `lcm_ANON_KEY`（publishable key）已正确填写。
   - 数据库已通过 `docs/liuchengming-database.md` 中的建表 SQL 重建，并含测试数据。

3. **启动页面**
   - 方式一（推荐）：用 VS Code 打开项目根目录，右键 `index.html` → 「Open with Live Server」。
   - 方式二：直接双击 `index.html` 打开（由于 fetch 需 http 协议，若数据加载失败请改用 Live Server）。

4. **访问后台**
   - 前台入口：`index.html`
   - 后台入口：`admin/index.html`（未登录将自动跳转 `admin/login.html`）

5. **接口测试**（可选）
   - 使用 Apifox / Postman 导入 `docs/liuchengming-interface.md` 中的接口进行联调。

## 四、使用说明

- **登录/注册**：进入「我的」或「下单」时，若未登录会跳转登录页。
- **点餐**：首页 → 商家列表 → 商家详情（选菜品加购物车）→ 下单 → 我的订单查看。
- **后台**：登录后台后，可对商家 / 菜品 / 订单 / 用户进行增删改查，仪表盘实时统计。

## 五、规范说明

- 命名约定、目录约定、代码风格详见 [agents.md](./agents.md)。
- 开发过程记录（提示词）见 `docs/liuchengming-prompt.md`。
- 接口文档见 `docs/liuchengming-interface.md`。
- 数据库文档见 `docs/liuchengming-database.md`。
