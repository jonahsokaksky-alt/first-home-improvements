/* First Home Improvements — shared behaviour */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const LEADS = 'https://formsubmit.co/ajax/jonah@sokalsky.co.uk';

  /* ---- Header: solid on scroll ---- */
  const hdr = $('#hdr');
  const alwaysSolid = document.body.classList.contains('no-hero');
  function onScroll() { if (hdr) hdr.classList.toggle('solid', alwaysSolid || scrollY > 40); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- Mega menu ---- */
  $$('.menu > ul > li').forEach(li => {
    let t;
    const open = () => { clearTimeout(t); $$('.menu > ul > li.on').forEach(x => x !== li && x.classList.remove('on')); if (li.querySelector('.mega')) { li.classList.add('on'); hdr.classList.add('open'); } };
    const close = () => { t = setTimeout(() => { li.classList.remove('on'); if (!$('.menu > ul > li.on')) hdr.classList.remove('open'); }, 140); };
    li.addEventListener('mouseenter', open); li.addEventListener('mouseleave', close);
    li.addEventListener('focusin', open); li.addEventListener('focusout', e => { if (!li.contains(e.relatedTarget)) close(); });
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') { $$('.menu li.on').forEach(x => x.classList.remove('on')); hdr && hdr.classList.remove('open'); } });

  /* ---- Mobile drawer ---- */
  const burger = $('.burger');
  if (burger) burger.addEventListener('click', () => { const o = document.body.classList.toggle('drawer-open'); burger.setAttribute('aria-expanded', o); hdr.classList.toggle('open', o); });
  $$('.dgroup > button').forEach(b => b.addEventListener('click', () => { const g = b.parentElement; const o = g.classList.toggle('open'); b.setAttribute('aria-expanded', o); }));

  /* ---- Lines open now (UK time) ---- */
  (function () {
    const H = [[9, 14], [9, 18], [9, 18], [9, 18], [9, 18], [9, 18], [9, 14]]; let d, h;
    try { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'short', hour: 'numeric', hour12: false }).formatToParts(new Date()); d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.find(x => x.type === 'weekday').value); h = +p.find(x => x.type === 'hour').value; } catch (e) { const n = new Date(); d = n.getDay(); h = n.getHours(); }
    const open = h >= H[d][0] && h < H[d][1];
    $$('.open-txt').forEach(el => el.textContent = open ? 'Lines open now' : 'Opens ' + (h < 9 ? 'today' : 'tomorrow') + ' 9am');
    $$('.dot').forEach(el => el.classList.toggle('off', !open));
  })();

  /* ---- Reveal + counters ---- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const el = e.target;
    if (el.classList.contains('reveal')) el.classList.add('in');
    if (el.classList.contains('count')) { const to = +el.dataset.to, st = performance.now(); (function f(n) { const p = Math.min((n - st) / 1400, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('en-GB'); if (p < 1) requestAnimationFrame(f); })(st); }
    io.unobserve(el);
  }), { threshold: .12 });
  $$('.reveal,.count').forEach(el => io.observe(el));

  /* ---- FAQ: turn h4 + answer into accordions ---- */
  $$('.prose[data-faq]').forEach(p => {
    const tag = p.dataset.faq || 'h4', lvl = +tag[1];
    const stop = new RegExp('^H[2-' + lvl + ']$');
    $$(tag, p).filter(h => /\?\s*$/.test(h.textContent.trim())).forEach(h => {
      const det = document.createElement('details'), sum = document.createElement('summary'), body = document.createElement('div');
      sum.textContent = h.textContent; det.append(sum, body);
      let n = h.nextElementSibling; while (n && !stop.test(n.tagName)) { const nx = n.nextElementSibling; body.appendChild(n); n = nx; }
      h.replaceWith(det);
    });
    $$('h2,h3', p).forEach(h => { if (+h.tagName[1] < lvl) h.classList.add('faq-group'); });
  });

  /* ---- Image lightbox for page content ---- */
  const lb = document.createElement('div'); lb.className = 'lb'; lb.innerHTML = '<button aria-label="Close">✕</button><img alt="">'; document.body.appendChild(lb);
  const closeLb = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };
  lb.addEventListener('click', e => { if (e.target !== lb.querySelector('img')) closeLb(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });
  $$('.prose img:not(.icon)').forEach(img => { if (img.closest('a')) return; img.addEventListener('click', () => { lb.querySelector('img').src = img.currentSrc || img.src; lb.querySelector('img').alt = img.alt; lb.classList.add('open'); document.body.style.overflow = 'hidden'; }); });
  $$('.prose img').forEach(img => { img.loading = 'lazy'; img.decoding = 'async'; img.addEventListener('error', () => { const t = img.closest('.tile,.col') ? null : img; if (t) t.remove(); }); });

  /* ---- Validation helpers ---- */
  const checks = {
    name: v => v.trim().length > 1, first: v => v.trim().length > 0, last: v => v.trim().length > 0,
    tel: v => v.replace(/\D/g, '').length >= 10,
    pc: v => /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(v.trim()),
    email: v => /^\S+@\S+\.\S+$/.test(v.trim())
  };
  function validate(form) {
    let ok = true;
    $$('[data-check]', form).forEach(i => { const fn = checks[i.dataset.check]; const g = fn ? fn(i.value) : !!i.value.trim(); i.classList.toggle('bad', !g); if (!g) ok = false; });
    $$('[required]', form).forEach(i => { if (i.dataset.check) return; const g = i.type === 'file' ? i.files.length > 0 : !!i.value.trim(); i.classList.toggle('bad', !g); if (!g) ok = false; });
    const firstBad = $('.bad', form); if (firstBad) firstBad.focus({ preventScroll: false });
    return ok;
  }
  document.addEventListener('input', e => e.target.classList && e.target.classList.remove('bad'));
  const esc = s => String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const doneHTML = (title, msg) => `<div class="done"><div class="tick"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></div><h3>${title}</h3><p class="lede" style="margin:10px auto 0;font-size:1.1rem">${msg}</p></div>`;

  function send(form, data, okTitle, okMsg) {
    const btn = $('[type=submit]', form), label = btn.textContent; btn.disabled = true; btn.textContent = 'Sending…';
    const old = $('.err', form); if (old) old.remove();
    return fetch(LEADS, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(() => { (form.querySelector('[data-body]') || form).innerHTML = doneHTML(okTitle, okMsg); })
      .catch(() => { btn.disabled = false; btn.textContent = label; const m = document.createElement('p'); m.className = 'err'; m.innerHTML = 'Sorry, that didn\'t send. Please try again or call us free on <a href="tel:08000921112" style="font-weight:600">0800 092 1112</a>.'; btn.parentElement.after(m); });
  }

  /* ---- Quote wizard (home + request a quote) ---- */
  $$('form[data-wizard]').forEach(form => {
    let step = 1;
    const go = n => { step = n; $$('.ws', form).forEach(s => s.classList.toggle('on', +s.dataset.s === n)); $('.bar i', form).style.width = (n / 3 * 100) + '%'; $('.stepnum', form).textContent = 'Step ' + n + ' of 3'; };
    const choose = v => { $$('.opt', form).forEach(o => o.classList.toggle('sel', o.dataset.v === v)); go(2); };
    form._choose = choose;
    $$('.opt', form).forEach(o => o.addEventListener('click', () => setTimeout(() => choose(o.dataset.v), 150)));
    $$('.chip', form).forEach(c => c.addEventListener('click', () => { $$('.chip', form).forEach(x => x.classList.remove('sel')); c.classList.add('sel'); }));
    $$('[data-next]', form).forEach(b => b.addEventListener('click', () => go(step + 1)));
    $$('[data-back]', form).forEach(b => b.addEventListener('click', () => go(step - 1)));
    const pre = new URLSearchParams(location.search).get('product'); if (pre && $(`.opt[data-v="${pre}"]`, form)) choose(pre);
    form.addEventListener('submit', e => {
      e.preventDefault(); if (form._honey && form._honey.value) return; if (!validate(form)) return;
      const f = form.elements, first = esc(f.name.value.trim().split(' ')[0]);
      send(form, {
        _subject: 'New quote request — ' + f.name.value.trim(), _template: 'table',
        'Name': f.name.value.trim(), 'Phone': f.tel.value.trim(), 'Postcode': f.pc.value.trim().toUpperCase(), 'Email': f.email.value.trim(),
        'Interested in': ($('.opt.sel', form) || {}).dataset?.v || 'Not chosen', 'Timescale': ($('.chip.sel', form) || {}).textContent || 'Not chosen',
        'Page': document.title
      }, 'Thank you, ' + first + '.', 'We\'ve got your request and will be in touch shortly to arrange your free visit.');
    });
  });
  $$('[data-pick]').forEach(el => el.addEventListener('click', () => { const w = $('form[data-wizard]'); if (w && w._choose) w._choose(el.dataset.pick); }));

  /* ---- Simple AJAX forms (brochure, contact) ---- */
  $$('form[data-ajax]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault(); if (form._honey && form._honey.value) return; if (!validate(form)) return;
    const data = { _subject: form.dataset.subject + ' — ' + (form.elements.name ? form.elements.name.value.trim() : ''), _template: 'table' };
    $$('input,select,textarea', form).forEach(i => { if (!i.name || i.name.startsWith('_') || i.type === 'file') return; data[i.dataset.label || i.name] = i.value.trim(); });
    send(form, data, form.dataset.okTitle || 'Thank you.', form.dataset.okMsg || 'We\'ll be in touch shortly.');
  }));

  /* ---- Job application (multipart, with CV) ---- */
  $$('form[data-apply]').forEach(form => {
    const next = form.querySelector('[name=_next]'); if (next) next.value = new URL(form.dataset.next, location.href).href;
    form.addEventListener('submit', e => { if (form._honey && form._honey.value) { e.preventDefault(); return; } if (!validate(form)) { e.preventDefault(); return; } const b = $('[type=submit]', form); b.textContent = 'Sending…'; });
  });

  /* ---- Door designer ---- */
  $$('form[data-door]').forEach(form => {
    const groups = $$('.dz-group[data-title]', form), dl = $('.dz-sum dl', form), door = $('.dz-door', form), col = $('.dz-col', form);
    const short = t => t.replace(/^(Choose|Select|Add|Configure)\s+(a\s+)?/i, '').replace(/\s*\(.*\)/, '');
    function update() {
      dl.innerHTML = groups.map(g => { const c = $('input:checked', g); return c ? `<dt>${esc(short(g.dataset.title))}</dt><dd>${esc(c.value)}</dd>` : ''; }).join('');
      const d = groups[0] && $('input:checked', groups[0]); if (d && d.dataset.img) door.src = d.dataset.img;
      const c = groups[1] && $('input:checked', groups[1]); if (c && c.dataset.img) { col.src = c.dataset.img; col.style.display = ''; } else col.style.display = 'none';
    }
    form.addEventListener('change', update); update();
    form.addEventListener('submit', e => {
      e.preventDefault(); if (form._honey && form._honey.value) return; const box = $('[data-body]', form); if (!validate(box)) return;
      const data = { _subject: 'Door design quote — ' + form.elements.name.value.trim(), _template: 'table', 'Name': form.elements.name.value.trim(), 'Phone': form.elements.tel.value.trim(), 'Postcode': form.elements.pc.value.trim().toUpperCase(), 'Email': form.elements.email.value.trim() };
      groups.forEach(g => { const c = $('input:checked', g); data[g.dataset.title] = c ? c.value : '—'; });
      send(form, data, 'Thank you, ' + esc(form.elements.name.value.trim().split(' ')[0]) + '.', 'We\'ve saved your door design and will be in touch shortly with your quote.');
    });
  });

  /* ---- Filterable lists: showrooms + jobs ---- */
  $$('[data-filter-list]').forEach(wrap => {
    const items = $$('[data-item]', wrap), q = $('[data-q]', wrap), sels = $$('select[data-key]', wrap), count = $('.fcount', wrap), empty = $('.empty', wrap);
    const params = new URLSearchParams(location.search);
    sels.forEach(s => { const v = params.get(s.dataset.key); if (v && [...s.options].some(o => o.value === v)) s.value = v; });
    function run() {
      const term = q ? q.value.trim().toLowerCase() : ''; let n = 0;
      items.forEach(it => {
        let show = !term || it.dataset.text.includes(term);
        sels.forEach(s => { if (s.value && !(' ' + it.dataset[s.dataset.key] + ' ').includes(' ' + s.value + ' ')) show = false; });
        it.classList.toggle('hide', !show); if (show) n++;
      });
      if (count) count.textContent = n + (n === 1 ? ' result' : ' results');
      if (empty) empty.style.display = n ? 'none' : 'block';
    }
    if (q) q.addEventListener('input', run); sels.forEach(s => s.addEventListener('change', run)); run();
  });
})();
