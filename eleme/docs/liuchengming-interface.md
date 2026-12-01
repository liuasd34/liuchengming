# 接口文档（饿了么三级项目）

> 后端：Supabase（路径 B）　统一 Base URL：`https://xpymkfagyutuuqhyclho.supabase.co`
> REST 根路径：`{BASE}/rest/v1`
> 鉴权：`apikey` + `Authorization: Bearer {publishable_key}`（匿名只读）；
> 写操作（后台增删改）需登录 token 或 `service_role`。

## 一、统一响应格式

所有接口经前端 `js/common.js` 统一封装后，返回如下结构：

```json
{ "code": 0, "message": "ok", "data": { } }
{ "code": 401, "message": "未登录", "data": null }
{ "code": 500, "message": "服务器错误", "data": null }
```

| 字段 | 类型 | 说明 |
|---|---|---|
| code | int | 0 成功；401 未登录；500 失败 |
| message | string | 状态描述 |
| data | any | 业务数据（列表 / 对象 / null） |

## 二、接口清单

### 1. 商家列表（含搜索 / 分类 / 分页）

| 项 | 值 |
|---|---|
| 方法 | GET |
| 路径 | `/rest/v1/lcm_restaurants` |
| 参数 | `select=*`、`name=ilike.*{kw}*`（搜索）、`category=eq.{cat}`（分类）、`order=rating.desc`、`limit`、`offset` |

请求示例：

```
GET /rest/v1/lcm_restaurants?select=*&name=ilike.*汉堡*&order=rating.desc&limit=10&offset=0
```

响应示例（data 为数组）：

```json
{
  "code": 0, "message": "ok",
  "data": [
    { "id": 2, "name": "麦当劳·人民路店", "category": "汉堡披萨", "rating": 4.8,
      "delivery_fee": 5.00, "min_order": 20.00, "delivery_minutes": 30, "is_open": true }
  ]
}
```

### 2. 商家详情

| 项 | 值 |
|---|---|
| 方法 | GET |
| 路径 | `/rest/v1/lcm_restaurants` |
| 参数 | `id=eq.{id}` |

```
GET /rest/v1/lcm_restaurants?id=eq.3
```

响应示例：

```json
{
  "code": 0, "message": "ok",
  "data": { "id": 3, "name": "喜茶·万象城店", "category": "奶茶甜点", "rating": 4.9,
            "delivery_fee": 3.00, "min_order": 20.00, "delivery_minutes": 35,
            "is_open": true, "notice": "多肉葡萄第二杯半价" }
}
```

### 3. 菜品列表（按商家）

| 项 | 值 |
|---|---|
| 方法 | GET |
| 路径 | `/rest/v1/lcm_menu_items` |
| 参数 | `restaurant_id=eq.{id}`、`order=monthly_sales.desc` |

```
GET /rest/v1/lcm_menu_items?restaurant_id=eq.3&order=monthly_sales.desc
```

响应示例：

```json
{
  "code": 0, "message": "ok",
  "data": [
    { "id": 5, "restaurant_id": 3, "name": "多肉葡萄", "price": 22.00,
      "monthly_sales": 15600, "category": "饮品", "is_spicy": false }
  ]
}
```

### 4. 全局搜索

| 项 | 值 |
|---|---|
| 方法 | GET |
| 路径 | `/rest/v1/lcm_restaurants` |
| 参数 | `name=ilike.*{kw}*`（商家名）或对 `lcm_menu_items.name` 搜索 |

```
GET /rest/v1/lcm_restaurants?name=ilike.*咖啡*
GET /rest/v1/lcm_menu_items?name=ilike.*拿铁*
```

### 5. 用户注册

| 项 | 值 |
|---|---|
| 方法 | POST |
| 路径 | `/rest/v1/lcm_users` |
| 参数 | body: `{ username, password_hash, salt, phone, address }` |

```
POST /rest/v1/lcm_users
Content-Type: application/json
{ "username": "zhangsan", "password_hash": "a665...", "salt": "lcm_salt", "phone": "13800000000" }
```

响应示例：

```json
{ "code": 0, "message": "注册成功", "data": { "id": 3, "username": "zhangsan" } }
```

### 6. 用户登录

| 项 | 值 |
|---|---|
| 方法 | GET |
| 路径 | `/rest/v1/lcm_users` |
| 参数 | `username=eq.{username}`（取回密码哈希与盐，前端比对后签发 token） |

```
GET /rest/v1/lcm_users?select=id,username,password_hash,salt&username=eq.admin
```

响应示例：

```json
{ "code": 0, "message": "ok", "data": { "id": 1, "username": "admin", "password_hash": "a665...", "salt": "lcm_salt" } }
```

### 7. 下单

| 项 | 值 |
|---|---|
| 方法 | POST |
| 路径 | `/rest/v1/lcm_orders` |
| 参数 | body: `{ order_no, restaurant_id, user_id, user_name, items_summary, total_amount, status, address }` |

```
POST /rest/v1/lcm_orders
{ "order_no": "EL20261201001", "restaurant_id": 2, "user_id": "1", "user_name": "admin",
  "items_summary": "巨无霸汉堡套餐 x1", "total_amount": 25.50, "status": "paid", "address": "大连市高新区" }
```

响应示例：

```json
{ "code": 0, "message": "下单成功", "data": { "id": 4, "order_no": "EL20261201001" } }
```

### 8. 我的订单

| 项 | 值 |
|---|---|
| 方法 | GET |
| 路径 | `/rest/v1/lcm_orders` |
| 参数 | `user_id=eq.{id}`、`order=created_at.desc` |

```
GET /rest/v1/lcm_orders?user_id=eq.1&order=created_at.desc
```

### 9. 后台实体 CRUD（商家 / 菜品 / 订单 / 用户通用）

> 每实体均支持 列表（含搜索 / 分页）、新增、修改、删除；写操作需登录 token。

| 操作 | 方法 | 路径示例 | 说明 |
|---|---|---|---|
| 列表+搜索+分页 | GET | `/rest/v1/lcm_restaurants?name=ilike.*x*&limit=10&offset=0` | 前端分页 |
| 新增 | POST | `/rest/v1/lcm_restaurants` | body 为实体字段 |
| 修改 | PATCH | `/rest/v1/lcm_restaurants?id=eq.3` | 局部更新 |
| 删除 | DELETE | `/rest/v1/lcm_restaurants?id=eq.3` | 删除单条 |

### 10. 统计（仪表盘）

| 项 | 值 |
|---|---|
| 方法 | GET |
| 路径 | `/rest/v1/lcm_restaurants`（携带 `Prefer: count=exact` + `Range` 头） |
| 说明 | 前端按 `category` 聚合计数，或调用 RPC 函数 `lcm_stat_overview()` |

```
GET /rest/v1/lcm_restaurants?select=category
Headers: Prefer: count=exact, Range: 0-0
```

响应示例（data 为分类统计，由前端聚合）：

```json
{
  "code": 0, "message": "ok",
  "data": {
    "restaurant_total": 8,
    "menu_total": 8,
    "order_total": 3,
    "user_total": 2,
    "category_dist": [ { "category": "快餐简餐", "count": 3 }, { "category": "汉堡披萨", "count": 2 } ]
  }
}
```

## 三、鉴权说明

- 登录成功后，前端签发 token（`crypto.randomUUID()`）并写入 `localStorage` 的 `lcm_token`。
- 后台管理页加载时校验 `lcm_token`，无 token 自动跳转 `admin/login.html`。
- 写操作接口要求携带登录态；未登录（401）由 `common.js` 统一拦截并跳转登录页。
