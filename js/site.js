// Replaces the bits of Wix's runtime the static copy still needs.
// Loaded in <head>: flag JS as on right away (css/static-fixes.css shows animated
// content when it is off), then wire things up once the page has loaded.
document.documentElement.classList.add('js');

// Site root, worked out from this script's own address (…/js/site.js), so links work from any page.
var SITE_ROOT = (document.currentScript && document.currentScript.src || '').replace(/js\/site\.js(?:[?#].*)?$/, '');
var SITE_EMAIL = 'admin@readingbooksinitiative.com';

document.addEventListener('DOMContentLoaded', function () {
  initDropdowns();
  initEntranceAnimations();
  initReveal();
  initEmailButtons();
  initSkipLink();
  initContactForm();
  initDonationForm();
  initVideoButtons();
  initShareButtons();
});

// "Skip to Main Content" is a Wix button: move focus to the main content.
function initSkipLink() {
  [].forEach.call(document.querySelectorAll('button'), function (b) {
    if (b.textContent.trim() !== 'Skip to Main Content') return;
    b.addEventListener('click', function () {
      var main = document.querySelector('main');
      if (!main) return;
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      main.focus();
    });
  });
}

// Contact form: Wix posted it to its servers. Open a pre-filled email to the site instead.
function initContactForm() {
  [].forEach.call(document.querySelectorAll('form[action^="mailto:"]'), function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.reportValidity && !form.reportValidity()) return;
      function val(sel) { var el = form.querySelector(sel); return el ? el.value.trim() : ''; }
      var name = (val('[name="first-name"]') + ' ' + val('[name="last-name"]')).trim();
      var email = val('[name="email"]');
      var body = val('textarea') + '\n\n— ' + (name || 'Website visitor') + (email ? ' <' + email + '>' : '');
      var subject = 'Message from the website' + (name ? ' — ' + name : '');
      window.location.href = 'mailto:' + SITE_EMAIL + '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
    });
  });
}

