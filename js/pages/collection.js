(function () {
  var $ = function (id) {
    return document.getElementById(id);
  };
  var id = new URLSearchParams(location.search).get("id");
  var items = [],
    st = { conc: "", ml: 0, sort: "featured" };

  var SORTS = [
    ["featured", "sortFeatured"],
    ["low", "sortPriceLow"],
    ["high", "sortPriceHigh"],
    ["name", "sortName"],
  ];

  function firstPrice(p) {
    var s = UI.sizesOf(p)[0];
    return s ? s.price : 0;
  }

  function view() {
    var list = items.filter(function (p) {
      if (st.conc && (p.concentration || "") !== st.conc) return false;
      if (st.ml && !UI.sizeOf(p, st.ml)) return false;
      return true;
    });
    if (st.sort === "low")
      list = list.slice().sort(function (a, b) {
        return firstPrice(a) - firstPrice(b);
      });
    if (st.sort === "high")
      list = list.slice().sort(function (a, b) {
        return firstPrice(b) - firstPrice(a);
      });
    if (st.sort === "name")
      list = list.slice().sort(function (a, b) {
        return i18n.pick(a, "name").localeCompare(i18n.pick(b, "name"), i18n.lang);
      });
    return list;
  }

  function show() {
    var grid = $("grid");
    grid.innerHTML = "";
    var list = view();
    if (!list.length) {
      var p = UI.el("p", "muted center", i18n.t("noItems"));
      p.style.gridColumn = "1 / -1";
      grid.appendChild(p);
    }
    list.forEach(function (p, i) {
      grid.appendChild(UI.productCard(p, i));
    });
    var lbl = SORTS.filter(function (s) {
      return s[0] === st.sort;
    })[0];
    $("b-sort").textContent = i18n.t("sortLabel", { x: i18n.t(lbl[1]) });
    $("b-filter").classList.toggle("active", !!(st.conc || st.ml));
  }

  function chipGroup(title, options, current, onPick) {
    var wrap = document.createElement("div");
    wrap.appendChild(UI.el("h4", "", title));
    var box = UI.el("div", "chips");
    options.forEach(function (o) {
      var c = UI.el("button", "chip" + (String(o.v) === String(current()) ? " is-active" : ""), o.label);
      c.type = "button";
      c.addEventListener("click", function () {
        onPick(o.v);
        UI.qa(".chip", box).forEach(function (x) {
          x.classList.toggle("is-active", x === c);
        });
      });
      box.appendChild(c);
    });
    wrap.appendChild(box);
    return wrap;
  }

  $("b-filter").addEventListener("click", function () {
    var tmp = { conc: st.conc, ml: st.ml };
    var concs = [],
      seen = {},
      mls = [];
    items.forEach(function (p) {
      if (p.concentration && !seen[p.concentration]) {
        seen[p.concentration] = 1;
        concs.push({ v: p.concentration, label: i18n.pick(p, "concentration") });
      }
      UI.sizesOf(p).forEach(function (s) {
        if (mls.indexOf(s.ml) === -1) mls.push(s.ml);
      });
    });
    mls.sort(function (a, b) {
      return a - b;
    });
    var body = document.createElement("div");
    if (concs.length)
      body.appendChild(
        chipGroup(
          i18n.t("concentration"),
          [{ v: "", label: i18n.t("all") }].concat(concs),
          function () {
            return tmp.conc;
          },
          function (v) {
            tmp.conc = v;
          },
        ),
      );
    if (mls.length)
      body.appendChild(
        chipGroup(
          i18n.t("size"),
          [{ v: 0, label: i18n.t("all") }].concat(
            mls.map(function (m) {
              return { v: m, label: m + " " + i18n.t("ml") };
            }),
          ),
          function () {
            return tmp.ml;
          },
          function (v) {
            tmp.ml = Number(v) || 0;
          },
        ),
      );
    var row = UI.el("div", "btn-row");
    var ok = UI.el("button", "btn", i18n.t("apply"));
    ok.type = "button";
    var rs = UI.el("button", "btn btn--ghost", i18n.t("reset"));
    rs.type = "button";
    row.appendChild(ok);
    row.appendChild(rs);
    body.appendChild(row);
    var sh = UI.sheet(i18n.t("filter"), body);
    ok.addEventListener("click", function () {
      st.conc = tmp.conc;
      st.ml = tmp.ml;
      sh.close();
      show();
    });
    rs.addEventListener("click", function () {
      st.conc = "";
      st.ml = 0;
      sh.close();
      show();
    });
  });

  $("b-sort").addEventListener("click", function () {
    var body = document.createElement("div");
    var sh;
    SORTS.forEach(function (s) {
      var b = UI.el("button", "opt" + (st.sort === s[0] ? " is-active" : ""), i18n.t(s[1]));
      b.type = "button";
      if (st.sort === s[0]) b.innerHTML += ' <i class="fa-solid fa-check"></i>';
      b.addEventListener("click", function () {
        st.sort = s[0];
        sh.close();
        show();
      });
      body.appendChild(b);
    });
    sh = UI.sheet(i18n.t("sort"), body);
  });

  UI.loadBrands(function (brands) {
    var b = brands.filter(function (x) {
      return x.id === id;
    })[0];
    if (!b) {
      $("b-name").textContent = i18n.t("notFound");
      $("b-filter").hidden = $("b-sort").hidden = true;
      return;
    }
    var name = i18n.pick(b, "name");
    $("b-name").textContent = name;
    $("b-sub").textContent = i18n.t("collection", { name: name });
    document.title = name + " | " + UI.brandName();
    UI.loadProducts(b.id, function (list) {
      items = list;
      show();
    });
  });
})();
