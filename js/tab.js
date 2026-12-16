/*!
 * 可复用选项卡组件 tab.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：为 class="tab-item" 的容器提供选项卡切换，多个页面复用
 * 用法：结构为 .tab-box > .tab-nav > .tab-btn[data-tab] + .tab-pane[data-pane]
 */
(function () {
  function lcm_initTabs(lcm_box) {
    var lcm_btns = lcm_box.querySelectorAll(".tab-btn");
    var lcm_panes = lcm_box.querySelectorAll(".tab-pane");

    lcm_btns.forEach(function (lcm_btn) {
      lcm_btn.addEventListener("click", function () {
        var lcm_key = lcm_btn.getAttribute("data-tab");

        lcm_btns.forEach(function (b) {
          b.classList.toggle("active", b === lcm_btn);
        });
        lcm_panes.forEach(function (p) {
          p.classList.toggle("active", p.getAttribute("data-pane") === lcm_key);
        });
      });
    });
  }

  document.querySelectorAll(".tab-box").forEach(lcm_initTabs);
})();
