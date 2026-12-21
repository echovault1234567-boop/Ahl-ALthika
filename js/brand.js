/* Ahl Althika: شاشة البداية (رسم القنينة بالذهبي) — الاسم بيتعبّى من الإعدادات بعد تحميلها */
(function () {
  var MARK =
    '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="p" d="M24 8h16v11H24z"/>' +
    '<path class="p" d="M16 25h32a6 6 0 0 1 6 6v19a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6V31a6 6 0 0 1 6-6z"/>' +
    '<circle class="f" cx="32" cy="41" r="5"/></svg>';

  var LOGO = {
    mark: function () {
      return MARK;
    },
  };
  if (typeof window !== "undefined") window.LOGO = LOGO;
  if (typeof document === "undefined" || !document.body) return;

  try {
    if (sessionStorage.getItem("althika_splash")) return;
    sessionStorage.setItem("althika_splash", "1");
  } catch (e) {}

  var sp = document.createElement("div");
  sp.id = "splash";
  sp.innerHTML = '<div class="sp-in">' + MARK + '<div class="sp-name" data-brand-name></div><div class="sp-tag" data-brand-tag></div></div>';
  document.body.appendChild(sp);
  document.body.style.overflow = "hidden";

  var done = false;
  function end() {
    if (done) return;
    done = true;
    sp.classList.add("out");
    document.body.style.overflow = "";
    setTimeout(function () {
      sp.remove();
    }, 800);
  }
  sp.addEventListener("click", end);
  setTimeout(end, 2600);
})();
