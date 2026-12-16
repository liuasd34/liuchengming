/*!
 * 诗词卡片脚本 poem.js
 * 作者：刘城铭
 * 学号：24002120607
 * 功能：请求本地 3004 端口接口，失败时降级内置数据；支持搜索与标题长度排序
 */
(function () {
  var lcm_GRADIENTS = [
    "linear-gradient(135deg,#7f9cf5,#5a67d8)",
    "linear-gradient(135deg,#f6ad55,#dd6b20)",
    "linear-gradient(135deg,#68d391,#2f855a)",
    "linear-gradient(135deg,#b794f4,#6b46c1)",
    "linear-gradient(135deg,#4fd1c5,#2c7a7b)",
    "linear-gradient(135deg,#fc8181,#c53030)",
    "linear-gradient(135deg,#63b3ed,#2b6cb0)",
    "linear-gradient(135deg,#d6bcfa,#805ad5)"
  ];

  // 接口不可用时的本地降级数据
  var lcm_FALLBACK = [
    { title: "静夜思", author: "李白", dynasty: "唐", content: "床前明月光，疑是地上霜。\n举头望明月，低头思故乡。" },
    { title: "春晓", author: "孟浩然", dynasty: "唐", content: "春眠不觉晓，处处闻啼鸟。\n夜来风雨声，花落知多少。" },
    { title: "登鹳雀楼", author: "王之涣", dynasty: "唐", content: "白日依山尽，黄河入海流。\n欲穷千里目，更上一层楼。" },
    { title: "相思", author: "王维", dynasty: "唐", content: "红豆生南国，春来发几枝。\n愿君多采撷，此物最相思。" },
    { title: "江雪", author: "柳宗元", dynasty: "唐", content: "千山鸟飞绝，万径人踪灭。\n孤舟蓑笠翁，独钓寒江雪。" },
    { title: "望庐山瀑布", author: "李白", dynasty: "唐", content: "日照香炉生紫烟，遥看瀑布挂前川。\n飞流直下三千尺，疑是银河落九天。" },
    { title: "饮湖上初晴后雨", author: "苏轼", dynasty: "宋", content: "水光潋滟晴方好，山色空蒙雨亦奇。\n欲把西湖比西子，淡妆浓抹总相宜。" },
    { title: "竹石", author: "郑燮", dynasty: "清", content: "咬定青山不放松，立根原在破岩中。\n千磨万击还坚劲，任尔东西南北风。" }
  ];

  var lcm_all = [];
  var lcm_grid = document.getElementById("grid");
  var lcm_empty = document.getElementById("empty");
  var lcm_source = document.getElementById("source");

  function lcm_normalize(lcm_list) {
    return lcm_list.map(function (lcm_p) {
      return {
        title: lcm_p.title || lcm_p.name || "无题",
        author: lcm_p.author || lcm_p.poet || "佚名",
        dynasty: lcm_p.dynasty || lcm_p.dyn || "",
        content: lcm_p.content || lcm_p.paragraphs || ""
      };
    });
  }

  function lcm_render() {
    var lcm_kw = document.getElementById("keyword").value.trim();
    var lcm_sort = document.getElementById("sort").value;

    var lcm_rows = lcm_all.filter(function (lcm_p) {
      if (!lcm_kw) return true;
      return (lcm_p.title + lcm_p.author + lcm_p.content).indexOf(lcm_kw) !== -1;
    });

    if (lcm_sort === "len-asc") {
      lcm_rows.sort(function (a, b) { return a.title.length - b.title.length; });
    } else if (lcm_sort === "len-desc") {
      lcm_rows.sort(function (a, b) { return b.title.length - a.title.length; });
    }

    lcm_empty.style.display = lcm_rows.length ? "none" : "block";

    lcm_grid.innerHTML = lcm_rows.map(function (lcm_p, lcm_i) {
      var lcm_bg = lcm_GRADIENTS[lcm_i % lcm_GRADIENTS.length];
      var lcm_head = lcm_p.title.slice(0, 4);
      return '<div class="card">' +
        '<div class="cover" style="background:' + lcm_bg + '">' + lcm_head + "</div>" +
        '<div class="body">' +
        "<h3>" + lcm_p.title + "</h3>" +
        '<div class="meta">' + (lcm_p.dynasty ? lcm_p.dynasty + " · " : "") + lcm_p.author + "</div>" +
        "<p>" + lcm_p.content + "</p>" +
        "</div></div>";
    }).join("");
  }

  async function lcm_load() {
    try {
      var lcm_ctrl = new AbortController();
      var lcm_timer = setTimeout(function () { lcm_ctrl.abort(); }, 1500);
      var lcm_res = await fetch("http://127.0.0.1:3004/api/poems", { signal: lcm_ctrl.signal });
      clearTimeout(lcm_timer);
      if (!lcm_res.ok) throw new Error("状态码 " + lcm_res.status);
      var lcm_json = await lcm_res.json();
      var lcm_list = Array.isArray(lcm_json) ? lcm_json : (lcm_json.data || []);
      if (!lcm_list.length) throw new Error("接口无数据");
      lcm_all = lcm_normalize(lcm_list);
      lcm_source.textContent = "数据来源：本地接口 3004（" + lcm_all.length + " 条）";
    } catch (e) {
      lcm_all = lcm_normalize(lcm_FALLBACK);
      lcm_source.textContent = "接口未启动，已使用内置数据（" + lcm_all.length + " 条）";
    }
    lcm_render();
  }

  document.getElementById("search-btn").addEventListener("click", lcm_render);
  document.getElementById("keyword").addEventListener("input", lcm_render);
  document.getElementById("sort").addEventListener("change", lcm_render);

  lcm_load();
})();
