/*!
 * 结构化结果校验模块 validate.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：对模型返回的 JSON 做字段、类型、取值校验，不信任模型输出
 */

const lcm_SENTIMENTS = ["positive", "neutral", "negative"];

/**
 * 校验情感分析结果
 * @param {any} lcm_obj 模型返回并解析后的对象
 * @returns {{ok:boolean, errors:string[], value:object|null}}
 */
function lcm_validateAnalysis(lcm_obj) {
  const lcm_errors = [];

  if (!lcm_obj || typeof lcm_obj !== "object" || Array.isArray(lcm_obj)) {
    return { ok: false, errors: ["返回内容不是 JSON 对象"], value: null };
  }

  // sentiment 取值校验
  const lcm_sentiment = String(lcm_obj.sentiment || "").toLowerCase();
  if (lcm_SENTIMENTS.indexOf(lcm_sentiment) === -1) {
    lcm_errors.push("sentiment 必须是 positive / neutral / negative");
  }

  // confidence 数值校验并归一化
  let lcm_confidence = Number(lcm_obj.confidence);
  if (isNaN(lcm_confidence)) {
    lcm_errors.push("confidence 必须是数字");
    lcm_confidence = 0;
  }
  if (lcm_confidence > 1 && lcm_confidence <= 100) lcm_confidence = lcm_confidence / 100;
  if (lcm_confidence < 0) lcm_confidence = 0;
  if (lcm_confidence > 1) lcm_confidence = 1;

  // aspects 数组校验
  let lcm_aspects = lcm_obj.aspects;
  if (!Array.isArray(lcm_aspects)) {
    lcm_errors.push("aspects 必须是数组");
    lcm_aspects = [];
  }
  lcm_aspects = lcm_aspects.map((x) => String(x).trim()).filter(Boolean).slice(0, 8);

  // entities 对象数组校验
  let lcm_entities = lcm_obj.entities;
  if (!Array.isArray(lcm_entities)) {
    lcm_errors.push("entities 必须是数组");
    lcm_entities = [];
  }
  lcm_entities = lcm_entities
    .filter((x) => x && typeof x === "object")
    .map((x) => ({ name: String(x.name || "").trim(), type: String(x.type || "other").trim() || "other" }))
    .filter((x) => x.name)
    .slice(0, 8);

  // summary 字符串校验
  const lcm_summary = String(lcm_obj.summary || "").trim();
  if (!lcm_summary) lcm_errors.push("summary 不能为空");

  // need_review 布尔校验
  const lcm_needReview = lcm_obj.need_review === true || lcm_obj.need_review === "true";

  if (lcm_errors.length) {
    return { ok: false, errors: lcm_errors, value: null };
  }

  return {
    ok: true,
    errors: [],
    value: {
      sentiment: lcm_sentiment,
      confidence: Number(lcm_confidence.toFixed(2)),
      aspects: lcm_aspects,
      entities: lcm_entities,
      summary: lcm_summary,
      need_review: lcm_needReview || lcm_confidence < 0.6
    }
  };
}

module.exports = { lcm_validateAnalysis, lcm_SENTIMENTS };
