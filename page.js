// Small page niceties: time-based greeting and real 30-day chart dates.
(function () {
  var h = new Date().getHours();
  var part = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  document.getElementById('greeting').textContent = 'Good ' + part + ', Piyush';

  var fmt = function (d) {
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };
  var to = new Date();
  var from = new Date(to); from.setDate(to.getDate() - 29);
  document.getElementById('dFrom').textContent = fmt(from);
  document.getElementById('dTo').textContent = fmt(to);
})();
