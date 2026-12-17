// Replaces the bits of Wix's runtime the static copy still needs.
// Loaded in <head>: flag JS as on right away (css/static-fixes.css shows animated
// content when it is off), then wire things up once the page has loaded.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
  initDropdowns();
  initEntranceAnimations();
});

// Header dropdown menus: Wix fills the "moreContainer" from each item's hidden sub-list on hover.
function initDropdowns() {
  [].forEach.call(document.querySelectorAll('wix-dropdown-menu'), function (menu) {
    var wrap = document.getElementById(menu.id + 'dropWrapper');
    var more = document.getElementById(menu.id + 'moreContainer');
    if (!wrap || !more) return;
    var timer, openLi = null;
    function hide() {
      openLi = null; more.innerHTML = '';
      wrap.setAttribute('data-dropdown-shown', 'false'); wrap.classList.remove('mmODQd');
      [].forEach.call(menu.querySelectorAll('a[aria-expanded]'), function (a) { a.setAttribute('aria-expanded', 'false'); });
    }
    function show(li) {
      clearTimeout(timer);
      if (openLi === li) return;
      var links = li.querySelectorAll(':scope ul a');
      if (!links.length) { hide(); return; }
      openLi = li; more.innerHTML = '';
      [].forEach.call(links, function (a, i) {
        var item = document.createElement('li');
        item.className = 'NV2Ozs CUYeWp';
        item.setAttribute('data-dropdown', 'true');
        item.setAttribute('data-listposition', links.length === 1 ? 'dropLonely' : i === 0 ? 'top' : i === links.length - 1 ? 'bottom' : '');
        item.style.minWidth = li.offsetWidth + 8 + 'px';
        item.innerHTML = '<a class="qMvpu5" href="' + a.getAttribute('href') + '"><div class="EWeavx"><div><p class="wGxoBM" style="min-width:0;line-height:36px"></p></div></div></a>';
        item.querySelector('p').textContent = a.textContent;
        more.appendChild(item);
      });
      wrap.classList.add('mmODQd');
      wrap.setAttribute('data-dropdown-shown', 'true');
      var base = (wrap.offsetParent || menu).getBoundingClientRect(), r = li.getBoundingClientRect();
      var left = r.left - base.left + (r.width - more.offsetWidth) / 2;
      wrap.style.inset = li.offsetHeight + 'px auto auto ' + left + 'px';
      var top = li.querySelector('a[aria-haspopup]'); if (top) top.setAttribute('aria-expanded', 'true');
    }
    [].forEach.call(menu.querySelectorAll('li[data-index]'), function (li) {
      if (more.contains(li)) return;
      li.addEventListener('mouseenter', function () { show(li); });
      var btn = li.querySelector('button');
      if (btn) btn.addEventListener('click', function (e) { e.preventDefault(); openLi === li ? hide() : show(li); });
    });
    menu.addEventListener('mouseleave', function () { timer = setTimeout(hide, 150); });
    wrap.addEventListener('mouseenter', function () { clearTimeout(timer); });
  });
}

// Entrance animations: Wix CSS keeps them paused until JS starts them; play each as it scrolls into view.
function initEntranceAnimations() {
  var els = [].filter.call(document.querySelectorAll('[id^="comp-"]'), function (el) {
    var cs = getComputedStyle(el);
    return cs.animationName && cs.animationName !== 'none' && cs.animationPlayState === 'paused';
  });
  function done(el) { el.setAttribute('data-motion-enter', 'done'); el.style.animationPlayState = ''; }
  if (!('IntersectionObserver' in window)) { els.forEach(done); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.style.animationPlayState = 'running';
      e.target.addEventListener('animationend', function () { done(e.target); }, { once: true });
    });
  }, { threshold: 0.1 });
  els.forEach(function (el) { io.observe(el); });
}
