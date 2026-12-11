/*!
 * 智能对话脚本 chat.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：会话切换、多轮消息发送、历史消息回显
 */

let lcm_convId = null;
let lcm_context = []; // 发送给模型的历史消息（role/content）

const lcm_box = document.getElementById("lcm_chat_box");
const lcm_input = document.getElementById("lcm_chat_input");
const lcm_sendBtn = document.getElementById("lcm_send_btn");
const lcm_select = document.getElementById("lcm_conv_select");
const lcm_hint = document.getElementById("lcm_chat_hint");

/* ---------- 气泡 ---------- */
function lcm_appendMsg(lcm_role, lcm_text) {
  const lcm_emptyEl = lcm_box.querySelector(".lcm_empty");
  if (lcm_emptyEl) lcm_emptyEl.remove();

  const lcm_wrap = document.createElement("div");
  lcm_wrap.className = "lcm_msg " + (lcm_role === "user" ? "lcm_user" : "lcm_ai");
  const lcm_bubble = document.createElement("div");
  lcm_bubble.className = "lcm_bubble";
  lcm_bubble.textContent = lcm_text;
  lcm_wrap.appendChild(lcm_bubble);
  lcm_box.appendChild(lcm_wrap);
  lcm_box.scrollTop = lcm_box.scrollHeight;
}

/* ---------- 会话列表 ---------- */
async function lcm_loadConversations() {
  const lcm_res = await lcm_api("/api/conversations?page=1&size=30");
  if (lcm_res.code !== 0) return;

  const lcm_rows = lcm_res.data.list || [];
  lcm_select.innerHTML = '<option value="">新对话</option>' + lcm_rows.map((c) =>
    `<option value="${c.id}">#${c.id} ${lcm_escape(c.title)}</option>`).join("");
}

/* ---------- 切换会话 ---------- */
lcm_select.addEventListener("change", async () => {
  const lcm_val = lcm_select.value;
  lcm_box.innerHTML = "";
  lcm_context = [];

  if (!lcm_val) {
    lcm_convId = null;
    lcm_hint.textContent = "当前会话：新对话";
    lcm_box.innerHTML = '<div class="lcm_empty">发送第一条消息开始对话</div>';
    return;
  }

  lcm_convId = Number(lcm_val);
  lcm_hint.textContent = "当前会话：#" + lcm_convId;

  const lcm_res = await lcm_api("/api/conversations/" + lcm_convId + "/messages");
  if (lcm_res.code !== 0) return;

  (lcm_res.data.list || []).forEach((m) => {
    lcm_appendMsg(m.role === "user" ? "user" : "ai", m.content);
    if (m.role === "user" || m.role === "assistant") {
      lcm_context.push({ role: m.role, content: m.content });
    }
  });
});

/* ---------- 新建对话 ---------- */
document.getElementById("lcm_new_btn").addEventListener("click", () => {
  lcm_convId = null;
  lcm_context = [];
  lcm_select.value = "";
  lcm_box.innerHTML = '<div class="lcm_empty">发送第一条消息开始对话</div>';
  lcm_hint.textContent = "当前会话：新对话";
  lcm_input.focus();
});

/* ---------- 发送 ---------- */
async function lcm_send() {
  const lcm_text = lcm_input.value.trim();
  if (!lcm_text) {
    lcm_toast("请输入内容");
    return;
  }

  lcm_appendMsg("user", lcm_text);
  lcm_context.push({ role: "user", content: lcm_text });
  lcm_input.value = "";
  lcm_sendBtn.disabled = true;
  lcm_hint.textContent = "模型生成中……";

  try {
    const lcm_res = await lcm_api("/api/ai/chat", {
      method: "POST",
      body: {
        conversation_id: lcm_convId,
        text: lcm_text,
        messages: lcm_context.slice(-10)
      }
    });

    if (lcm_res.code !== 0) {
      lcm_appendMsg("ai", "调用失败：" + lcm_res.msg);
      return;
    }

    lcm_convId = lcm_res.data.conversation_id;
    lcm_appendMsg("ai", lcm_res.data.reply);
    lcm_context.push({ role: "assistant", content: lcm_res.data.reply });
    lcm_hint.textContent = "当前会话：#" + lcm_convId + "（" + lcm_res.data.mode + "）";
    lcm_loadConversations();
  } catch (e) {
    console.error(e);
    lcm_appendMsg("ai", "网络异常：" + e.message);
  } finally {
    lcm_sendBtn.disabled = false;
  }
}

lcm_sendBtn.addEventListener("click", lcm_send);

lcm_input.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter" && !ev.shiftKey) {
    ev.preventDefault();
    lcm_send();
  }
});

lcm_loadMode();
lcm_loadConversations();
