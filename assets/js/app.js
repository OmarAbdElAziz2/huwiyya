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
        name: 'دار نجد', kicker: 'نشر · اتجاه هوية وموقع ومطبوعات', lede: 'دار نشر تُعيد طباعة التراث النجدي بمعايير اليوم. اتجاه بصري مبني على أبواب الطين ومثلثات الجبل.',
        facts: [['القطاع', 'نشر'], ['المخرَج', 'هوية، موقع، مطبوعات']],
        blocks: [
          ['الفكرة', 'الدار تنشر نصوصًا قديمة عن نجد. أردنا اتجاهًا يبدو كأنه وُلد من الأرشيف نفسه لا من موضة تصميم: أبواب الطين، ومثلثات الجبل، ولون واحد.'],
          ['التنفيذ', 'شعار من مثلث مفتوح، وشبكة مستخرجة من نسب الأبواب النجدية، وخط عربي ثقيل للعناوين، وصور بالأبيض والأسود مع لون الطين وحده.'],
          ['الصورة', 'جدار طيني وأقواس مثلثة في حي طريف بالدرعية: المرجع البصري الذي بُني عليه الاتجاه. تصوير xiquinhosilva، رخصة CC BY 2.0، عبر ويكيميديا كومنز.']
        ]
      },
      en: {
        name: 'Dar Najd', kicker: 'Publishing · direction for identity, site, print', lede: 'A publishing house reprinting Najdi heritage to today\'s standards. A direction built from clay doors and the triangles of the escarpment.',
        facts: [['Sector', 'Publishing'], ['Deliverables', 'Identity, site, print']],
        blocks: [
          ['The idea', 'The house publishes old texts about Najd. We wanted a direction that looked born from the archive itself rather than from a design trend: clay doors, the triangles of the escarpment, one colour.'],
          ['The build', 'A mark from an open triangle, a grid taken from the proportions of Najdi doors, a heavy Arabic face for headlines, and black-and-white photography with clay as the only colour.'],
          ['The photograph', 'Mud-brick walls and triangular parapets at At-Turaif in Diriyah: the visual reference the direction was built on. Photograph by xiquinhosilva, CC BY 2.0, via Wikimedia Commons.']
        ]
      }
    },
    'sadu': {
      art: 'sadu',
      palette: ['#16110D', '#F2A377', '#17A08F', '#EFE3CF', '#0F6E63'],
      ar: {
        name: 'ثوب', kicker: 'أزياء رجالية · اتجاه هوية وتغليف', lede: 'علامة أزياء رجالية سعودية. اتجاهها من خطوط الغترة وقطع الثوب نفسه.',
        facts: [['القطاع', 'أزياء رجالية'], ['المخرَج', 'هوية، تغليف']],
        blocks: [
          ['الفكرة', 'الغترة نسيج بخطوط صارمة، والثوب قطعة واحدة نظيفة. أخذنا الخط والفراغ وحوّلناهما إلى نظام طباعة يمشي على الوسم والكيس والعلبة.'],
          ['التنفيذ', 'هوية بلونين فقط، وتغليف ورق معاد تدويره بطباعة بارزة، ونفس النسب تُعاد على كل منتج من الوسم إلى الكيس.'],
          ['الصورة', 'رجل بثوب أبيض وغترة منقوشة وحزام جلدي على الكثبان: مرجع للّباس واللون، لا صورة لعمل مُنجز. تصوير Emmanuel Black، Unsplash.']
        ]
      },
      en: {
        name: 'Thawb', kicker: 'Menswear · direction for identity and packaging', lede: 'A Saudi menswear label. Its direction comes from the lines of the shemagh and the cut of the thawb itself.',
        facts: [['Sector', 'Menswear'], ['Deliverables', 'Identity, packaging']],
        blocks: [
          ['The idea', 'The shemagh is a textile of strict lines; the thawb is one clean piece. We took the line and the gap and turned them into a print system that runs from the label to the bag.'],
          ['The build', 'A two-colour identity, recycled paper packaging with letterpress, and the same proportions repeated on every piece.'],
          ['The photograph', 'A man in a white thawb, patterned shemagh and leather belt on the dunes: a reference for the dress and the colour, not a photograph of finished work. By Emmanuel Black, Unsplash.']
        ]
      }
    },
    'qidr': {
      art: 'qidr',
      palette: ['#F2A377', '#F8C6A6', '#0F6E63', '#16110D', '#EFE3CF'],
      ar: {
        name: 'دِلّة', kicker: 'قهوة ومقاهي · اتجاه هوية وقوائم وتغليف', lede: 'مقهى سعودي يقدّم القهوة على طريقتها القديمة. اتجاه بصري من الدلة والفنجان.',
        facts: [['القطاع', 'قهوة ومقاهي'], ['المخرَج', 'هوية، قوائم، تغليف']],
        blocks: [
          ['الفكرة', 'الدلة أداة الضيافة نفسها. أردنا اتجاهًا يقول «بيت» من دون أن يبدو قديمًا: دائرة الشمس، وعنق الدلة، ولون الطين.'],
          ['التنفيذ', 'شعار مبني على عنق الدلة، وقائمة من ورقة واحدة، وتغليف طلبات بلون واحد قوي يُعرف من بعيد.'],
          ['الصورة', 'صبّ القهوة من دلة معدنية في فنجان على صينية خشبية: مرجع للأداة واللون. تصوير Amanuel Kebede، Unsplash.']
        ]
      },
      en: {
        name: 'Dallah', kicker: 'Coffee · direction for identity, menus, packaging', lede: 'A Saudi coffee house serving coffee the old way. A direction taken from the dallah and the cup.',
        facts: [['Sector', 'Coffee'], ['Deliverables', 'Identity, menus, packaging']],
        blocks: [
          ['The idea', 'The dallah is hospitality itself. We wanted a direction that says home without looking old: the sun disc, the neck of the dallah, the colour of clay.'],
          ['The build', 'A mark built from the dallah neck, a one-sheet menu, and takeaway packaging in a single strong colour you can spot across the street.'],
          ['The photograph', 'Coffee poured from a metal dallah into a cup on a wooden tray: a reference for the object and the colour. By Amanuel Kebede, Unsplash.']
        ]
      }
    },
    'mirqab': {
      art: 'mirqab',
      palette: ['#EFE3CF', '#0F6E63', '#17A08F', '#F2A377', '#16110D'],
      ar: {
        name: 'مرقاب', kicker: 'سياحة · اتجاه منتج رقمي وهوية', lede: 'منصة لتخطيط الرحلات في مرتفعات عسير. اتجاهها من خطوط الكنتور.',
        facts: [['القطاع', 'سياحة'], ['المخرَج', 'منتج رقمي، هوية']],
        blocks: [
          ['الفكرة', 'مرقاب اسم قديم لمن يراقب الأفق. حوّلناه إلى خطوط كنتور: خريطة تُرسم أمامك كلما نزلت في الصفحة.'],
          ['التنفيذ', 'نظام بصري من خطوط الكنتور، وخط عربي واضح على الشاشات الصغيرة، وشاشة واحدة تجمع المسار والارتفاع والطقس.'],
          ['الصورة', 'قوس صخري طبيعي يطل على جبال صحراوية: مرجع للمشهد لا صورة لعمل مُنجز. تصوير NIR HIMI، Unsplash.']
        ]
      },
      en: {
        name: 'Mirqab', kicker: 'Travel · direction for a digital product and identity', lede: 'A platform for planning trips in the Asir highlands. Its direction comes from contour lines.',
        facts: [['Sector', 'Travel'], ['Deliverables', 'Digital product, identity']],
        blocks: [
          ['The idea', 'Mirqab is an old word for the place you watch the horizon from. We turned it into contour lines: a map that draws itself as you scroll.'],
          ['The build', 'A visual system of contour lines, an Arabic face that stays legible on small screens, and one screen that holds the route, the altitude and the weather.'],
          ['The photograph', 'A natural rock arch framing desert mountains: a reference for the view, not a photograph of finished work. By NIR HIMI, Unsplash.']
        ]
      }
    },
    'luban': {
      art: 'luban',
      palette: ['#0A4A43', '#F2A377', '#EFE3CF', '#16110D', '#0F6E63'],
      ar: {
        name: 'لُبان', kicker: 'عطور · اتجاه هوية وتغليف ومتجر', lede: 'عطر من راتنج اللبان، وتغليف يشبه قطعة أثرية.',
        facts: [['القطاع', 'عطور'], ['المخرَج', 'هوية، تغليف، متجر']],
        blocks: [
          ['الفكرة', 'اللبان يُحرق في المجالس السعودية. أردنا عطرًا يحمل رائحة المكان، وتغليفًا يشبه ما تجده في موقع أثري: حجر، لا بلاستيك.'],
          ['التنفيذ', 'زجاجة بلون الأخضر العميق، غطاء من الحجر، وشبكة نجوم ثمانية محفورة على العلبة. الشعار بلا زخرفة إضافية.'],
          ['الصورة', 'بخور يتصاعد دخانه من مبخرتين على خلفية داكنة: مرجع للمادة والضوء. تصوير Anya Chernykh، Unsplash.']
        ]
      },
      en: {
        name: 'Luban', kicker: 'Fragrance · direction for identity, packaging, store', lede: 'A fragrance from frankincense resin, packaged like an artefact.',
        facts: [['Sector', 'Fragrance'], ['Deliverables', 'Identity, packaging, store']],
        blocks: [
          ['The idea', 'Frankincense is burned in Saudi sitting rooms. We wanted a scent that carries the place, and packaging that feels like something found at a dig: stone, not plastic.'],
          ['The build', 'A deep green bottle, a stone cap, and an eight-point star grid debossed on the box. The mark carries no extra ornament.'],
          ['The photograph', 'Incense cones smoking on a dark ground: a reference for the material and the light. By Anya Chernykh, Unsplash.']
        ]
      }
    },
    'majlis': {
      art: 'majlis',
      palette: ['#FBF6EE', '#0F6E63', '#F2A377', '#16170D', '#EFE3CF'],
      ar: {
        name: 'مَجلس', kicker: 'ضيافة · اتجاه هوية ولافتات وموقع', lede: 'مساحة ضيافة في الرياض. اتجاهها من شبكة بلاط المجلس.',
        facts: [['القطاع', 'ضيافة'], ['المخرَج', 'هوية، لافتات، موقع']],
        blocks: [
          ['الفكرة', 'المجلس مكان للجلوس والحديث. أردنا اتجاهًا يشبه الأرضية: شبكة واضحة، بلا ضجيج.'],
          ['التنفيذ', 'نظام شبكي مستخرج من بلاط المجلس، ولافتات بخط واحد، وصفحة حجز في ثلاث خطوات.'],
          ['الصورة', 'مدخل بزخارف هندسية وسجاد أحمر ومقاعد مذهّبة: مرجع للضوء واللون. تصوير rishi، Unsplash.']
        ]
      },
      en: {
        name: 'Majlis', kicker: 'Hospitality · direction for identity, signage, site', lede: 'A hospitality space in Riyadh. Its direction comes from the grid of majlis tilework.',
        facts: [['Sector', 'Hospitality'], ['Deliverables', 'Identity, signage, site']],
        blocks: [
          ['The idea', 'A majlis is a place to sit and talk. We wanted a direction that looks like the floor: a clear grid, no noise.'],
          ['The build', 'A grid system taken from majlis tilework, signage in a single face, and a booking page in three steps.'],
          ['The photograph', 'An entrance with geometric ornament, red rugs and gilded seating: a reference for the light and the colour. By rishi, Unsplash.']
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
