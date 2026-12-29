var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var header = document.querySelector('.site-header');
var progress = document.querySelector('.progress');
var menuButton = document.querySelector('.menu-button');

document.querySelectorAll('[data-year]').forEach(function (el) {
  el.textContent = new Date().getFullYear();
});

/* Scroll: header background, progress line, hero parallax, "About" highlight */
function onScroll() {
  var y = window.scrollY;
  var solid = y > 12 || document.body.classList.contains('menu-open');
  ['border-white/10', 'bg-navy/85', 'backdrop-blur-xl'].forEach(function (name) {
    header.classList.toggle(name, solid);
  });
  header.classList.toggle('border-transparent', !solid);

  var room = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = 'scaleX(' + (room > 0 ? y / room : 0) + ')';

  var hero = document.querySelector('[data-hero]');
  if (hero && !calm) {
    var ratio = Math.min(y / hero.offsetHeight, 1);
    hero.querySelectorAll('[data-parallax]').forEach(function (layer) {
      layer.style.transform = 'translateY(' + ratio * layer.dataset.parallax + 'px)';
    });
  }

  var about = document.getElementById('about');
  if (about) {
    var box = about.getBoundingClientRect();
    var line = window.innerHeight * 0.4;
    var inAbout = box.top < line && box.bottom > line;
    document.querySelectorAll('.nav-item').forEach(function (link) {
      var current = link.getAttribute('href') === (inAbout ? 'index.html#about' : 'index.html');
      if (current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Mobile menu */
function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', open);
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  onScroll();
}
menuButton.addEventListener('click', function () {
  setMenu(!document.body.classList.contains('menu-open'));
});
document.querySelectorAll('#mobile-nav a').forEach(function (link) {
  link.addEventListener('click', function () { setMenu(false); });
});
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') setMenu(false);
});

/* Reveal sections and headings as they scroll into view */
var watcher = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (!entry.isIntersecting) return;
    var el = entry.target;
    var delay = Number(el.dataset.reveal) || 0;
    el.style.transitionDelay = delay + 's';
    el.classList.add('shown');
    watcher.unobserve(el);
    // clear the delay afterwards so hover effects stay quick
    setTimeout(function () { el.style.transitionDelay = ''; }, (delay + 1) * 1000);
  });
}, { rootMargin: '0px 0px -60px 0px' });
document.querySelectorAll('[data-reveal], .words').forEach(function (el) { watcher.observe(el); });

/* Buttons lean towards the mouse */
document.querySelectorAll('.magnetic').forEach(function (wrap) {
  wrap.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || calm) return;
    var r = wrap.getBoundingClientRect();
    wrap.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.22 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.3 + 'px)';
  });
  wrap.addEventListener('pointerleave', function () { wrap.style.transform = ''; });
});

/* Glow that follows the pointer on service cards */
document.querySelectorAll('.card').forEach(function (card) {
  card.addEventListener('pointermove', function (e) {
    var r = card.getBoundingClientRect();
    card.style.setProperty('--x', e.clientX - r.left + 'px');
    card.style.setProperty('--y', e.clientY - r.top + 'px');
  });
});

/* Photos that cannot load show their designed fallback */
document.querySelectorAll('.photo img').forEach(function (img) {
  function fail() {
    img.hidden = true;
    img.parentNode.querySelector('.photo-fallback').hidden = false;
  }
  if (img.complete && !img.naturalWidth) fail();
  img.addEventListener('error', fail);
});

/* Animated network behind the dark sections */
document.querySelectorAll('canvas.network').forEach(function (canvas) {
  var g = canvas.getContext('2d');
  var density = Number(canvas.dataset.density) || 1;
  var width = 0, height = 0, dots = [], frame = 0, visible = true;

  function resize() {
    var ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    var count = Math.min(90, Math.round((width * height) / 16000 * density));
    dots = [];
    for (var i = 0; i < count; i++) {
      dots.push({
        x: Math.random() * width, y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.6 + 0.6
      });
    }
  }

  function circle(x, y, r, color) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }

  function draw(time) {
    g.clearRect(0, 0, width, height);
    dots.forEach(function (a, i) {
      if (!calm) {
        a.x = (a.x + a.vx + width) % width;
        a.y = (a.y + a.vy + height) % height;
      }
      for (var j = i + 1; j < dots.length; j++) {
        var b = dots[j];
        var distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance > 140) continue;
        g.strokeStyle = 'rgba(110,140,255,' + (1 - distance / 140) * 0.3 + ')';
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
        if ((i * 7 + j) % 29 === 0 && !calm) {
          var k = (time / 2600 + i / 9) % 1;
          circle(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, 1.8, '#22D3EE');
        }
      }
      circle(a.x, a.y, a.r, i % 5 === 0 ? 'rgba(34,211,238,.8)' : 'rgba(170,185,255,.55)');
    });
  }

  function loop(time) {
    draw(time);
    frame = visible ? requestAnimationFrame(loop) : 0;
  }

  new ResizeObserver(function () { resize(); draw(0); }).observe(canvas);
  new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    if (visible && !calm && !frame) frame = requestAnimationFrame(loop);
  }).observe(canvas);
});

/* Enquiry form: open the message in WhatsApp or in the email app */
var form = document.getElementById('contact-form');
if (form) {
  var chosen = new URLSearchParams(window.location.search).get('service');
  if (chosen) form.elements.service.value = chosen;

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var data = new FormData(form);
    var text = 'Name: ' + data.get('name') + '\nEmail: ' + data.get('email') +
      '\nService: ' + data.get('service') + '\n\n' + data.get('details');

    if (event.submitter && event.submitter.value === 'email') {
      window.location.href = 'mailto:' + form.dataset.email +
        '?subject=' + encodeURIComponent('Project enquiry: ' + data.get('service')) +
        '&body=' + encodeURIComponent(text);
    } else {
      window.open('https://wa.me/' + form.dataset.whatsapp + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    }
  });
}
