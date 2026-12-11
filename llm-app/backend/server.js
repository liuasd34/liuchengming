/*!
 * LLM应用设计（高级网页设计I）—— 后端服务入口
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：Express 中间层，托管前端页面、代理大模型调用、提供评论分析相关接口
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const lcm_llm = require("./lib/llm");

const app = express();
const lcm_PORT = Number(process.env.PORT || 8607);

/* ---------- 基础中间件 ---------- */
app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

/* ---------- 请求日志：便于报告中留证 ---------- */
app.use((req, res, next) => {
  if (req.path.indexOf("/api/") === 0) {
    const lcm_body = req.body && Object.keys(req.body).length ? JSON.stringify(req.body).slice(0, 800) : "{}";
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl} ${lcm_body}`);
  }
  next();
});

/* ---------- 业务路由 ---------- */
app.use("/api/ai", require("./routes/ai"));
app.use("/api/reviews", require("./routes/reviews"));
app.use("/api/stats", require("./routes/stats"));
app.use("/api/conversations", require("./routes/conversations"));

/* ---------- 健康检查 ---------- */
app.get("/api/health", (req, res) => {
  res.json({
    code: 0,
    msg: "ok",
    data: { status: "up", mode: lcm_llm.lcm_getMode(), port: lcm_PORT }
  });
});

/* ---------- 前端静态资源 ---------- */
app.use(express.static(path.join(__dirname, "..", "frontend")));

/* ---------- 404 与异常统一处理 ---------- */
app.use((req, res) => {
  res.status(404).json({ code: 404, msg: "接口不存在", data: null });
});

app.use((err, req, res, next) => {
  console.error("服务端异常：", err);
  res.json({ code: 5000, msg: "服务端异常：" + err.message, data: null });
});

app.listen(lcm_PORT, "0.0.0.0", () => {
  console.log("--------------------------------------------------");
  console.log(`  服务已启动：http://127.0.0.1:${lcm_PORT}`);
  console.log(`  运行模式：${lcm_llm.lcm_getMode() === "real" ? "真实大模型调用" : "Mock 演示模式（未配置 API Key）"}`);
  console.log("--------------------------------------------------");
});
