(function () {
  var grid = document.getElementById("brands-grid");
  UI.loadBrands(function (list) {
    list.forEach(function (b, i) {
      grid.appendChild(UI.brandTile(b, i));
    });
  });
})();
