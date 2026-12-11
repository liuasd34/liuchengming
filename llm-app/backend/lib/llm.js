/*!
 * 大模型调用模块 llm.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：封装 chat/completions 调用、系统提示词、JSON 解析与失败重试；
 *       未配置 API Key 时自动切换本地 Mock 规则引擎，保证可演示
 */
const lcm_validate = require("./validate");

const lcm_BASE_URL = (process.env.LLM_BASE_URL || "https://api.siliconflow.cn/v1").replace(/\/+$/, "");
const lcm_MODEL = process.env.LLM_MODEL || "deepseek-ai/DeepSeek-V4-Flash";
const lcm_API_KEY = (process.env.LLM_API_KEY || "").trim();
const lcm_TIMEOUT = Number(process.env.LLM_TIMEOUT || 40000);

/** 当前运行模式：real 真实调用 / mock 演示 */
function lcm_getMode() {
  return lcm_API_KEY && lcm_API_KEY.indexOf("请填写") === -1 ? "real" : "mock";
}

/* ---------- 系统提示词（角色 / 任务 / 约束 / 输出格式 / 少样本） ---------- */
const lcm_SYSTEM_PROMPT = `你是一名餐饮外卖平台的评论分析助手，负责把用户评论转换为结构化 JSON。

【任务】
阅读用户给出的外卖评论，判断情感倾向，抽取评论涉及的评价维度与实体，并给出一句话摘要。

【约束】
1. 只输出 JSON，不要输出解释、不要使用 Markdown 代码块。
2. sentiment 只能是 positive、neutral、negative 三者之一。
3. confidence 为 0 到 1 之间的数字，低于 0.6 时 need_review 必须为 true。
4. aspects 最多 5 个，从「口味、配送、包装、价格、服务、卫生」中选择，也可使用其他简短中文词。
5. entities 中 type 只能取 brand、dish、rider、shop、other。
6. 无法判断时 sentiment 取 neutral，confidence 不超过 0.5。

【输出格式】
{"sentiment":"positive","confidence":0.93,"aspects":["物流","包装","口味"],"entities":[{"name":"某某品牌","type":"brand"}],"summary":"整体满意，物流较慢。","need_review":false}

【示例】
用户：这家麻辣烫味道很足，就是送得太慢了，汤还洒了一点。
助手：{"sentiment":"neutral","confidence":0.72,"aspects":["口味","配送","包装"],"entities":[{"name":"麻辣烫","type":"dish"}],"summary":"口味满意但配送慢、包装有洒漏。","need_review":false}`;

/* ---------- 基础 HTTP 调用 ---------- */
async function lcm_callModel(lcm_messages, lcm_opt = {}) {
  const lcm_ctrl = new AbortController();
  const lcm_timer = setTimeout(() => lcm_ctrl.abort(), lcm_TIMEOUT);

  try {
    const lcm_resp = await fetch(lcm_BASE_URL + "/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + lcm_API_KEY
      },
      body: JSON.stringify({
        model: lcm_MODEL,
        messages: lcm_messages,
        temperature: lcm_opt.temperature === undefined ? 0.2 : lcm_opt.temperature,
        max_tokens: lcm_opt.max_tokens || 800,
        stream: false
      }),
      signal: lcm_ctrl.signal
    });

    const lcm_text = await lcm_resp.text();
    if (!lcm_resp.ok) {
      throw new Error(`模型接口返回 ${lcm_resp.status}：${lcm_text.slice(0, 200)}`);
    }

    const lcm_json = JSON.parse(lcm_text);
    const lcm_content = lcm_json.choices && lcm_json.choices[0] && lcm_json.choices[0].message
      ? lcm_json.choices[0].message.content
      : "";

    console.log("【发送给LLM的提示词】", JSON.stringify(lcm_messages).slice(0, 1200));
    console.log("【LLM返回内容】", String(lcm_content).slice(0, 1200));

    return { content: lcm_content, usage: lcm_json.usage || null };
  } finally {
    clearTimeout(lcm_timer);
  }
}

/* ---------- 从模型输出中提取 JSON ---------- */
function lcm_extractJson(lcm_content) {
  let lcm_str = String(lcm_content || "").trim();
  // 去掉 ```json ... ``` 包裹
  lcm_str = lcm_str.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  // 截取第一个 { 到最后一个 }
  const lcm_start = lcm_str.indexOf("{");
  const lcm_end = lcm_str.lastIndexOf("}");
  if (lcm_start === -1 || lcm_end === -1) throw new Error("模型输出中没有 JSON 对象");
  return JSON.parse(lcm_str.slice(lcm_start, lcm_end + 1));
}