// Home page "Make a donation" box: Wix's payment widget. Keep its look, make the choices work,
// and send the donor to PayPal (the same account as the "Donate with PayPal" button).
function initDonationForm() {
  var groups = document.querySelectorAll('[role="radiogroup"]');
  var paypal = document.querySelector('form.paypal-donate');
  if (!groups.length || !paypal) return;
  var button = null;
  [].forEach.call(document.querySelectorAll('button'), function (b) {
    if (/^Donate\b/.test(b.textContent.trim())) button = b;
  });
  if (!button) return;
  var SELECTED = 'SelectableContainerInputcomponent1622204446--selected';

  // Wix draws the chosen option with different component ids; swap them to move the highlight.
  function idsOf(wrap) { return [].map.call(wrap.querySelectorAll('[id]'), function (el) { return el; }); }
  function key(el) { return el.id.replace(/__.*$/, ''); }
  function retag(el, from, to) {
    if (from === to) return;
    el.id = el.id.replace(from + '__', to + '__');
    [].slice.call(el.classList).forEach(function (c) {
      if (c.indexOf(from) === 0) { el.classList.remove(c); el.classList.add(to + c.slice(from.length)); }
    });
  }
  function setupGroup(group) {
    var wraps = [].filter.call(group.children, function (w) { return w.querySelector('input[type="radio"]'); });
    // Wix draws each button on top of its (zero-size) radio input, so pass clicks on the button to it.
    wraps.forEach(function (w) {
      w.classList.add('donate-choice');
      w.addEventListener('click', function (e) {
        if (e.target.closest('input, label')) return;
        var input = w.querySelector('input');
        input.focus({ preventScroll: true });
        input.click();
      });
    });
    // Start from the choice drawn in the page (a reload can restore a different one).
    wraps.forEach(function (w) { var i = w.querySelector('input'); i.checked = i.defaultChecked; });
    var on = wraps.filter(function (w) { return w.querySelector('input').checked; })[0];
    var off = wraps.filter(function (w) { return w !== on; })[0];
    if (!on || !off) return;
    var onKeys = idsOf(on).map(key), offKeys = idsOf(off).map(key);
    if (onKeys.length !== offKeys.length) return;
    wraps.forEach(function (w) {
      var input = w.querySelector('input');
      input.removeAttribute('readonly');
      input.addEventListener('change', function () {
        if (!input.checked || w === on) return;
        idsOf(on).forEach(function (el, i) { retag(el, onKeys[i], offKeys[i]); });
        idsOf(w).forEach(function (el, i) { retag(el, offKeys[i], onKeys[i]); });
        var r = on.querySelector('.wixui-selectable-container-input'); if (r) r.classList.remove(SELECTED);
        r = w.querySelector('.wixui-selectable-container-input'); if (r) r.classList.add(SELECTED);
        on = w;
        updateButton();
      });
    });
  }
  [].forEach.call(groups, setupGroup);

  function chosen(word) {
    var input = document.querySelector('[role="radiogroup"] input[type="radio"][id*="__' + word + '"]:checked');
    return input ? input.id : '';
  }
  function amount() {
    if (isOther()) {
      var typed = otherInput.value.replace(/[$,\s]/g, '');
      return /^\d+(\.\d{1,2})?$/.test(typed) && Number(typed) >= 1 ? Number(typed).toFixed(2).replace('.00', '') : '';
    }
    var m = chosen('amount').match(/__amount-\d+-(\d+)--/);
    return m ? m[1] : '';
  }
  function isOther() { return /customAmount/.test(chosen('amount')); }

  // "Other": a box to type the amount, shown only while that choice is selected.
  var other = document.createElement('div');
  other.className = 'donate-other';
  other.hidden = true;
  other.innerHTML = '<label for="donate-other-amount">Your amount in US dollars</label>' +
    '<input id="donate-other-amount" type="text" inputmode="decimal" autocomplete="off" maxlength="10" aria-describedby="donate-other-error">' +
    '<p id="donate-other-error" class="donate-other__error" role="alert"></p>';
  var otherInput = other.querySelector('input');
  var otherError = other.querySelector('p');
  var amountGroup = [].filter.call(groups, function (g) { return g.querySelector('input[id*="__amount"]'); })[0];
  if (!amountGroup) return;
  amountGroup.insertAdjacentElement('afterend', other);
  function showError(text) {
    otherError.textContent = text;
    otherInput.setAttribute('aria-invalid', text ? 'true' : 'false');
  }
  otherInput.addEventListener('input', function () { showError(''); updateButton(); });

  // Comment box: keep its "0/100" counter up to date.
  var comment = button.closest('section, main').querySelector('textarea');
  var counter = comment && [].filter.call(comment.closest('[role="group"], section, main').querySelectorAll('p'), function (p) {
    return /^\d+\/100$/.test(p.textContent.trim());
  })[0];
  function updateCounter() { if (counter) counter.textContent = comment.value.length + '/100'; }
  if (comment) { comment.addEventListener('input', updateCounter); updateCounter(); }

  var label = button.querySelector('.wixui-button__label') || button;
  function updateButton() {
    var a = amount();
    other.hidden = !isOther();
    var text = a ? 'Donate $' + Number(a).toLocaleString('en-US', { minimumFractionDigits: a.indexOf('.') > 0 ? 2 : 0 }) + ' ' : 'Donate ';
    label.textContent = text;
    button.setAttribute('aria-label', text);
  }

  updateButton();

  button.addEventListener('click', function () {
    var a = amount();
    if (!a) {
      showError('Please enter an amount of $1 or more, for example 75.');
      otherInput.focus();
      return;
    }
    var yearly = /frequency-YEAR/.test(chosen('frequency'));
    var form = paypal.cloneNode(true);
    form.removeAttribute('class');
    form.hidden = true;
    function set(name, value) {
      var el = form.querySelector('[name="' + name + '"]');
      if (!el) { el = document.createElement('input'); el.type = 'hidden'; el.name = name; form.appendChild(el); }
      el.value = value;
    }
    var image = form.querySelector('input[type="image"]'); if (image) image.remove();
    if (yearly) {   // yearly gift: a PayPal subscription renewed every year
      set('cmd', '_xclick-subscriptions'); set('a3', a); set('p3', '1'); set('t3', 'Y'); set('src', '1');
    } else {
      set('amount', a);
    }
    // PayPal shows the item name to the donor and in the payment details (127 characters at most).
    var note = comment ? comment.value.replace(/\s+/g, ' ').trim().slice(0, 100) : '';
    if (note) { set('item_name', 'Donation (comment: ' + note + ')'); set('charset', 'utf-8'); }
    document.body.appendChild(form);
    form.submit();
    form.remove();
  });
}

