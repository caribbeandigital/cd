
  // Carte de l'arc : entrée nord → sud une seule fois, fiche d'île au survol ou au toucher (une à la fois)
  (()=>{
    const fig = document.querySelector('.dp-chart');
    if (!fig) return;
    const card = fig.querySelector('.isl-card');
    const rows = new Map([...document.querySelectorAll('.isl-list li')].map(li => [li.dataset.i, li]));
    const isles = new Map([...fig.querySelectorAll('.pi')].map(g => [g.dataset.i, g]));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) fig.classList.add('go');
    else new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { fig.classList.add('go'); o.disconnect(); } }, { threshold: .35 }).observe(fig);
    let cur = null, timer = 0;
    const close = () => {
      clearTimeout(timer);
      if (!cur) return;
      isles.get(cur).classList.remove('hl'); rows.get(cur).classList.remove('hl');
      card.hidden = true; cur = null;
    };
    const open = i => {
      clearTimeout(timer);
      if (cur === i) return;
      close(); cur = i;
      const g = isles.get(i), li = rows.get(i), a = li.querySelector('a'), link = card.querySelector('.ic-link');
      g.classList.add('hl'); li.classList.add('hl');
      card.className = 'isl-card' + (li.classList.contains('on') ? ' on' : '');
      card.querySelector('.ic-name').replaceChildren(a.firstChild.cloneNode(true));
      card.querySelector('.ic-state').textContent = li.querySelector('.st').textContent;
      link.hidden = !a.href;
      if (a.href) { link.href = a.href; link.textContent = a.hostname; link.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4"/></svg>'); }
      card.hidden = false;
      // Fiche au plus près de l'île, sans couvrir l'île choisie ni son libellé (priorité), ni les autres îles et libellés
      const fr = fig.getBoundingClientRect(), W = fr.width, H = fr.height, cw = card.offsetWidth, ch = card.offsetHeight;
      const box = e => [...e.querySelectorAll('.land, .aL, .aD')].map(n => { const r = n.getBoundingClientRect(); return { l: r.left - fr.left - 6, t: r.top - fr.top - 6, r: r.right - fr.left + 6, b: r.bottom - fr.top + 6 }; });
      const lr = g.querySelector('.land').getBoundingClientRect(), gx = (lr.left + lr.right) / 2 - fr.left, gy = (lr.top + lr.bottom) / 2 - fr.top;
      const mine = box(g), rest = [...isles.values()].filter(e => e !== g).flatMap(box);
      const over = (a, l, t) => Math.max(0, Math.min(a.r, l + cw) - Math.max(a.l, l)) * Math.max(0, Math.min(a.b, t + ch) - Math.max(a.t, t));
      let left = 4, top = 0, best = Infinity;
      for (let t = 0; t <= H - ch; t += 4) for (let l = 4; l <= W - cw - 4; l += 4) {
        let s = Math.hypot(l + cw / 2 - gx, t + ch / 2 - gy);
        for (const a of mine) s += 1e6 * over(a, l, t);
        for (const a of rest) s += 1e3 * over(a, l, t);
        if (s < best) { best = s; left = l; top = t; }
      }
      card.style.left = left + 'px'; card.style.top = top + 'px';
    };
    const later = () => { clearTimeout(timer); timer = setTimeout(close, 280); };
    for (const [i, g] of isles) {
      g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(i); });
      g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later(); });
      g.addEventListener('click', () => open(i));
    }
    card.addEventListener('pointerenter', () => clearTimeout(timer));
    card.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later(); });
    for (const [i, li] of rows) {
      li.addEventListener('mouseenter', () => open(i));
      li.addEventListener('mouseleave', later);
      li.addEventListener('focusin', () => open(i));
      li.addEventListener('focusout', later);
    }
    document.addEventListener('pointerdown', e => { if (cur && !card.contains(e.target) && !e.target.closest('.pi, .isl-list li')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  })();

  // Brief guidé : une étape à la fois, retour possible, envoi JSON (contrat v2, avec jeton de délai), repli par e-mail
  (()=>{
    const f = document.querySelector('form.brief');
    if (!f) return;
    const T = /*T*/{};
    const steps = [...f.querySelectorAll('.bf-step')], last = steps.length - 1;
    const prog = f.querySelector('.bf-prog'), bar = f.querySelector('.bf-bar i');
    const status = f.querySelector('.bf-status'), done = document.getElementById('merci');
    const t0 = performance.now();
    let n = 0;
    f.noValidate = true;
    f.classList.add('bf-js');
    const label = input => input.closest('label').textContent.trim();
    const show = (i, focus) => {
      n = i;
      steps.forEach((s, k) => s.classList.toggle('cur', k === i));
      prog.textContent = T.step.replace('%1', i + 1).replace('%2', steps.length);
      bar.style.setProperty('--p', (i + 1) / steps.length);
      if (i === last) f.querySelector('.bf-recap').textContent = T.recap + ' : ' + [...f.querySelectorAll('input[type=radio]:checked')].map(label).join(' · ');
      if (focus) steps[i].focus();
    };
    const say = (el, msg) => { el.textContent = msg; el.hidden = !msg; };
    const valid = i => {
      const s = steps[i], radios = [...s.querySelectorAll('input[type=radio]')];
      if (radios.length) {
        const ok = radios.some(r => r.checked);
        say(s.querySelector('.bf-err'), ok ? '' : T.pick);
        if (!ok) radios[0].focus();
        return ok;
      }
      let first = null;
      for (const el of s.querySelectorAll('[required]')) {
        const ok = el.value.trim() && el.checkValidity();
        el.setAttribute('aria-invalid', ok ? 'false' : 'true');
        say(document.getElementById(el.getAttribute('aria-describedby')), ok ? '' : (el.type === 'email' ? T.eEmail : T.eName));
        if (!ok && !first) first = el;
      }
      if (first) first.focus();
      return !first;
    };
    const message = () => {
      const d = new FormData(f), k = T.keys;
      const line = name => d.get(name) ? `${k[name]} : ${d.get(name)}` : null;
      return [...['projet', 'stade', 'delai', 'budget', 'nom', 'societe', 'email', 'telephone'].map(line).filter(Boolean),
        d.get('message') ? `\n${k.message} :\n${d.get('message')}` : ''].join('\n').trim();
    };
    f.addEventListener('change', e => { if (e.target.type === 'radio') say(e.target.closest('.bf-step').querySelector('.bf-err'), ''); });
    f.addEventListener('click', e => {
      const b = e.target.closest('[data-go]');
      if (!b) return;
      if (b.dataset.go === 'back') show(n - 1, true);
      else if (valid(n)) show(n + 1, true);
    });
    f.querySelector('.bf-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(message()); f.querySelector('.bf-copied').textContent = T.copied; } catch {}
    });
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (n < last) { if (valid(n)) show(n + 1, true); return; }
      if (!valid(n)) return;
      const ok = () => { f.hidden = true; done.classList.add('show'); done.focus(); };
      // Robots : champ piège rempli, ou formulaire complété en moins de 5 s -> succès simulé, rien n'est envoyé
      if (f.elements.site_web.value || performance.now() - t0 < 5000) return ok();
      const btns = f.querySelectorAll('[type=submit]');
      btns.forEach(b => { b.disabled = true; });
      btns[0].textContent = T.sending;
      const result = await send();
      btns.forEach(b => { b.disabled = false; });
      btns[0].textContent = T.send;
      if (result === 'ok') return ok();
      // Échec ou service saturé : les réponses restent à l'écran, l'e-mail prérempli prend le relais
      const busy = result === 'sature';
      status.querySelector('.bf-status-t').textContent = busy ? T.busyT : T.failT;
      status.querySelector('.bf-status-p').textContent = busy ? T.busyP : T.failP;
      status.querySelector('.bf-retry').hidden = busy;
      status.querySelector('.bf-mail').classList.toggle('main', busy);
      status.querySelector('.bf-mail').href = 'mailto:contact@caribbean-digital.fr?subject=' + encodeURIComponent(T.subject) + '&body=' + encodeURIComponent(message());
      f.querySelector('.bf-copied').textContent = '';
      status.hidden = false;
      status.focus();
    });
    // Envoi en JSON vers l'adresse du service d'accueil des briefs (contrat v2).
    // Un jeton de délai est demandé à la première réponse ; un seul renvoi automatique par cas (425 trop_tot, 422 jeton).
    // Sans adresse : la page de démonstration simule le résultat (?envoi=ok|sature|erreur), l'accueil n'envoie rien.
    const id = (crypto.randomUUID && crypto.randomUUID()) || Date.now().toString(36) + Math.random().toString(36).slice(2);
    const url = f.dataset.endpoint ? f.dataset.endpoint.replace(/\/?$/, '/') : '';
    let tok = '', tokAt = 0, minS = 15, tokBusy = false, tokReq = null;
    const payload = () => {
      const d = new FormData(f), o = { version: 2, id_envoi: id, langue: d.get('langue'), page: location.origin + location.pathname };
      for (const k of ['projet', 'stade', 'delai', 'budget', 'nom', 'societe', 'email', 'telephone', 'message']) o[k] = String(d.get(k) || '').trim();
      o.piege = String(d.get('site_web') || '');
      o.duree_s = Math.round((performance.now() - t0) / 1000);
      o.jeton = tok;
      return o;
    };
    const wait = s => new Promise(r => setTimeout(r, s * 1000));
    const call = async (u, init) => {
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
      try {
        const r = await fetch(u, { ...init, headers: { Accept: 'application/json', ...init.headers }, credentials: 'omit', signal: ctl.signal });
        let j = {};
        try { j = await r.json(); } catch {}
        return { s: r.status, j: j || {}, after: +r.headers.get('Retry-After') || 0 };
      } catch { return { s: 0, j: {} }; } finally { clearTimeout(timer); }
    };
    // Jeton : une seule demande à la fois ; s'il manque, l'envoi retombe sur l'e-mail prérempli
    const getTok = () => tokReq || (tokReq = call(url + 'jeton', { method: 'GET' }).then(r => {
      tokReq = null;
      tokBusy = r.s === 429;
      if (r.s !== 200 || r.j.ok !== true || typeof r.j.jeton !== 'string' || !r.j.jeton) return false;
      tok = r.j.jeton; tokAt = performance.now(); minS = Math.min(Math.max(+r.j.min_s || 15, 0), 60);
      return true;
    }));
    const ripe = () => { const left = minS - (performance.now() - tokAt) / 1000; return left > 0 ? wait(left + .3) : null; };
    // Une seule demande de jeton à la première réponse ; si elle échoue, une seule autre à l'envoi
    let asked = false;
    if (url) f.addEventListener('change', e => { if (e.target.type === 'radio' && !asked) { asked = true; getTok(); } });
    const post = body => call(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const send = async () => {
      if (!url) {
        if (!('demo' in f.dataset)) return 'erreur';
        await new Promise(r => setTimeout(r, 700));
        const m = new URLSearchParams(location.search).get('envoi');
        return ['sature', 'erreur'].includes(m) ? m : 'ok';
      }
      if (!tok) { if (tokReq) await tokReq; if (!tok && !(await getTok())) return tokBusy ? 'sature' : 'erreur'; }
      await ripe();
      const body = payload();
      let r = await post(body);
      if (r.s === 425 && r.j.erreur === 'trop_tot') {
        // Trop tôt : attendre le délai indiqué, puis renvoyer le même corps, une fois
        const s = +r.j.reessayer_dans || r.after || minS;
        if (s <= 60) { await wait(s + .3); r = await post(body); }
      } else if (r.s === 422 && r.j.erreur === 'jeton') {
        // Jeton refusé : en redemander un, attendre son délai, renvoyer une fois
        tok = '';
        if (!(await getTok())) return tokBusy ? 'sature' : 'erreur';
        await ripe();
        r = await post(payload());
      }
      if (r.s >= 200 && r.s < 300 && r.j.ok === true) return 'ok';
      if (r.s === 422 && r.j.erreur === 'jeton') tok = '';
      return r.s === 429 ? 'sature' : 'erreur';
    };
    show(0, false);
  })();

  // Heure locale de Saint-Barthélemy (UTC−4 toute l'année, sans heure d'été), mise à jour à chaque minute
  (()=>{
    const el = document.querySelector('.ct-time');
    if (!el) return;
    const T = /*T*/{}, clock = document.querySelector('.cti-clock'), hh = clock.querySelector('.hh'), mm = clock.querySelector('.mm'), ss = clock.querySelector('.ss');
    const tick = () => {
      const now = Date.now(), d = new Date(now - 4 * 36e5), h = d.getUTCHours(), m = d.getUTCMinutes(), p = n => String(n).padStart(2, '0');
      el.innerHTML = T.time.replace('%t', T.lang === 'en' ? `${h % 12 || 12}:${p(m)} ${h < 12 ? 'am' : 'pm'}` : `${p(h)}:${p(m)}`);
      hh.style.transform = `rotate(${(h % 12 + m / 60) * 30}deg)`;
      mm.style.transform = `rotate(${m * 6}deg)`;
      setTimeout(tick, 60000 - now % 60000 + 50);
    };
    // Trotteuse : animation CSS d'une minute, calée sur la seconde réelle
    ss.style.animationDelay = -((Date.now() % 60000) / 1000) + 's';
    clock.classList.add('live');
    // Les mini-illustrations ne tournent que lorsqu'elles sont à l'écran et que l'onglet est visible
    const facts = document.querySelector('.ct-facts');
    let seen = false;
    const run = () => facts.classList.toggle('run', seen && !document.hidden);
    new IntersectionObserver(es => { seen = es[0].isIntersecting; run(); }).observe(facts);
    document.addEventListener('visibilitychange', run);
    tick();
  })();
