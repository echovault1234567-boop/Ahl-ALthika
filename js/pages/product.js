(function () {
  // دالة فورية التنفيذ لعزل المتغيرات ضمن نطاق هذا الملف فقط
  var $ = function (id) {
    return document.getElementById(id);
  };
  var pid = String(new URLSearchParams(location.search).get("id") || ""); // معرّف المنتج من الرابط
  var cur = null, // المنتج الحالي
    brand = null, // ماركة المنتج
    imgs = [], // صور المنتج
    idx = 0, // مؤشر الصورة الحالية
    qty = 1, // الكمية
    ml = 0; // الحجم المختار (مل)

  function notFound() {
    $("p-name").textContent = i18n.t("notFound");
    $("p-add").hidden = $("p-wa").hidden = $("p-sizes").hidden = $("p-size-label").hidden = true;
  }

  function unit() {
    var s = ml ? UI.sizeOf(cur, ml) : null;
    return s ? s.price : 0;
  }

  function paintPrice() {
    var u = unit();
    $("p-price").textContent = UI.money(u);
    $("p-total").textContent = qty > 1 && u > 0 ? i18n.t("totalFor", { x: UI.money(u * qty) }) : "";
    $("p-qty").textContent = qty;
  }

  function paintFav() {
    var on = UI.Favs.has(cur.id);
    var b = $("p-fav");
    b.classList.toggle("is-fav", on);
    b.innerHTML = '<i class="' + (on ? "fa-solid" : "fa-regular") + ' fa-heart"></i>';
    b.setAttribute("aria-label", i18n.t(on ? "removeFav" : "addFav"));
  }

  function paintImg() {
    var im = $("p-img");
    im.src = UI.img(imgs[idx]) || UI.FALLBACK;
    im.onerror = function () {
      im.onerror = null;
      im.src = UI.FALLBACK;
    };
    im.alt = i18n.pick(cur, "name");
    $("p-prev").hidden = $("p-next").hidden = imgs.length < 2;
  }

  function paintSizes() {
    var box = $("p-sizes");
    box.innerHTML = "";
    var sizes = UI.sizesOf(cur);
    $("p-size-label").hidden = box.hidden = !sizes.length;
    if (sizes.length && !ml) ml = sizes[0].ml;
    sizes.forEach(function (s) {
      var c = UI.el("button", "chip" + (s.ml === ml ? " is-active" : ""), s.ml + " " + i18n.t("ml"));
      c.type = "button";
      c.addEventListener("click", function () {
        ml = s.ml;
        UI.qa(".chip", box).forEach(function (x) {
          x.classList.toggle("is-active", x === c);
        });
        paintPrice();
      });
      box.appendChild(c);
    });
  }

  function render(p) {
    cur = p;
    var main = p.img_url || "";
    imgs = Array.isArray(p.images) && p.images.length ? p.images : main ? [main] : [];
    idx = 0;
    var name = i18n.pick(p, "name");
    document.title = name + " | " + UI.brandName();
    var bn = brand ? i18n.pick(brand, "name") : "";
    $("p-kicker").textContent = i18n.pick(p, "tagline") || [bn, i18n.pick(p, "concentration")].filter(Boolean).join(" · ");
    $("p-name").textContent = name;
    $("p-desc").textContent = i18n.pick(p, "description");
    $("p-desc").hidden = !$("p-desc").textContent;
    if (brand) {
      var href = "./brand.html?id=" + encodeURIComponent(brand.id);
      $("p-back").href = $("p-back2").href = href;
    }
    paintSizes();
    paintPrice();
    paintImg();
    paintFav();
    related();
  }

  // منتجات ثانية من نفس الماركة
  function related() {
    if (!brand) return;
    UI.loadProducts(brand.id, function (list) {
      list = list
        .filter(function (x) {
          return String(x.id) !== pid;
        })
        .slice(0, 4);
      if (!list.length) return;
      $("more-sec").hidden = false;
      $("more-title").textContent = i18n.t("moreFrom", { name: i18n.pick(brand, "name") });
      list.forEach(function (x, i) {
        $("more-grid").appendChild(UI.productCard(x, i));
      });
    });
  }

  $("p-prev").addEventListener("click", function () {
    idx = (idx - 1 + imgs.length) % imgs.length;
    paintImg();
  });
  $("p-next").addEventListener("click", function () {
    idx = (idx + 1) % imgs.length;
    paintImg();
  });
  // سحب بالإصبع لتبديل الصور
  var sx = null;
  $("p-img").addEventListener("touchstart", function (e) {
    sx = e.touches[0].clientX;
  });
  $("p-img").addEventListener("touchend", function (e) {
    if (sx === null || imgs.length < 2) return;
    var dx = e.changedTouches[0].clientX - sx;
    sx = null;
    if (Math.abs(dx) > 40) (dx < 0) !== (i18n.lang === "ar") ? $("p-next").click() : $("p-prev").click();
  });

  $("p-minus").addEventListener("click", function () {
    if (qty > 1) {
      qty--;
      paintPrice();
    }
  });
  $("p-plus").addEventListener("click", function () {
    qty++;
    paintPrice();
  });
  $("p-fav").addEventListener("click", function () {
    if (cur) {
      UI.Favs.toggle(cur.id);
      paintFav();
    }
  });
  $("p-add").addEventListener("click", function () {
    if (!cur) return;
    UI.Cart.add(cur, ml, qty);
    var msg = i18n.t("added", { qty: qty, name: i18n.pick(cur, "name") });
    $("p-msg").textContent = msg;
    UI.toast(msg);
    qty = 1;
    paintPrice();
  });
  $("p-wa").addEventListener("click", function () {
    if (!cur) return;
    window.open(UI.waUrl(UI.waOrder([{ p: cur, ml: ml, qty: qty, price: unit() }])), "_blank");
  });

  UI.loadAll(function (all) {
    var p = all.filter(function (x) {
      return String(x.id) === pid;
    })[0];
    if (!p) return notFound();
    UI.loadBrands(function (brands) {
      brand =
        brands.filter(function (b) {
          return b.id === p.brand_id;
        })[0] || null;
      render(p);
    });
  });
})();
