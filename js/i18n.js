(function () {
  var CFG = window.CFG || {};
  var KEY = "althika_lang";

  var dict = {
    en: {
      home: "Home",
      brands: "Brands",
      favorites: "Favorites",
      bag: "Bag",
      contact: "Contact",
      openMenu: "Open menu",
      close: "Close",
      theme: "Theme",
      themeDark: "Night",
      themeLight: "Day",
      language: "Language",
      menu: "Menu",
      quickLinks: "Quick links",
      followUs: "Follow us",

      heroTitle: "A world of fragrance, curated for you",
      heroSub: "Discover fragrance houses, save favorites and order in a calm, guided way.",
      searchPh: "Search perfumes or brands…",
      searchVoice: "Voice search",
      searchEmpty: "No perfumes match your search.",
      mainBrands: "Main Brands",
      topTrending: "Top Trending",
      browseCollection: "Browse the collection",
      featured: "Featured fragrances",
      viewAll: "View all",
      allBrands: "All brands",
      brandsSub: "Fragrance houses we carry",

      backBrands: "Brands",
      collection: "{name} collection",
      filter: "Filter",
      sort: "Sort",
      sortLabel: "Sort: {x}",
      sortFeatured: "Featured",
      sortPriceLow: "Price: low to high",
      sortPriceHigh: "Price: high to low",
      sortName: "Name A–Z",
      concentration: "Concentration",
      size: "Size",
      all: "All",
      apply: "Apply",
      reset: "Reset",
      noItems: "No items here yet.",

      price: "Price",
      askPrice: "Ask for price",
      from: "From",
      ml: "ml",
      addToBag: "Add to Bag",
      orderWhatsapp: "Order via WhatsApp",
      added: "Added {qty} × {name} to your bag",
      addFav: "Add to favorites",
      removeFav: "Remove from favorites",
      notFound: "Product not found",
      totalFor: "Total: {x}",
      moreFrom: "More from {name}",
      back: "Back",
      share: "Share",

      bagTitle: "Your Bag",
      bagSub: "Review your picks before ordering",
      items: "items",
      total: "Total",
      bagEmptyTitle: "Your bag is empty",
      bagEmptyText: "Browse our brands and add your favorite fragrances.",
      browseBrands: "Browse brands",
      clearBag: "Clear bag",
      remove: "Remove",
      confirmClear: "Clear all items?",
      yourName: "Your name",
      yourNotes: "Notes",
      optional: "(optional)",

      favTitle: "Favorites",
      favEmptyTitle: "No favorites yet",
      favEmptyText: "Tap the heart on any perfume to save it here.",

      contactTitle: "Contact Us",
      contactSub: "Questions or special requests? We're happy to help.",
      whatsapp: "WhatsApp",
      instagram: "Instagram",
      facebook: "Facebook",
      phone: "Phone",
      chatWhatsapp: "Chat on WhatsApp",
      address: "Address",
      hours: "Opening hours",
      getDirections: "Get directions",
      yourMessage: "Your message",
      sendMessage: "Send via WhatsApp",
      errMessage: "Please write a message.",

      footerCopy: "© {year} {name}. All rights reserved.",
    },
    ar: {
      home: "الرئيسية",
      brands: "الماركات",
      favorites: "المفضلة",
      bag: "السلة",
      contact: "تواصل معنا",
      openMenu: "فتح القائمة",
      close: "إغلاق",
      theme: "المظهر",
      themeDark: "ليلي",
      themeLight: "نهاري",
      language: "اللغة",
      menu: "القائمة",
      quickLinks: "روابط سريعة",
      followUs: "تابعنا",

      heroTitle: "عالم من العطور، مختار لأجلك",
      heroSub: "اكتشف بيوت العطور، احفظ مفضلاتك واطلب بطريقة هادئة وسهلة.",
      searchPh: "ابحث عن عطر أو ماركة…",
      searchVoice: "بحث صوتي",
      searchEmpty: "ما في عطور مطابقة لبحثك.",
      mainBrands: "الماركات الرئيسية",
      topTrending: "الأكثر رواجاً",
      browseCollection: "تصفّح المجموعة",
      featured: "عطور مميزة",
      viewAll: "عرض الكل",
      allBrands: "كل الماركات",
      brandsSub: "بيوت العطور المتوفرة عنا",

      backBrands: "الماركات",
      collection: "مجموعة {name}",
      filter: "تصفية",
      sort: "ترتيب",
      sortLabel: "ترتيب: {x}",
      sortFeatured: "المميز",
      sortPriceLow: "السعر: من الأقل للأعلى",
      sortPriceHigh: "السعر: من الأعلى للأقل",
      sortName: "الاسم أ–ي",
      concentration: "التركيز",
      size: "الحجم",
      all: "الكل",
      apply: "تطبيق",
      reset: "إعادة ضبط",
      noItems: "ما في منتجات هون لسا.",

      price: "السعر",
      askPrice: "اسأل عن السعر",
      from: "من",
      ml: "مل",
      addToBag: "أضف للسلة",
      orderWhatsapp: "اطلب عبر واتساب",
      added: "تمت إضافة {qty} × {name} للسلة",
      addFav: "أضف للمفضلة",
      removeFav: "احذف من المفضلة",
      notFound: "المنتج غير موجود",
      totalFor: "المجموع: {x}",
      moreFrom: "المزيد من {name}",
      back: "رجوع",
      share: "مشاركة",

      bagTitle: "سلتك",
      bagSub: "راجع اختياراتك قبل الطلب",
      items: "منتجات",
      total: "المجموع",
      bagEmptyTitle: "سلتك فاضية",
      bagEmptyText: "تصفّح الماركات وضيف عطورك المفضلة.",
      browseBrands: "تصفّح الماركات",
      clearBag: "تفريغ السلة",
      remove: "حذف",
      confirmClear: "تفريغ كل المنتجات؟",
      yourName: "اسمك",
      yourNotes: "ملاحظات",
      optional: "(اختياري)",

      favTitle: "المفضلة",
      favEmptyTitle: "ما في مفضلة لسا",
      favEmptyText: "اضغط على القلب بأي عطر لتحفظه هون.",

      contactTitle: "تواصل معنا",
      contactSub: "عندك سؤال أو طلب خاص؟ منكون سعداء بمساعدتك.",
      whatsapp: "واتساب",
      instagram: "إنستغرام",
      facebook: "فيسبوك",
      phone: "الهاتف",
      chatWhatsapp: "راسلنا على واتساب",
      address: "العنوان",
      hours: "ساعات الدوام",
      getDirections: "الاتجاهات",
      yourMessage: "رسالتك",
      sendMessage: "إرسال عبر واتساب",
      errMessage: "اكتب رسالتك لو سمحت.",

      footerCopy: "© {year} {name}. جميع الحقوق محفوظة.",
    },
  };

  var lang = CFG.defaultLang === "ar" ? "ar" : "en";
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === "ar" || saved === "en") lang = saved;
  } catch (e) {}

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  function t(key, vars) {
    var text = (dict[lang] && dict[lang][key]) || dict.en[key] || key;
    if (vars)
      Object.keys(vars).forEach(function (k) {
        text = text.replace("{" + k + "}", vars[k]);
      });
    return text;
  }

  // اسم/وصف حسب اللغة: name_ar إذا عربي وإلا name
  function pick(obj, field) {
    if (!obj) return "";
    return obj[field + "_" + lang] || obj[field] || "";
  }

  // نص من config على شكل { "en": "...", "ar": "..." }
  function cfgText(o) {
    if (!o) return "";
    if (typeof o === "string") return o;
    return o[lang] || o.en || o.ar || "";
  }

  // ترجمة بلغة محددة (للشريط السفلي ثنائي اللغة)
  function tl(l, key) {
    return (dict[l] && dict[l][key]) || dict.en[key] || key;
  }

  function apply(root) {
    root = root || document;
    [].forEach.call(root.querySelectorAll("[data-i18n]"), function (n) {
      n.textContent = t(n.getAttribute("data-i18n"));
    });
    [].forEach.call(root.querySelectorAll("[data-i18n-placeholder]"), function (n) {
      n.setAttribute("placeholder", t(n.getAttribute("data-i18n-placeholder")));
    });
    [].forEach.call(root.querySelectorAll("[data-i18n-aria]"), function (n) {
      n.setAttribute("aria-label", t(n.getAttribute("data-i18n-aria")));
    });
  }

  function set(l) {
    try {
      localStorage.setItem(KEY, l);
    } catch (e) {}
    location.reload();
  }
  function toggle() {
    set(lang === "ar" ? "en" : "ar");
  }

  window.i18n = { set: set, lang: lang, t: t, tl: tl, pick: pick, cfgText: cfgText, apply: apply, toggle: toggle };
  apply(document);
})();
