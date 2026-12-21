(function () {
  // دالة فورية التنفيذ لعزل المتغيرات وعدم تلويث النطاق العام
  var SB = window.SB || {}; // رابط ومفتاح Supabase (معرّفين في core.js)
  var CFG = window.CFG || {}; // إعدادات الموقع القادمة من جدول config
  var I = window.i18n; // أداة الترجمة
  var K = { favs: "althika_favs", cart: "althika_cart", theme: "althika_theme" }; // مفاتيح التخزين المحلي
  var FALLBACK = "./images/logo.svg"; // صورة بديلة إذا فشل تحميل صورة

  /* ---------- أدوات ---------- */
  function qa(sel, root) {
    return [].slice.call((root || document).querySelectorAll(sel));
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function read(k) {
    try {
      var d = JSON.parse(localStorage.getItem(k) || "[]");
      return Array.isArray(d) ? d : [];
    } catch (e) {
      return [];
    }
  }
  function write(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  }
  function fmt(n) {
    return Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
  }
  // رابط الصورة: الروابط الكاملة (Supabase Storage) تبقى متل ما هي، والمسارات النسبية (صور الموقع) بتنحط قبلها ./
  function img(u) {
    if (!u) return "";
    if (/^(https?:|data:|\/\/)/.test(u)) return u;
    return "./" + String(u).replace(/^\.?\//, "");
  }
  function getJSON(url, ok, fail) {
    var x = new XMLHttpRequest();
    x.open("GET", url, true);
    if (SB.url && url.indexOf(SB.url) === 0) {
      x.setRequestHeader("apikey", SB.key);
      x.setRequestHeader("Authorization", "Bearer " + SB.key);
    }
    x.onload = function () {
      if (x.status >= 200 && x.status < 300) {
        try {
          ok(JSON.parse(x.responseText));
        } catch (e) {
          console.error("Invalid JSON:", url, e);
          fail && fail(e);
        }
      } else {
        console.error("HTTP " + x.status + ":", url, x.responseText);
        fail && fail(x.status);
      }
    };
    x.onerror = function () {
      console.error("Network error:", url);
      fail && fail("network");
    };
    x.send();
  }

  /* ---------- البيانات من Supabase ---------- */
  var brandsCache = null,
    allCache = null,
    bannersCache = null;

  function loadBrands(cb) {
    if (brandsCache) return cb(brandsCache);
    getJSON(
      SB.url + "/rest/v1/brands?select=*&order=sort.asc,id.asc",
      function (d) {
        brandsCache = Array.isArray(d) ? d : [];
        cb(brandsCache);
      },
      function () {
        cb([]);
      },
    );
  }
  function loadAll(cb) {
    if (allCache) return cb(allCache);
    getJSON(
      SB.url + "/rest/v1/products?select=*&order=sort.asc,id.asc",
      function (d) {
        allCache = (Array.isArray(d) ? d : []).map(function (p) {
          p._brand = p.brand_id;
          return p;
        });
        cb(allCache);
      },
      function () {
        cb([]);
      },
    );
  }
  function loadProducts(brandId, cb) {
    loadAll(function (all) {
      cb(
        all.filter(function (p) {
          return p.brand_id === brandId;
        }),
      );
    });
  }
  function loadByIds(ids, cb) {
    loadAll(function (all) {
      var set = {};
      ids.forEach(function (i) {
        set[String(i)] = 1;
      });
      cb(
        all.filter(function (p) {
          return set[String(p.id)];
        }),
      );
    });
  }
  function loadBanners(cb) {
    if (bannersCache) return cb(bannersCache);
    getJSON(
      SB.url + "/rest/v1/banners?select=*&order=sort.asc,id.asc",
      function (d) {
        bannersCache = Array.isArray(d) ? d : [];
        cb(bannersCache);
      },
      function () {
        cb([]);
      },
    );
  }

  /* ---------- الأحجام والأسعار ---------- */
  // sizes: [{ml:100, price:45}, ...] — بالترتيب يلي حطّه الأدمن
  function sizesOf(p) {
    var s = Array.isArray(p && p.sizes) ? p.sizes : [];
    return s
      .map(function (x) {
        return { ml: Number(x.ml) || 0, price: Number(x.price) || 0 };
      })
      .filter(function (x) {
        return x.ml > 0;
      });
  }
  function sizeOf(p, ml) {
    return (
      sizesOf(p).filter(function (s) {
        return s.ml === Number(ml);
      })[0] || null
    );
  }
  function currency(l) {
    var c = CFG.currency;
    if (!c) return "$";
    if (typeof c === "string") return c;
    return c[l || I.lang] || c.en || c.ar || "$";
  }
  function money(n, l) {
    if (!n || n <= 0) return I.t("askPrice");
    var c = currency(l);
    return /^[$€£¥]$/.test(c) ? c + fmt(n) : fmt(n) + " " + c;
  }
  function brandName(l) {
    l = l || I.lang;
    return (l === "ar" ? CFG.brandAr : CFG.brand) || CFG.brand || CFG.brandAr || "Ahl Althika";
  }
  function brandTag(l) {
    var t = CFG.brandTag;
    if (t && typeof t === "object") return t[l || I.lang] || t.en || "";
    return t || ((l || I.lang) === "ar" ? "عطور" : "PERFUMES");
  }

  /* ---------- المفضلة (معرّفات فقط، والبيانات تنجلب طازجة) ---------- */
  var Favs = {
    list: function () {
      return read(K.favs);
    },
    has: function (id) {
      return Favs.list().indexOf(Number(id)) > -1;
    },
    toggle: function (id) {
      id = Number(id);
      var l = Favs.list(),
        i = l.indexOf(id);
      if (i > -1) l.splice(i, 1);
      else l.push(id);
      write(K.favs, l);
      badges();
      return i === -1;
    },
  };

  /* ---------- السلة: {key,id,ml,qty} ---------- */
  var Cart = {
    list: function () {
      return read(K.cart);
    },
    count: function () {
      return Cart.list().reduce(function (a, i) {
        return a + i.qty;
      }, 0);
    },
    add: function (p, ml, qty) {
      var l = Cart.list(),
        key = p.id + "_" + ml;
      var f = l.filter(function (x) {
        return x.key === key;
      })[0];
      if (f) f.qty += qty || 1;
      else l.push({ key: key, id: Number(p.id), ml: Number(ml) || 0, qty: qty || 1 });
      write(K.cart, l);
      badges();
    },
    setQty: function (key, q) {
      var l = Cart.list();
      l.forEach(function (x) {
        if (x.key === key) x.qty = Math.max(1, q);
      });
      write(K.cart, l);
      badges();
    },
    remove: function (key) {
      write(
        K.cart,
        Cart.list().filter(function (x) {
          return x.key !== key;
        }),
      );
      badges();
    },
    clear: function () {
      write(K.cart, []);
      badges();
    },
    // يرجّع عناصر السلة مع بيانات المنتج والسعر الحالي من Supabase، ويشيل أي عنصر انحذف من الأدمن
    resolve: function (cb) {
      var list = Cart.list();
      if (!list.length) return cb([]);
      loadAll(function (all) {
        var out = [],
          keep = [];
        list.forEach(function (it) {
          var p = all.filter(function (x) {
            return Number(x.id) === it.id;
          })[0];
          if (!p) return;
          var s = it.ml ? sizeOf(p, it.ml) : null;
          if (it.ml && !s) return;
          keep.push(it);
          out.push({ item: it, p: p, price: s ? s.price : 0 });
        });
        if (keep.length !== list.length) {
          write(K.cart, keep);
          badges();
        }
        cb(out);
      });
    },
  };

  var toastT;
  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) {
      t = el("div", "toast");
      t.id = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () {
      t.classList.remove("show");
    }, 1900);
  }

  function badges() {
    var c = Cart.count();
    qa("[data-cart-count]").forEach(function (n) {
      n.textContent = c;
      n.style.display = c ? "" : "none";
    });
    var f = Favs.list().length;
    qa("[data-fav-count]").forEach(function (n) {
      n.textContent = f;
      n.style.display = f ? "" : "none";
    });
  }

  /* ---------- واتساب ---------- */
  function waUrl(text) {
    var num = String(CFG.whatsappNumber || "").replace(/\D/g, "");
    return "https://wa.me/" + num + (text ? "?text=" + encodeURIComponent(text) : "");
  }
  function nameForMsg(p) {
    var ar = p.name_ar || "",
      en = p.name || "";
    return ar && en && ar !== en ? ar + " (" + en + ")" : ar || en;
  }
  // رسالة الطلب بالعربي دائماً (صاحب المحل بيقراها)
  // rows: [{p, ml, qty, price}] ، extra: {name, notes}
  function waOrder(rows, extra) {
    extra = extra || {};
    var total = 0;
    var L = ["*" + brandName("ar") + " — طلب جديد*", "──────────"];
    if (extra.name) L.push("الاسم : " + extra.name);
    rows.forEach(function (r) {
      L.push("العطر : " + nameForMsg(r.p));
      if (r.ml) L.push("الحجم : " + r.ml + " مل");
      L.push("العدد : " + r.qty);
      if (r.price > 0) {
        L.push("السعر : " + money(r.price * r.qty, "ar"));
        total += r.price * r.qty;
      }
      L.push("──────────");
    });
    if (total > 0) L.push("المجموع : " + money(total, "ar"));
    if (extra.notes) L.push("ملاحظات : " + extra.notes);
    return L.join("\n");
  }

  /* ---------- المظهر (ليلي / نهاري) ---------- */
  var Theme = {
    get: function () {
      return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    },
    set: function (t) {
      document.documentElement.setAttribute("data-theme", t);
      try {
        localStorage.setItem(K.theme, t);
      } catch (e) {}
      Theme.paint();
    },
    toggle: function () {
      Theme.set(Theme.get() === "dark" ? "light" : "dark");
    },
    paint: function () {
      var dark = Theme.get() === "dark";
      qa("[data-theme-icon]").forEach(function (n) {
        n.className = "fa-solid " + (dark ? "fa-moon" : "fa-sun");
      });
      qa("[data-theme-label]").forEach(function (n) {
        n.textContent = I.t(dark ? "themeDark" : "themeLight");
      });
    },
  };

  /* ---------- نافذة سفلية (فلتر / ترتيب) ---------- */
  function sheet(title, body) {
    var w = el("div", "sheet-wrap");
    var s = el("div", "sheet");
    s.appendChild(el("h3", "", title));
    s.appendChild(body);
    w.appendChild(s);
    function close() {
      w.remove();
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) {
      if (e.key === "Escape") close();
    }
    w.addEventListener("click", function (e) {
      if (e.target === w) close();
    });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(w);
    return { close: close };
  }

  /* ---------- بطاقات ---------- */
  function heart(p, onChange, extraCls) {
    var b = el("button", "heart-btn" + (extraCls ? " " + extraCls : ""));
    b.type = "button";
    function paint() {
      var on = Favs.has(p.id);
      b.classList.toggle("is-fav", on);
      b.innerHTML = '<i class="' + (on ? "fa-solid" : "fa-regular") + ' fa-heart"></i>';
      b.setAttribute("aria-label", I.t(on ? "removeFav" : "addFav"));
    }
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      e.preventDefault();
      Favs.toggle(p.id);
      paint();
      if (onChange) onChange();
    });
    paint();
    return b;
  }

  function metaLine(p) {
    var s = sizesOf(p)[0];
    return [I.pick(p, "concentration"), s ? s.ml + " " + I.t("ml") : ""].filter(Boolean).join(" · ");
  }

  function productCard(p, idx, onFavChange) {
    var card = el("article", "pcard reveal");
    card.style.transitionDelay = Math.min(idx || 0, 8) * 40 + "ms";

    var imgWrap = el("div", "pimg");
    var im = el("img");
    im.src = img(p.img_url || (p.images && p.images[0]) || "");
    im.alt = I.pick(p, "name");
    im.loading = "lazy";
    im.onerror = function () {
      this.onerror = null;
      this.src = FALLBACK;
    };
    imgWrap.appendChild(im);
    imgWrap.appendChild(heart(p, onFavChange));

    var s = sizesOf(p)[0];
    var body = el("div", "pbody");
    body.appendChild(el("h3", "", I.pick(p, "name")));
    body.appendChild(el("p", "pmeta", metaLine(p)));
    body.appendChild(el("p", "pprice", money(s ? s.price : 0)));

    card.appendChild(imgWrap);
    card.appendChild(body);
    card.addEventListener("click", function () {
      location.href = "./product.html?id=" + encodeURIComponent(p.id);
    });
    return card;
  }

  function brandTile(b, idx) {
    var a = el("a", "brand-tile reveal");
    a.href = "./brand.html?id=" + encodeURIComponent(b.id);
    a.style.transitionDelay = Math.min(idx || 0, 8) * 50 + "ms";
    function fallback() {
      a.innerHTML = "";
      a.appendChild(el("span", "name-fallback", I.pick(b, "name")));
    }
    if (b.image) {
      var im = el("img", b.logo_dark === false ? "" : "logo-dark");
      im.src = img(b.image);
      im.alt = I.pick(b, "name");
      im.loading = "lazy";
      im.onerror = fallback;
      a.appendChild(im);
    } else {
      fallback();
    }
    return a;
  }

  // بحث بسيط بالاسم/الماركة/التركيز
  function matches(p, q, brands) {
    q = String(q || "").trim().toLowerCase();
    if (!q) return true;
    var b = (brands || []).filter(function (x) {
      return x.id === p.brand_id;
    })[0];
    var hay = [p.name, p.name_ar, p.tagline, p.tagline_ar, p.concentration, p.concentration_ar, b && b.name, b && b.name_ar].filter(Boolean).join(" ").toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  /* ---------- روابط من الإعدادات ---------- */
  function bindLinks() {
    qa("[data-wa]").forEach(function (a) {
      a.href = waUrl();
      a.target = "_blank";
      a.rel = "noopener";
    });
    function ext(sel, url) {
      qa(sel).forEach(function (a) {
        if (!url) {
          a.style.display = "none";
          var r = a.closest(".info-row");
          if (r) r.style.display = "none";
          return;
        }
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener";
      });
    }
    ext("[data-insta]", CFG.instagramUrl);
    ext("[data-fb]", CFG.facebookUrl);
    qa("[data-phone]").forEach(function (a) {
      if (!CFG.phone) {
        a.style.display = "none";
        var r = a.closest(".info-row");
        if (r) r.style.display = "none";
        return;
      }
      a.href = "tel:" + String(CFG.phone).replace(/[^\d+]/g, "");
      var t = a.querySelector("[data-phone-text]");
      if (t) t.textContent = CFG.phone;
    });
    qa("[data-hours]").forEach(function (n) {
      var H = CFG.openingHours || {};
      n.textContent = H.open || H.close ? (H.open || "") + " - " + (H.close || "") : "";
      var row = n.closest(".info-row");
      if (row && !n.textContent) row.style.display = "none";
    });
    var M = CFG.map || {};
    var mapsUrl = M.url || (M.lat && M.lng ? "https://www.google.com/maps/search/?api=1&query=" + M.lat + "," + M.lng : "");
    qa("[data-maps]").forEach(function (a) {
      if (!mapsUrl) {
        a.style.display = "none";
        return;
      }
      a.href = mapsUrl;
      a.target = "_blank";
      a.rel = "noopener";
    });
    qa("[data-cfg]").forEach(function (n) {
      var v = I.cfgText(CFG[n.getAttribute("data-cfg")]);
      n.textContent = v;
      var row = n.closest(".info-row");
      if (row && !v) row.style.display = "none";
    });
    qa("[data-brand-name]").forEach(function (n) {
      n.textContent = brandName();
    });
    qa("[data-brand-tag]").forEach(function (n) {
      n.textContent = brandTag();
    });
  }

  /* ---------- الهيدر ---------- */
  var PAGE = location.pathname.split("/").pop() || "index.html";
  var GROUP = { "brand.html": "brands.html" }; // صفحة مجموعة الماركة بتعتبر ضمن "الماركات"
  function cur(href) {
    return href === (GROUP[PAGE] || PAGE) ? " is-current" : "";
  }

  var LANGPILL = '<button type="button" class="btn-ico lang-pill" data-lang-toggle aria-label="Language"><b data-l="ar">AR</b><i>|</i><b data-l="en">EN</b></button>';
  var THEMEBTN = '<button type="button" class="btn-ico" data-theme-toggle data-i18n-aria="theme"><i data-theme-icon class="fa-solid fa-moon"></i></button>';

  function buildHeader() {
    var h = document.getElementById("site-header");
    if (!h) return;
    var links = [
      ["index.html", "home"],
      ["brands.html", "brands"],
      ["contact.html", "contact"],
    ];
    h.className = "site-header";
    h.innerHTML =
      '<div class="wrap bar"><a class="brand" href="./index.html"><span class="brand-name" data-brand-name></span><span class="brand-tag" data-brand-tag></span></a>' +
      '<nav class="links">' +
      links
        .map(function (l) {
          return '<a class="' + cur(l[0]).trim() + '" href="./' + l[0] + '" data-i18n="' + l[1] + '"></a>';
        })
        .join("") +
      "</nav>" +
      '<div class="actions">' +
      LANGPILL +
      THEMEBTN +
      '<a class="btn-ico desk-only" href="./favorites.html" data-i18n-aria="favorites"><i class="fa-regular fa-heart"></i><span class="badge" data-fav-count>0</span></a>' +
      '<a class="btn-ico desk-only" href="./cart.html" data-i18n-aria="bag"><i class="fa-solid fa-bag-shopping"></i><span class="badge" data-cart-count>0</span></a>' +
      '<button type="button" class="btn-ico" data-open-drawer data-i18n-aria="openMenu"><i class="fa-solid fa-ellipsis-vertical"></i></button></div></div>';
  }

  /* ---------- القائمة الجانبية (side bar) ---------- */
  function buildDrawer() {
    var nav = [
      ["index.html", "fa-house", "home"],
      ["brands.html", "fa-gem", "brands"],
      ["favorites.html", "fa-heart", "favorites", "data-fav-count"],
      ["cart.html", "fa-bag-shopping", "bag", "data-cart-count"],
      ["contact.html", "fa-headset", "contact"],
    ];
    var navHtml = nav
      .map(function (n) {
        var badge = n[3] ? '<span class="badge" ' + n[3] + ">0</span>" : "";
        return '<a class="d-link' + cur(n[0]) + '" href="./' + n[0] + '"><i class="fa-solid ' + n[1] + '"></i><span data-i18n="' + n[2] + '"></span>' + badge + "</a>";
      })
      .join("");
    var wrap = el("div");
    wrap.innerHTML =
      '<div class="overlay" id="overlay"></div><aside class="drawer" id="drawer" aria-hidden="true">' +
      '<div class="d-head"><a class="brand" href="./index.html"><span class="brand-name" data-brand-name></span><span class="brand-tag" data-brand-tag></span></a>' +
      '<button type="button" class="btn-ico" id="drawer-close" data-i18n-aria="close"><i class="fa-solid fa-xmark"></i></button></div>' +
      '<div class="d-sec">' + navHtml + "</div>" +
      '<div class="d-tools"><button type="button" class="d-tool" data-theme-toggle><i data-theme-icon class="fa-solid fa-moon"></i><span data-theme-label></span></button>' +
      '<button type="button" class="d-tool" data-lang-toggle><i class="fa-solid fa-language"></i><span>' + (I.lang === "ar" ? "English" : "العربية") + "</span></button></div>" +
      '<div class="d-social"><a data-wa href="#" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a><a data-insta href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a><a data-fb href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a><a data-phone href="#" aria-label="Phone"><i class="fa-solid fa-phone"></i><span data-phone-text hidden></span></a></div></aside>';
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
  }

  function wireDrawer() {
    var overlay = document.getElementById("overlay"),
      drawer = document.getElementById("drawer");
    function open() {
      overlay.classList.add("open");
      drawer.classList.add("open");
      drawer.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
    function close() {
      overlay.classList.remove("open");
      drawer.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }
    qa("[data-open-drawer]").forEach(function (b) {
      b.addEventListener("click", open);
    });
    overlay.addEventListener("click", close);
    document.getElementById("drawer-close").addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  /* ---------- الشريط السفلي للموبايل (ثنائي اللغة متل التصميم) ---------- */
  function buildBottomNav() {
    var items = [
      ["index.html", "home"],
      ["brands.html", "brands"],
      ["favorites.html", "favorites", "data-fav-count"],
      ["cart.html", "bag", "data-cart-count"],
    ];
    var n = el("nav", "bottom-nav");
    n.innerHTML = items
      .map(function (it) {
        var badge = it[2] ? '<span class="badge" ' + it[2] + ">0</span>" : "";
        return '<a class="bn-item' + cur(it[0]) + '" href="./' + it[0] + '"><span>' + I.tl("en", it[1]) + "</span><small>" + I.tl("ar", it[1]) + "</small>" + badge + "</a>";
      })
      .join("");
    document.body.appendChild(n);
  }

  /* ---------- الفوتر ---------- */
  function buildFooter() {
    var f = document.getElementById("site-footer");
    if (!f) return;
    f.className = "site-footer";
    var q = [
      ["index.html", "home"],
      ["brands.html", "brands"],
      ["favorites.html", "favorites"],
      ["cart.html", "bag"],
      ["contact.html", "contact"],
    ];
    f.innerHTML =
      '<div class="wrap foot">' +
      '<div><a class="brand" href="./index.html"><span class="brand-name" data-brand-name></span><span class="brand-tag" data-brand-tag></span></a></div>' +
      '<div><h4 data-i18n="quickLinks"></h4><div class="foot-links">' +
      q
        .map(function (l) {
          return '<a href="./' + l[0] + '" data-i18n="' + l[1] + '"></a>';
        })
        .join("") +
      "</div></div>" +
      '<div><h4 data-i18n="followUs"></h4><div class="foot-icons">' +
      '<a data-insta href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>' +
      '<a data-wa href="#" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>' +
      '<a data-fb href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a></div></div></div>' +
      '<div class="wrap foot-bottom"><p id="foot-copy"></p></div>';
    var c = document.getElementById("foot-copy");
    if (c) c.textContent = I.t("footerCopy", { year: new Date().getFullYear(), name: brandName() + " " + brandTag() });
  }

  /* ---------- ظهور ناعم ---------- */
  var io =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          function (es) {
            es.forEach(function (e) {
              if (e.isIntersecting) {
                e.target.classList.add("in");
                io.unobserve(e.target);
              }
            });
          },
          { threshold: 0.08 },
        )
      : null;
  function watch() {
    qa(".reveal:not(.in)").forEach(function (n) {
      if (io) io.observe(n);
      else n.classList.add("in");
    });
  }

  /* ---------- تشغيل ---------- */
  window.UI = {
    qa: qa,
    el: el,
    fmt: fmt,
    img: img,
    getJSON: getJSON,
    loadBrands: loadBrands,
    loadAll: loadAll,
    loadProducts: loadProducts,
    loadByIds: loadByIds,
    loadBanners: loadBanners,
    sizesOf: sizesOf,
    sizeOf: sizeOf,
    money: money,
    metaLine: metaLine,
    matches: matches,
    productCard: productCard,
    brandTile: brandTile,
    heart: heart,
    sheet: sheet,
    Favs: Favs,
    Cart: Cart,
    Theme: Theme,
    toast: toast,
    refreshBadges: badges,
    waUrl: waUrl,
    waOrder: waOrder,
    brandName: brandName,
    brandTag: brandTag,
    FALLBACK: FALLBACK,
  };

  buildHeader();
  buildDrawer();
  buildBottomNav();
  buildFooter();
  bindLinks();
  I.apply(document);
  wireDrawer();
  qa("[data-lang-toggle]").forEach(function (b) {
    b.addEventListener("click", I.toggle);
  });
  qa("[data-l]").forEach(function (b) {
    b.classList.toggle("on", b.getAttribute("data-l") === I.lang);
  });
  qa("[data-theme-toggle]").forEach(function (b) {
    b.addEventListener("click", Theme.toggle);
  });
  Theme.paint();
  badges();
  watch();
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
  if (!document.title || document.title === "Ahl Althika") document.title = brandName() + " " + brandTag();
})();
