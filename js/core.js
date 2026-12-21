// يحمّل الإعدادات أولاً من Supabase، ثم i18n ثم ui ثم سكربت الصفحة (حسب data-page)
(function () {
  // ⚠️ بدّل القيمتين بمعلومات مشروعك من Supabase > Project Settings > API
  // (نفس القيمتين لازم تنحطوا بملف althika-admin/public/admin.js)
  window.SB = {
    url: "https://sglbmtmhypxwitwgkesu.supabase.co",
    key: "sb_publishable_KRDUjMyLMf98tdXQtAkT3Q_Zm1tsBOx",
  };
  var page = document.body.getAttribute("data-page");

  function load(list) {
    var i = 0;
    (function next() {
      if (i >= list.length) return;
      var s = document.createElement("script");
      s.src = "./js/" + list[i++] + ".js";
      s.onload = next;
      s.onerror = function () {
        console.error("Failed to load", s.src);
        next();
      };
      document.head.appendChild(s);
    })();
  }

  function checkIsAdmin(accessToken, cb) {
    var xhr = new XMLHttpRequest();
    xhr.open("POST", SUPABASE_URL + "/rest/v1/rpc/is_admin", true);
    xhr.setRequestHeader("apikey", SUPABASE_ANON_KEY);
    xhr.setRequestHeader("Authorization", "Bearer " + accessToken);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          return cb(null, JSON.parse(xhr.responseText) === true);
        } catch (e) {
          return cb("فشل قراءة صلاحية الأدمن", false);
        }
      }
      cb("تعذر التحقق من صلاحية الأدمن (HTTP " + xhr.status + ")", false);
    };
    xhr.onerror = function () {
      cb("خطأ في الاتصال بالشبكة", false);
    };
    xhr.send("{}");
  }

  function performLogin(emailVal, passwordVal, remember) {
    setMsg("login-msg", "جاري تسجيل الدخول...", false);
    api("POST", "/auth/v1/token?grant_type=password", { email: emailVal, password: passwordVal }, false, function (err, data) {
      if (err || !data || !data.access_token) {
        setMsg("login-msg", err || "فشل تسجيل الدخول", true);
        return;
      }
      checkIsAdmin(data.access_token, function (admErr, isAdmin) {
        if (admErr || !isAdmin) {
          setSession(null);
          showAuth();
          setMsg("login-msg", admErr || "هذا الحساب غير مخوّل لدخول لوحة الإدارة", true);
          return;
        }
        try {
          if (remember) localStorage.setItem(EMAIL_KEY, emailVal);
          else localStorage.removeItem(EMAIL_KEY);
        } catch (e) {}
        setSession(data);
        setMsg("login-msg", "", false);
        $("password").value = "";
        showPanel();
      });
    });
  }

  function start() {
    load(["i18n", "ui"].concat(page ? ["pages/" + page] : []));
  }

  // جلب الإعدادات من جدول config في Supabase
  var x = new XMLHttpRequest();
  x.open("GET", window.SB.url + "/rest/v1/config?select=*&order=id.asc&limit=1", true);
  x.setRequestHeader("apikey", window.SB.key);
  x.setRequestHeader("Authorization", "Bearer " + window.SB.key);

  x.onload = function () {
    if (x.status >= 200 && x.status < 300) {
      try {
        var rows = JSON.parse(x.responseText);
        window.CFG = Array.isArray(rows) && rows.length > 0 ? rows[0].data || rows[0] : {};
      } catch (e) {
        console.error("Invalid config response from Supabase", e);
        window.CFG = {};
      }
    } else {
      console.error("Failed to fetch config from Supabase:", x.status, x.responseText);
      window.CFG = {};
    }
    start();
  };

  x.onerror = function () {
    console.error("Network error while loading config from Supabase");
    window.CFG = {};
    start();
  };

  x.send();
})();
