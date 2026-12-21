(function () {
  var grid = document.getElementById("f-grid");
  var empty = document.getElementById("f-empty");

  function render() {
    var ids = UI.Favs.list();
    grid.innerHTML = "";
    grid.hidden = !ids.length;
    empty.hidden = ids.length > 0;
    if (!ids.length) return;
    UI.loadByIds(ids, function (list) {
      // نحافظ على ترتيب الإضافة، وأي منتج انحذف من الأدمن بيختفي
      list.sort(function (a, b) {
        return ids.indexOf(Number(a.id)) - ids.indexOf(Number(b.id));
      });
      grid.innerHTML = "";
      grid.hidden = !list.length;
      empty.hidden = list.length > 0;
      list.forEach(function (p, i) {
        grid.appendChild(UI.productCard(p, i, render));
      });
    });
  }
  render();
})();
