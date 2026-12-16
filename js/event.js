/*!
 * 事件冒泡与捕获演示 event.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：切换捕获/冒泡监听，按真实触发顺序输出日志
 */
(function () {
  var lcm_boxes = ["outer", "middle", "inner"].map(function (lcm_key) {
    return { name: lcm_key, el: document.getElementById("box-" + lcm_key) };
  });
  var lcm_log = document.getElementById("log");
  var lcm_btnBubble = document.getElementById("btn-bubble");
  var lcm_btnCapture = document.getElementById("btn-capture");
  var lcm_btnClear = document.getElementById("btn-clear");

  var lcm_capture = false;
  var lcm_bound = []; // 记录已绑定的监听，切换模式时移除

  function lcm_write(lcm_name, lcm_phase) {
    var lcm_time = new Date().toLocaleTimeString("zh-CN", { hour12: false });
    var lcm_row = document.createElement("div");
    var lcm_cls = lcm_phase === "捕获" ? "cap" : "bub";
    lcm_row.innerHTML = '<span class="t">' + lcm_time + "</span>" +
      '<span class="' + lcm_cls + '">[' + lcm_phase + "]</span> " + lcm_name;
    lcm_log.appendChild(lcm_row);
    lcm_log.scrollTop = lcm_log.scrollHeight;
  }

  function lcm_rebind() {
    // 先移除上一次的监听，避免重复触发
    lcm_bound.forEach(function (lcm_item) {
      lcm_item.el.removeEventListener("click", lcm_item.fn, lcm_item.cap);
    });
    lcm_bound = [];

    lcm_boxes.forEach(function (lcm_item) {
      var lcm_fn = function () {
        lcm_write(lcm_item.name, lcm_capture ? "捕获" : "冒泡");
      };
      lcm_item.el.addEventListener("click", lcm_fn, lcm_capture);
      lcm_bound.push({ el: lcm_item.el, fn: lcm_fn, cap: lcm_capture });
    });
  }

  function lcm_switchMode(lcm_isCapture) {
    lcm_capture = lcm_isCapture;
    lcm_btnBubble.classList.toggle("on", !lcm_isCapture);
    lcm_btnCapture.classList.toggle("on", lcm_isCapture);
    lcm_rebind();
  }

  lcm_btnBubble.addEventListener("click", function () { lcm_switchMode(false); });
  lcm_btnCapture.addEventListener("click", function () { lcm_switchMode(true); });
  lcm_btnClear.addEventListener("click", function () { lcm_log.innerHTML = ""; });

  lcm_rebind();
})();