// Podcast page: the video player was Wix's. Open each video on YouTube instead.
function initVideoButtons() {
  function videoId(el) {
    for (var n = el; n && n !== document.body; n = n.parentElement) {
      var ids = {}, list = [];
      (n.innerHTML.match(/i\.ytimg\.com\/vi\/([\w-]+)/g) || []).forEach(function (m) {
        var id = m.split('/').pop(); if (!ids[id]) { ids[id] = 1; list.push(id); }
      });
      if (list.length === 1) return list[0];
      if (list.length > 1) return null;
    }
    return null;
  }
  if (!document.querySelector('[data-hook="video-list-thumb-wrapper"]')) return;
  // Each video's play button and title button sit in the smallest block that holds just its thumbnail.
  [].forEach.call(document.querySelectorAll('main button'), function (b) {
    var id = videoId(b);
    if (!id) return;
    b.addEventListener('click', function (e) {
      e.preventDefault();
      window.open('https://www.youtube.com/watch?v=' + id, '_blank', 'noopener');
    });
  });
}

// Event pages: the Facebook share icon was a Wix button.
function initShareButtons() {
  var canonical = document.querySelector('link[rel="canonical"]');
  var url = canonical ? canonical.href : location.href;
  [].forEach.call(document.querySelectorAll('button[data-hook="social-share-icon-facebook"]'), function (b) {
    b.addEventListener('click', function () {
      window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url), '_blank', 'noopener');
    });
  });
}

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
  // css/modern.css swaps Wix's dated glide (snap visible, slow 150px slide) for a short fade-and-slide.
  els.forEach(function (el) { el.classList.add('rbi-enter'); });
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

// Cards fade and rise into view as they scroll in, a row at a time.
// Only elements marked here are hidden first, so without JS (or this function) everything shows.
function initReveal() {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var selector = '.act-card, .podcast-link, .contact-card, ' +
    '#comp-mb8jjs4m [data-hook="video-list-thumb-wrapper"]';
  var els = [].slice.call(document.querySelectorAll(selector));
  if (!els.length) return;
  var io = new IntersectionObserver(function (entries) {
    var shown = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.style.transitionDelay = Math.min(shown++, 4) * 90 + 'ms';
      e.target.classList.add('is-revealed');
      e.target.addEventListener('transitionend', function () {
        e.target.style.transitionDelay = '';
        e.target.classList.remove('reveal', 'is-revealed');
      }, { once: true });
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(function (el) {
    // Already on screen at load: show it right away rather than flashing it out and back in.
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return;
    el.classList.add('reveal');
    io.observe(el);
  });
}

// Email buttons are mailto: links, which do nothing visible on devices with no mail app set up.
// Keep the link, and also copy the address and show it in a note next to the button.
function initEmailButtons() {
  [].forEach.call(document.querySelectorAll('a.act-button[href^="mailto:"], a.contact-card__email[href^="mailto:"]'), function (a) {
    var address = decodeURIComponent(a.getAttribute('href').slice(7).split('?')[0]);
    var note = document.createElement('p');
    note.className = 'email-note';
    note.setAttribute('role', 'status');
    note.hidden = true;
    a.insertAdjacentElement('afterend', note);
    a.addEventListener('click', function () {
      function show(copied) {
        note.textContent = (copied ? 'Copied ' : 'Email ') + address +
          (copied ? '. Paste it into your email if no email app opened.' : ' to join.');
        note.hidden = false;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(address).then(function () { show(true); }, function () { show(false); });
      } else {
        show(false);
      }
    });
  });
}