/* ---------- Mock 规则引擎（无 Key 时使用） ---------- */
function lcm_mockAnalyze(lcm_text) {
  const lcm_t = String(lcm_text || "");
  const lcm_posWords = ["好吃", "满意", "很快", "不错", "推荐", "新鲜", "实惠", "喜欢", "赞", "干净", "很足", "香", "完好", "及时", "划算"];
  const lcm_negWords = ["难吃", "太慢", "差评", "洒了", "冷", "贵", "脏", "缺", "少", "投诉", "失望", "不新鲜", "凉", "硬", "超时"];

  const lcm_pos = lcm_posWords.filter((w) => lcm_t.indexOf(w) !== -1);
  const lcm_neg = lcm_negWords.filter((w) => lcm_t.indexOf(w) !== -1);

  // 正负同时出现视为中性（褒贬混合）
  let lcm_sentiment = "neutral";
  if (lcm_pos.length && !lcm_neg.length) lcm_sentiment = "positive";
  if (lcm_neg.length && !lcm_pos.length) lcm_sentiment = "negative";

  const lcm_aspectMap = {
    口味: ["好吃", "难吃", "味道", "口感", "新鲜", "咸", "淡", "辣"],
    配送: ["送", "配送", "骑手", "速度", "慢", "很快", "超时"],
    包装: ["包装", "洒", "漏", "袋子", "盒"],
    价格: ["贵", "便宜", "实惠", "价格", "性价比"],
    服务: ["服务", "态度", "客服", "投诉"],
    卫生: ["干净", "脏", "卫生", "异物"]
  };
  const lcm_aspects = [];
  Object.keys(lcm_aspectMap).forEach((lcm_key) => {
    if (lcm_aspectMap[lcm_key].some((w) => lcm_t.indexOf(w) !== -1)) lcm_aspects.push(lcm_key);
  });

  const lcm_hit = lcm_pos.length + lcm_neg.length;
  const lcm_conf = lcm_hit >= 2 ? 0.86 : (lcm_hit === 1 ? 0.7 : 0.45);

  return {
    sentiment: lcm_sentiment,
    confidence: lcm_conf,
    aspects: lcm_aspects.slice(0, 5),
    entities: [],
    summary: lcm_t.length > 32 ? lcm_t.slice(0, 32) + "……" : lcm_t,
    need_review: lcm_conf < 0.6
  };
}

/* ---------- 评论分析：真实调用 + 校验 + 重试 + 兜底 ---------- */
async function lcm_analyzeReview(lcm_text) {
  if (lcm_getMode() === "mock") {
    // 演示模式下同样打印「将要发送的提示词」，便于报告中留证
    console.log("【发送给LLM的提示词】", JSON.stringify([
      { role: "system", content: lcm_SYSTEM_PROMPT },
      { role: "user", content: lcm_text }
    ]).slice(0, 1200));
    const lcm_mockValue = lcm_mockAnalyze(lcm_text);
    console.log("【Mock模式返回】", JSON.stringify(lcm_mockValue));
    return { value: lcm_mockValue, mode: "mock", raw: "", attempts: 0 };
  }

  const lcm_messages = [
    { role: "system", content: lcm_SYSTEM_PROMPT },
    { role: "user", content: lcm_text }
  ];

  let lcm_raw = "";
  for (let lcm_attempt = 1; lcm_attempt <= 2; lcm_attempt++) {
    const lcm_res = await lcm_callModel(lcm_messages, { temperature: lcm_attempt === 1 ? 0.2 : 0 });
    lcm_raw = lcm_res.content;

    try {
      const lcm_obj = lcm_extractJson(lcm_raw);
      const lcm_check = lcm_validate.lcm_validateAnalysis(lcm_obj);
      if (lcm_check.ok) {
        return { value: lcm_check.value, mode: "real", raw: lcm_raw, attempts: lcm_attempt };
      }
      console.warn("第 " + lcm_attempt + " 次校验失败：", lcm_check.errors);
      if (lcm_attempt === 1) {
        lcm_messages.push({ role: "assistant", content: lcm_raw });
        lcm_messages.push({ role: "user", content: "上面的 JSON 不符合约定：" + lcm_check.errors.join("；") + "。请严格按格式只输出 JSON。" });
      }
    } catch (e) {
      console.warn("第 " + lcm_attempt + " 次解析失败：", e.message);
      if (lcm_attempt === 1) {
        lcm_messages.push({ role: "user", content: "只输出一个合法 JSON 对象，不要任何多余文字。" });
      }
    }
  }

  // 两次都失败：兜底，保证接口不崩
  return { value: lcm_mockAnalyze(lcm_text), mode: "fallback", raw: lcm_raw, attempts: 2 };
}

/* ---------- 多轮对话 ---------- */
async function lcm_chat(lcm_messages) {
  if (lcm_getMode() === "mock") {
    const lcm_last = lcm_messages.filter((m) => m.role === "user").pop();
    return {
      content: "（Mock 模式）我已收到你的问题：" + (lcm_last ? lcm_last.content : "") +
        "\n配置 backend/.env 中的 LLM_API_KEY 后即可获得真实大模型回答。",
      usage: null,
      mode: "mock"
    };
  }
  const lcm_res = await lcm_callModel(lcm_messages, { temperature: 0.7, max_tokens: 1000 });
  return { content: lcm_res.content, usage: lcm_res.usage, mode: "real" };
}

module.exports = {
  lcm_getMode,
  lcm_analyzeReview,
  lcm_chat,
  lcm_modelName: lcm_MODEL,
  lcm_baseUrl: lcm_BASE_URL,
  lcm_systemPrompt: lcm_SYSTEM_PROMPT
};
