(function () {
  var $ = function (id) {
    return document.getElementById(id);
  };
  var box = $("c-items");
  var rows = []; // العناصر المحلولة: {item, p, price}

  function render() {
    UI.Cart.resolve(function (list) {
      rows = list;
      $("c-empty").hidden = list.length > 0;
      $("c-main").hidden = !list.length;
      box.innerHTML = "";
      var total = 0,
        count = 0;
      list.forEach(function (r) {
        var it = r.item,
          p = r.p;
        total += r.price * it.qty;
        count += it.qty;
        var row = UI.el("div", "citem");
        var img = UI.el("img");
        img.src = UI.img(p.img_url || (p.images && p.images[0]) || "");
        img.alt = i18n.pick(p, "name");
        img.onerror = function () {
          this.onerror = null;
          this.src = UI.FALLBACK;
        };
        var info = UI.el("div", "cinfo");
        var top = UI.el("div", "ctop");
        var nm = UI.el("div");
        nm.appendChild(UI.el("h3", "", i18n.pick(p, "name")));
        nm.appendChild(UI.el("p", "meta", [i18n.pick(p, "concentration"), it.ml ? it.ml + " " + i18n.t("ml") : ""].filter(Boolean).join(" · ")));
        var rm = UI.el("button", "rm", i18n.t("remove"));
        rm.type = "button";
        rm.addEventListener("click", function () {
          UI.Cart.remove(it.key);
          render();
        });
        top.appendChild(nm);
        top.appendChild(rm);
        var bot = UI.el("div", "cbot");
        var q = UI.el("div", "qty");
        var m = UI.el("button", "", "−");
        m.type = "button";
        m.disabled = it.qty <= 1;
        m.addEventListener("click", function () {
          UI.Cart.setQty(it.key, it.qty - 1);
          render();
        });
        var pl = UI.el("button", "", "+");
        pl.type = "button";
        pl.addEventListener("click", function () {
          UI.Cart.setQty(it.key, it.qty + 1);
          render();
        });
        q.appendChild(m);
        q.appendChild(UI.el("span", "", String(it.qty)));
        q.appendChild(pl);
        bot.appendChild(q);
        bot.appendChild(UI.el("span", "line", UI.money(r.price * it.qty)));
        info.appendChild(top);
        info.appendChild(bot);
        row.appendChild(img);
        row.appendChild(info);
        box.appendChild(row);
      });
      $("c-count").textContent = i18n.t("total") + " (" + count + " " + i18n.t("items") + ")";
      $("c-total").textContent = total > 0 ? UI.money(total) : "—";
    });
  }

  $("c-send").addEventListener("click", function () {
    if (!rows.length) return;
    var data = rows.map(function (r) {
      return { p: r.p, ml: r.item.ml, qty: r.item.qty, price: r.price };
    });
    var msg = UI.waOrder(data, { name: $("c-name").value.trim(), notes: $("c-notes").value.trim() });
    window.open(UI.waUrl(msg), "_blank");
  });
  $("c-clear").addEventListener("click", function () {
    if (confirm(i18n.t("confirmClear"))) {
      UI.Cart.clear();
      render();
    }
  });

  render();
})();
