/* هوية — app.js. Vanilla, no dependencies. */
(function () {
  'use strict';
  var API = 'https://instinct-api.vercel.app/api/huwiyya';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- language ---------------- */
  var COPY = {
    ar: { title: 'هوية — استوديو تصميم يقرأ التراث بعين الغد', desc: 'هوية استوديو تصميم في الرياض. نبني علامات سعودية حديثة من النقش والطين واللون والحكاية.' },
    en: { title: 'Huwiyya — a studio that reads heritage with tomorrow in mind', desc: 'Huwiyya is a design studio in Riyadh. We build modern Saudi brands out of pattern, clay, colour and story.' }
  };
  var lang = 'ar';
  try { lang = localStorage.getItem('huwiyya-lang') || 'ar'; } catch (e) { lang = 'ar'; }

  function applyLang(next, persist) {
    lang = next === 'en' ? 'en' : 'ar';
    var isEn = lang === 'en';
    root.lang = lang;
    root.dir = isEn ? 'ltr' : 'rtl';

    document.querySelectorAll('[data-en]').forEach(function (el) {
      if (!el.hasAttribute('data-ar')) el.setAttribute('data-ar', el.textContent);
      var ar = el.getAttribute('data-ar');
      el.textContent = isEn ? el.getAttribute('data-en') : ar;
    });
    document.querySelectorAll('[data-ph-en]').forEach(function (el) {
      if (!el.hasAttribute('data-ph-ar')) el.setAttribute('data-ph-ar', el.getAttribute('placeholder') || '');
      el.setAttribute('placeholder', isEn ? el.getAttribute('data-ph-en') : el.getAttribute('data-ph-ar'));
    });
    document.title = COPY[lang].title;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', COPY[lang].desc);
    var btn = document.getElementById('langBtn');
    if (btn) { btn.textContent = isEn ? 'AR' : 'EN'; btn.setAttribute('aria-label', isEn ? 'التبديل إلى العربية' : 'Switch to English'); }
    if (persist) { try { localStorage.setItem('huwiyya-lang', lang); } catch (e) {} }
    if (window.__huwiyyaRenderCase) window.__huwiyyaRenderCase();
  }

  /* ---------------- top bar + menu ---------------- */
  var topbar = document.getElementById('topbar');
  var nav = document.getElementById('nav');
  var menuBtn = document.getElementById('menuBtn');

  function onScroll() {
    if (topbar) topbar.classList.toggle('is-stuck', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* active section */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------------- reveal ---------------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- hero stage (CSS parallax, no WebGL) ----------------
   * The same two cards and sun disc as the poster, moved with CSS 3D only:
   * pointer input sets a target angle, a rAF loop lerps toward it so the
   * motion has the same damping the WebGL version had, and the cards float on
   * their own CSS keyframes. No canvas, no module, nothing to compile. */
  var stage = document.getElementById('stage');
  var stageInner = document.getElementById('stageInner');
  var stageRaf = null, stageVisible = true;
  var sTx = 0, sTy = 0, sCx = 0, sCy = 0, sT0 = performance.now();

  if (stage && stageInner && !reduce) {
    var ampX = window.innerWidth < 700 ? 5 : 9;
    var ampY = window.innerWidth < 700 ? 4 : 7;

    function stageLoop(now) {
      sCx += (sTx - sCx) * 0.06;
      sCy += (sTy - sCy) * 0.06;
      var t = (now - sT0) / 1000;
      var ry = sCx * ampX + Math.sin(t * 0.35) * 1.3;
      var rx = -sCy * ampY + Math.cos(t * 0.28) * 0.8;
      stageInner.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      stageInner.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      stageRaf = stageVisible ? requestAnimationFrame(stageLoop) : null;
    }
    function stageStart() {
      if (!stageRaf) stageRaf = requestAnimationFrame(stageLoop);
    }
    function stageStop() {
      if (stageRaf) cancelAnimationFrame(stageRaf);
      stageRaf = null;
    }

    window.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      sTx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / r.width));
      sTy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / r.height));
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          stageVisible = en.isIntersecting;
          if (en.isIntersecting) stageStart(); else stageStop();
        });
      }, { rootMargin: '120px 0px' }).observe(stage);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stageStop(); else if (stageVisible) stageStart();
    });

    window.addEventListener('resize', function () {
      ampX = window.innerWidth < 700 ? 5 : 9;
      ampY = window.innerWidth < 700 ? 4 : 7;
    }, { passive: true });

    stageStart();
  }


  /* ---------------- scroll cue ----------------
   * The cue sits on the bottom edge of the first screen. When the hero's own
   * content reaches that line (a tall headline in one language), there is
   * already something below the fold, so the cue steps out of the way. */
  var cue = document.querySelector('.scroll-hint');
  function fitCue() {
    if (!cue) return;
    cue.classList.remove('is-hidden');
    if (window.innerWidth < 901) return;
    var r = cue.getBoundingClientRect();
    var hit = ['.hero__title', '.hero__lede', '.hero__cta', '.hero__stats'].some(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return false;
      var b = el.getBoundingClientRect();
      return !(b.right <= r.left || r.right <= b.left || b.bottom <= r.top || r.bottom <= b.top);
    });
    if (hit) cue.classList.add('is-hidden');
  }
  window.addEventListener('load', fitCue);
  window.addEventListener('resize', fitCue, { passive: true });
  var langBtn = document.getElementById('langBtn');
  if (langBtn) langBtn.addEventListener('click', function () { setTimeout(fitCue, 60); });
  fitCue();

  /* ---------------- case modal ---------------- */
  var CASES = {
    'dar-najd': {
      art: 'dar-najd',
      palette: ['#0F6E63', '#0A4A43', '#F2A377', '#16110D', '#EFE3CF'],
      ar: {
        name: 'دار نجد', kicker: 'نشر ومكتبات · 2024', lede: 'دار نشر تُعيد طباعة التراث النجدي بمعايير اليوم.',
        facts: [['القطاع', 'نشر'], ['السنة', '2024'], ['الخدمات', 'هوية، موقع، مطبوعات']],
        blocks: [
          ['الفكرة', 'الدار تنشر نصوصًا قديمة عن نجد. أردنا هوية تبدو كأنها وُلدت من الأرشيف نفسه، لا من موضة تصميم. بدأنا من أبواب الطين ومثلثات الجبل.'],
          ['التنفيذ', 'شعار من مثلث مفتوح، ونظام شبكي مستخرج من نسب الأبواب النجدية، وخط عربي ثقيل للعناوين. الموقع يستخدم الصور بالأبيض والأسود مع لون واحد فقط: الطين.'],
          ['الأثر', 'ثلاث سلاسل بيعت بالكامل في أول شهرين، ووصلت الدار إلى 14 متجرًا بعد أن كانت في متجر واحد.']
        ]
      },
      en: {
        name: 'Dar Najd', kicker: 'Publishing · 2024', lede: 'A publishing house reprinting Najdi heritage to today\'s standards.',
        facts: [['Sector', 'Publishing'], ['Year', '2024'], ['Services', 'Identity, site, print']],
        blocks: [
          ['The idea', 'The house publishes old texts about Najd. We wanted an identity that looked born from the archive itself, not from a design trend. We started with clay doors and the triangles of the escarpment.'],
          ['The build', 'A logo from an open triangle, a grid taken from the proportions of Najdi doors, and a heavy Arabic face for headlines. The site runs black-and-white photography with a single colour: clay.'],
          ['The result', 'Three series sold out in the first two months, and the house went from one shop to fourteen.']
        ]
      }
    },
    'sadu': {
      art: 'sadu',
      palette: ['#16110D', '#F2A377', '#17A08F', '#EFE3CF', '#0F6E63'],
      ar: {
        name: 'سدو', kicker: 'أزياء · 2024', lede: 'علامة أزياء تنسج خطوط السدو في قصّات حديثة.',
        facts: [['القطاع', 'أزياء'], ['السنة', '2024'], ['الخدمات', 'هوية، تغليف، اتجاه فني']],
        blocks: [
          ['الفكرة', 'السدو نسيج نسائي سعودي بخطوط صارمة. أخذنا الإيقاع نفسه — خط، فراغ، خط — وحوّلناه إلى نظام طباعة على الملابس والتغليف.'],
          ['التنفيذ', 'هوية بلونين فقط، وتغليف من ورق معاد تدويره بطباعة بارزة. الخطوط تُعاد بنفس النسب على كل منتج، من الوسم إلى الكيس.'],
          ['الأثر', 'المجموعة الأولى نُفدت في أسبوعين، والعلامة دخلت أسبوع الموضة في الرياض كضيف.']
        ]
      },
      en: {
        name: 'Sadu', kicker: 'Fashion · 2024', lede: 'A fashion label weaving Sadu lines into modern cuts.',
        facts: [['Sector', 'Fashion'], ['Year', '2024'], ['Services', 'Identity, packaging, art direction']],
        blocks: [
          ['The idea', 'Sadu is a Saudi women\'s weaving with strict lines. We took its rhythm — line, gap, line — and turned it into a print system for clothes and packaging.'],
          ['The build', 'A two-colour identity, recycled paper packaging with letterpress, and the same proportions repeated from the label to the bag.'],
          ['The result', 'The first collection sold out in two weeks, and the label showed at Riyadh Fashion Week as a guest.']
        ]
      }
    },
    'qidr': {
      art: 'qidr',
      palette: ['#F2A377', '#F8C6A6', '#0F6E63', '#16110D', '#EFE3CF'],
      ar: {
        name: 'قِدر', kicker: 'مطاعم · 2023', lede: 'مطبخ سعودي حديث، بلغة بصرية دافئة وواضحة.',
        facts: [['القطاع', 'مطاعم'], ['السنة', '2023'], ['الخدمات', 'هوية، قوائم، موقع']],
        blocks: [
          ['الفكرة', 'قِدر اسمه من أداة الطبخ نفسها. أردنا هوية تقول «بيت» من دون أن تبدو قديمة: دائرة الشمس، والدلة، واللون الطيني.'],
          ['التنفيذ', 'شعار مبني على الدلة، وقوائم من ورقة واحدة، وتغليف للطلبات الخارجية بلون واحد قوي يُعرف من بعيد.'],
          ['الأثر', 'طلبات التوصيل تضاعفت في ستة أشهر، وافتُتح فرع ثانٍ في الرياض.']
        ]
      },
      en: {
        name: 'Qidr', kicker: 'Restaurants · 2023', lede: 'Modern Saudi cooking, in a warm and clear visual language.',
        facts: [['Sector', 'Restaurants'], ['Year', '2023'], ['Services', 'Identity, menus, site']],
        blocks: [
          ['The idea', 'Qidr is named after the cooking pot itself. We wanted an identity that says home without looking old: the sun disc, the dallah, and the colour of clay.'],
          ['The build', 'A logo built from the dallah, one-sheet menus, and takeaway packaging in a single strong colour you can spot across the street.'],
          ['The result', 'Delivery orders doubled in six months, and a second branch opened in Riyadh.']
        ]
      }
    },
    'mirqab': {
      art: 'mirqab',
      palette: ['#EFE3CF', '#0F6E63', '#17A08F', '#F2A377', '#16110D'],
      ar: {
        name: 'مرقاب', kicker: 'سياحة · 2025', lede: 'منصة تُخطّط الرحلات في مرتفعات عسير.',
        facts: [['القطاع', 'سياحة'], ['السنة', '2025'], ['الخدمات', 'منتج رقمي، هوية، موقع']],
        blocks: [
          ['الفكرة', 'مرقاب اسم قديم لمن يراقب الأفق. حوّلناه إلى خطوط كنتورية: خريطة تُرسم أمامك كلما نزلت في الصفحة.'],
          ['التنفيذ', 'نظام بصري من خطوط كنتور، وخط عربي واضح على الشاشات الصغيرة، وواجهة تُظهر المسار والارتفاع والطقس في شاشة واحدة.'],
          ['الأثر', '7,400 مستخدم في أول موسم، ونسبة إكمال الحجز 38% — ضعف متوسط القطاع.']
        ]
      },
      en: {
        name: 'Mirqab', kicker: 'Travel · 2025', lede: 'A platform for planning trips in the Asir highlands.',
        facts: [['Sector', 'Travel'], ['Year', '2025'], ['Services', 'Digital product, identity, site']],
        blocks: [
          ['The idea', 'Mirqab is an old word for the place you watch the horizon from. We turned it into contour lines: a map that draws itself as you scroll.'],
          ['The build', 'A visual system of contour lines, an Arabic face that stays legible on small screens, and one screen that holds the route, the altitude and the weather.'],
          ['The result', '7,400 users in the first season, with a 38% booking completion rate — twice the sector average.']
        ]
      }
    },
    'luban': {
      art: 'luban',
      palette: ['#0A4A43', '#F2A377', '#EFE3CF', '#16110D', '#0F6E63'],
      ar: {
        name: 'لُبان', kicker: 'عطور · 2023', lede: 'عطر من راتنج اللبان، بتغليف يشبه قطعة أثرية.',
        facts: [['القطاع', 'عطور'], ['السنة', '2023'], ['الخدمات', 'هوية، تغليف، متجر']],
        blocks: [
          ['الفكرة', 'اللبان يُحرق في المجالس السعودية. أردنا عطرًا يحمل رائحة المكان، وتغليفًا يُشبه ما تجده في موقع أثري: حجر، لا بلاستيك.'],
          ['التنفيذ', 'زجاجة بلون الأخضر العميق، غطاء من الحجر، وشبكة نجوم ثمانية محفورة على العلبة. الشعار بلا زخرفة إضافية.'],
          ['الأثر', 'الدفعة الأولى 1,200 عبوة، نُفدت في 11 يومًا.']
        ]
      },
      en: {
        name: 'Luban', kicker: 'Fragrance · 2023', lede: 'A fragrance from frankincense resin, packaged like an artefact.',
        facts: [['Sector', 'Fragrance'], ['Year', '2023'], ['Services', 'Identity, packaging, store']],
        blocks: [
          ['The idea', 'Frankincense is burned in Saudi sitting rooms. We wanted a scent that carries the place, and packaging that feels like something found at a dig: stone, not plastic.'],
          ['The build', 'A deep green bottle, a stone cap, and an eight-point star grid debossed on the box. The mark carries no extra ornament.'],
          ['The result', 'The first run of 1,200 bottles sold out in 11 days.']
        ]
      }
    },
    'majlis': {
      art: 'majlis',
      palette: ['#FBF6EE', '#0F6E63', '#F2A377', '#16170D', '#EFE3CF'],
      ar: {
        name: 'مَجلس', kicker: 'مساحات عمل · 2025', lede: 'مساحة عمل مشتركة في الرياض، بهوية هادئة وواضحة.',
        facts: [['القطاع', 'مساحات عمل'], ['السنة', '2025'], ['الخدمات', 'هوية، لافتات، موقع']],
        blocks: [
          ['الفكرة', 'المجلس مكان للجلوس والحديث. أردنا هوية تشبه الأرضية: شبكة واضحة، بلا ضجيج.'],
          ['التنفيذ', 'نظام شبكي مستخرج من بلاط المجلس، لافتات بخط واحد، وموقع يحجز المكتب في ثلاث خطوات.'],
          ['الأثر', 'إشغال 82% في الشهر الثالث، وثلاثة مواقع جديدة تحت التوقيع.']
        ]
      },
      en: {
        name: 'Majlis', kicker: 'Workspace · 2025', lede: 'A coworking space in Riyadh, with a calm and clear identity.',
        facts: [['Sector', 'Workspace'], ['Year', '2025'], ['Services', 'Identity, signage, site']],
        blocks: [
          ['The idea', 'A majlis is a place to sit and talk. We wanted an identity that behaves like the floor: a clear grid, no noise.'],
          ['The build', 'A grid taken from majlis tilework, signage in a single face, and a site that books a desk in three steps.'],
          ['The result', '82% occupancy in the third month, with three more sites under signature.']
        ]
      }
    }
  };

  var modal = document.getElementById('modal');
  var lastFocus = null;
  var currentCase = null;

  function renderCase() {
    if (!modal || !currentCase) return;
    var c = CASES[currentCase]; if (!c) return;
    var t = c[lang] || c.ar;
    var base = './assets/photos/' + c.art;
    var avif = document.getElementById('modalAvif');
    var webp = document.getElementById('modalWebp');
    if (avif) avif.srcset = base + '-1200.avif';
    if (webp) webp.srcset = base + '-1200.webp';
    document.getElementById('modalImg').src = base + '-1200.webp';
    document.getElementById('modalImg').alt = t.name;
    document.getElementById('modalKicker').textContent = t.kicker;
    document.getElementById('modalTitle').textContent = t.name;
    document.getElementById('modalLede').textContent = t.lede;
    document.getElementById('modalFacts').innerHTML = t.facts.map(function (f) {
      return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>';
    }).join('');
    document.getElementById('modalText').innerHTML = t.blocks.map(function (b) {
      return '<h4>' + esc(b[0]) + '</h4><p>' + esc(b[1]) + '</p>';
    }).join('');
    document.getElementById('modalPalette').innerHTML = c.palette.map(function (p) {
      return '<span style="background:' + p + '"></span>';
    }).join('');
  }
  window.__huwiyyaRenderCase = renderCase;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]; }); }

  function openCase(id) {
    if (!modal || !CASES[id]) return;
    currentCase = id;
    renderCase();
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(function () { modal.classList.add('is-open'); });
    var close = modal.querySelector('.modal__close');
    if (close) close.focus({ preventScroll: true });
  }
  function closeCase() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(function () { modal.hidden = true; currentCase = null; }, 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    if (location.hash.indexOf('#case=') === 0) history.replaceState(null, '', location.pathname + location.search);
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#case="]');
    if (link) { e.preventDefault(); var id = link.getAttribute('href').slice(6); openCase(id); history.replaceState(null, '', '#case=' + id); return; }
    if (e.target.closest('[data-close]')) closeCase();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeCase();
  });
  if (location.hash.indexOf('#case=') === 0) { var initId = location.hash.slice(6); if (CASES[initId]) setTimeout(function () { openCase(initId); }, 120); }

  /* ---------------- contact form ---------------- */
  var form = document.getElementById('contactForm');
  var statusEl = document.getElementById('formStatus');
  var submitBtn = document.getElementById('submitBtn');

  function setStatus(msg, kind) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.className = 'form__status' + (kind ? ' ' + kind : '');
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {
        name: (form.name.value || '').trim(),
        email: (form.email.value || '').trim(),
        projectType: form.projectType.value,
        budget: form.budget.value,
        message: (form.message.value || '').trim(),
        company: (form.company.value || '').trim(),
        locale: lang
      };
      /* one message per failure, naming the field that is actually wrong */
      var MSG = {
        name: { ar: 'اكتب اسمك من فضلك.', en: 'Write your name, please.' },
        emailEmpty: { ar: 'اكتب بريدك الإلكتروني.', en: 'Write your email address.' },
        emailBad: { ar: 'البريد الإلكتروني غير صحيح — راجع الصيغة.', en: 'That email address does not look right.' },
        message: { ar: 'اكتب رسالة قصيرة عن المشروع.', en: 'Write a short message about the project.' }
      };
      function say(key) { setStatus(MSG[key][lang] || MSG[key].ar, 'err'); }

      var firstBad = null;
      ['name', 'email', 'message'].forEach(function (k) {
        var field = form[k].closest('.field');
        var ok = data[k].length > 0;
        if (k === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data[k]);
        if (field) field.classList.toggle('is-bad', !ok);
        if (!ok && !firstBad) firstBad = k;
      });
      if (firstBad) {
        if (firstBad === 'email') say(data.email.length ? 'emailBad' : 'emailEmpty');
        else say(firstBad);
        var focusEl = form[firstBad];
        if (focusEl && focusEl.focus) focusEl.focus();
        return;
      }
      if (data.company) return; /* honeypot */
      submitBtn.disabled = true;
      setStatus(lang === 'en' ? 'Sending…' : 'جارٍ الإرسال…');
      fetch(API + '/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function () {
        form.reset();
        setStatus(lang === 'en' ? 'We got your message. We answer within two working days.' : 'وصلتنا رسالتك. نرد خلال يومي عمل.', 'ok');
      }).catch(function () {
        setStatus(lang === 'en'
          ? 'We could not send it. Try again, or email hello@huwiyya.sa'
          : 'ما قدرنا نرسل رسالتك. جرّب مرة ثانية، أو راسلنا على hello@huwiyya.sa', 'err');
      }).finally(function () { submitBtn.disabled = false; });
    });
  }

  /* ---------------- misc ---------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var langBtn = document.getElementById('langBtn');
  if (langBtn) langBtn.addEventListener('click', function () { applyLang(lang === 'ar' ? 'en' : 'ar', true); });
  applyLang(lang, false);
})();
