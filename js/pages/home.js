(function () {
  var $ = function (id) {
    return document.getElementById(id);
  };
  var CFG = window.CFG || {};
  var H = CFG.hero || {};

  /* ---------- الهيرو (النصوص والصورة من إعدادات الأدمن) ---------- */
  $("hero-title").textContent = i18n.cfgText(H.title) || i18n.t("heroTitle");
  $("hero-sub").textContent = i18n.cfgText(H.subtitle) || i18n.t("heroSub");
  $("hero-bg").style.backgroundImage = 'url("' + UI.img(H.image || "images/hero.webp") + '")';

  /* ---------- الماركات الرئيسية ---------- */
  var brands = [];
  UI.loadBrands(function (list) {
    brands = list;
    var box = $("home-brands");
    list
      .filter(function (b) {
        return b.is_main !== false;
      })
      .forEach(function (b, i) {
        box.appendChild(UI.brandTile(b, i));
      });
  });

  /* ---------- الأكثر رواجاً (سلايدر) ---------- */
  UI.loadBanners(function (list) {
    if (!list.length) return;
    $("trend-sec").hidden = false;
    var track = $("trend-track"),
      dots = $("trend-dots"),
      cur = 0,
      timer;
    var rtl = document.documentElement.dir === "rtl";

    list.forEach(function (b, i) {
      var s = document.createElement(b.brand_id ? "a" : "div");
      s.className = "trend-slide";
      if (b.brand_id) s.href = "./brand.html?id=" + encodeURIComponent(b.brand_id);
      var txt = UI.el("div");
      txt.appendChild(UI.el("span", "trend-kicker", i18n.t("topTrending")));
      txt.appendChild(UI.el("h3", "", i18n.pick(b, "title")));
      txt.appendChild(UI.el("p", "", i18n.pick(b, "subtitle") || i18n.t("browseCollection")));
      s.appendChild(txt);
      if (b.img_url) {
        var im = document.createElement("img");
        im.src = UI.img(b.img_url);
        im.alt = "";
        im.onerror = function () {
          this.style.display = "none";
        };
        s.appendChild(im);
      }
      track.appendChild(s);
      var d = document.createElement("button");
      d.type = "button";
      d.setAttribute("aria-label", String(i + 1));
      d.addEventListener("click", function () {
        go(i);
        restart();
      });
      dots.appendChild(d);
    });

    function go(i) {
      cur = (i + list.length) % list.length;
      track.style.transform = "translateX(" + (rtl ? 1 : -1) * cur * 100 + "%)";
      UI.qa("button", dots).forEach(function (d, k) {
        d.classList.toggle("on", k === cur);
      });
    }
    function restart() {
      clearInterval(timer);
      if (list.length > 1)
        timer = setInterval(function () {
          go(cur + 1);
        }, 5000);
    }
    // سحب باللمس
    var sx = null;
    track.addEventListener("touchstart", function (e) {
      sx = e.touches[0].clientX;
    });
    track.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      sx = null;
      if (Math.abs(dx) > 40) {
        go(cur + ((dx < 0) !== rtl ? 1 : -1));
        restart();
      }
    });
    dots.style.display = list.length > 1 ? "" : "none";
    go(0);
    restart();
  });

  /* ---------- مميزة ---------- */
  UI.loadAll(function (all) {
    var pop = all.filter(function (p) {
      return p.popular === true || p.popular === "true";
    });
    if (!pop.length) return;
    $("feat-sec").hidden = false;
    pop.slice(0, 4).forEach(function (p, i) {
      $("home-featured").appendChild(UI.productCard(p, i));
    });
  });

  /* ---------- البحث (نصي + صوتي) ---------- */
  var q = $("q"),
    t;
  function search() {
    var v = q.value.trim();
    $("home-main").hidden = !!v;
    $("search-box").hidden = !v;
    if (!v) return;
    UI.loadAll(function (all) {
      var grid = $("search-grid");
      grid.innerHTML = "";
      var res = all.filter(function (p) {
        return UI.matches(p, v, brands);
      });
      $("search-empty").hidden = res.length > 0;
      res.forEach(function (p, i) {
        grid.appendChild(UI.productCard(p, i));
      });
    });
  }
  q.addEventListener("input", function () {
    clearTimeout(t);
    t = setTimeout(search, 160);
  });

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    var mic = $("mic"),
      rec = null;
    mic.hidden = false;
    mic.addEventListener("click", function () {
      if (rec) {
        rec.stop();
        return;
      }
      rec = new SR();
      rec.lang = i18n.lang === "ar" ? "ar-SA" : "en-US";
      rec.interimResults = false;
      rec.onstart = function () {
        mic.classList.add("on");
      };
      rec.onresult = function (e) {
        q.value = e.results[0][0].transcript;
        search();
      };
      rec.onend = function () {
        mic.classList.remove("on");
        rec = null;
      };
      rec.onerror = function () {
        mic.classList.remove("on");
        rec = null;
      };
      rec.start();
    });
  }
})();
