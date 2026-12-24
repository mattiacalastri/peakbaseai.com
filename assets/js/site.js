/* Peakbase AI · sito ufficiale · comportamento (21/12/2026) */
/* L'indirizzo della registrazione nell'app col dominio del modulo: dopo ?lang= il dominio si aggiunge con & */
/* Solo il dominio nell'indirizzo: l'email nel frammento è finita nel pixel di Meta il 23/12; ora va nel corpo di un POST (pbVersoApp) */
function pbRegistrazione(base, sito) {
  const dom = String(sito || '').replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
  return base + (base.indexOf('?') < 0 ? '?' : '&') + 'domain=' + encodeURIComponent(dom);
}
/* Passaggio all'app con email e sito nel corpo di un POST (mai nell'indirizzo): una volta sola anche se si clicca e scade il tempo */
function pbVersoApp(base, sito, email) {
  let fatto = false;
  return () => {
    if (fatto) return; fatto = true;
    const u = new URL(base); u.pathname = u.pathname.replace(/\/registrati\/?$/, '/registrati/inizia');
    const fm = document.createElement('form'); fm.method = 'POST'; fm.action = u.toString(); fm.hidden = true;
    [['email', email], ['domain', String(sito || '').replace(/^https?:\/\//i, '').split(/[/?#]/)[0]]].forEach(([n, v]) => {
      const i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v || ''; fm.appendChild(i);
    });
    document.body.appendChild(fm); fm.submit();
  };
}
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const T = window.PB_T || {};

  /* menu di vetro: luce che segue il cursore */
  const bar = $('.nav__bar');
  if (bar && fine) bar.addEventListener('pointermove', e => {
    const r = bar.getBoundingClientRect();
    bar.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    bar.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
  const mb = $('.menu-btn'), links = $('.nav__links');
  if (mb) mb.addEventListener('click', () => {
    const o = links.toggleAttribute('data-open'); mb.setAttribute('aria-expanded', o);
  });
  if (links) $$('a', links).forEach(a => a.addEventListener('click', () => { links.removeAttribute('data-open'); mb && mb.setAttribute('aria-expanded', 'false'); }));

  /* lingua */
  const lang = $('.lang');
  if (lang) {
    const b = $('button', lang);
    b.addEventListener('click', e => { e.stopPropagation(); const o = lang.toggleAttribute('data-open'); b.setAttribute('aria-expanded', o); });
    document.addEventListener('click', () => { lang.removeAttribute('data-open'); b.setAttribute('aria-expanded', 'false'); });
  }

  /* pulsanti: luce sotto il cursore */
  if (fine) $$('.btn').forEach(btn => btn.addEventListener('pointermove', e => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--bx', (e.clientX - r.left) + 'px');
    btn.style.setProperty('--by', (e.clientY - r.top) + 'px');
  }));

  /* schede vive: inclinazione 3D, luce e bordo */
  if (fine && !calm) $$('.live').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--lx', x * 100 + '%'); c.style.setProperty('--ly', y * 100 + '%');
      const k = c.dataset.tilt ? +c.dataset.tilt : 4;
      c.style.setProperty('--ty', ((x - .5) * k) + 'deg'); c.style.setProperty('--tx', ((.5 - y) * k) + 'deg');
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--tx', '0deg'); c.style.setProperty('--ty', '0deg'); });
  });

  /* mascotte: la testa segue il mouse */
  const heads = $$('[data-follow]');
  if (heads.length && fine && !calm) {
    let raf = 0, mx = 0, my = 0;
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(look); }, { passive: true });
    function look() {
      raf = 0;
      heads.forEach(h => {
        const r = h.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        const dx = (mx - (r.left + r.width / 2)) / innerWidth, dy = (my - (r.top + r.height / 2)) / innerHeight;
        // la scimmia è un'immagine piatta: ruotarla in 3D la stira e si vede il 2D. Segue il mouse col corpo:
        // si sposta di qualche pixel verso il puntatore e piega la testa nel piano, come chi si sporge a guardare.
        const cl = (v, m) => Math.max(-m, Math.min(m, v));
        h.style.setProperty('--px', cl(dx * 26, 9) + 'px');
        h.style.setProperty('--py', cl(dy * 20, 6) + 'px');
        h.style.setProperty('--rz', cl(dx * 16, 7) + 'deg');
      });
      const st = $('.console');
      if (st) { const r = st.getBoundingClientRect(); const dx = (mx - (r.left + r.width / 2)) / r.width, dy = (my - (r.top + r.height / 2)) / innerHeight;
        st.style.setProperty('--ry', (dx * 3) + 'deg'); st.style.setProperty('--rx', (-dy * 2.5) + 'deg'); }
    }
  }

  /* occhiolino con stellina: da solo ogni tanto, e al passaggio o al tocco */
  const winkers = $$('[data-wink]');
  const wink = m => { if (calm || m.classList.contains('is-wink')) return; m.classList.add('is-wink'); setTimeout(() => m.classList.remove('is-wink'), 1150); };
  winkers.forEach(m => { m.addEventListener('pointerenter', () => wink(m)); m.addEventListener('click', () => wink(m)); });
  if (winkers.length && !calm) {
    setTimeout(() => wink(winkers[0]), 2600);
    setInterval(() => { const vis = winkers.filter(m => { const r = m.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }); if (vis.length) wink(vis[Math.floor(Math.random() * vis.length)]); }, 7000);
  }

  /* scimmia animata (loop trasparente approvato da Mattia): arriva dopo il caricamento, ferma con «riduci movimento» */
  if (!calm) addEventListener('load', () => setTimeout(() => $$('[data-video]').forEach(m => {
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.innerHTML = '<source src="/assets/video/peakbase-ai-scimmia-loop-safari.mov" type=\'video/mp4; codecs="hvc1"\'><source src="/assets/video/peakbase-ai-scimmia-loop.webm" type="video/webm">';
    v.addEventListener('playing', () => { m.classList.add('is-video'); m.removeAttribute('data-wink'); }, { once: true });
    m.appendChild(v); v.play && v.play().catch(() => {});
    let inView = true;
    const sync = () => { if (inView && !document.hidden) v.play().catch(() => {}); else v.pause(); };
    new IntersectionObserver(es => { inView = es[es.length - 1].isIntersecting; sync(); }).observe(m);
    document.addEventListener('visibilitychange', sync);
  }), 400));

  /* comparsa allo scorrimento */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv,.steps').forEach(el => io.observe(el));

  /* console dell'agente: scrive, salva la copia, si riporta com'era */
  const con = $('.console:not(.board)');
  if (con && T.demo) {
    const D = T.demo, eds = $$('.edit', con), say = $('.mascot__say span'), serpT = $('.serp__t'), serpD = $('.serp__d');
    const status = $('[data-status]', con), undo = $('[data-undo]', con), side = $$('.moves li', con);
    let run = 0, applied = false;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const worker = $('.worker', con);
    const moveTo = ed => { if (!worker) return; if (!ed) { worker.removeAttribute('data-on'); return; }
      worker.setAttribute('data-on', ''); worker.style.transform = 'translate3d(0,' + (ed.offsetTop + ed.offsetHeight / 2 - 28) + 'px,0)'; };
    const setOld = () => { moveTo(null); eds.forEach((ed, i) => { $('.new', ed).textContent = ''; $('.old', ed).style.opacity = 1; ed.removeAttribute('data-on'); ed.removeAttribute('data-done'); });
      serpT.textContent = D.fields[0].old; serpD.textContent = D.fields[1].old; };
    async function type(el, text, id) {
      el.classList.add('caret');
      for (let i = 1; i <= text.length; i++) { if (id !== run) return false; el.textContent = text.slice(0, i); await sleep(calm ? 0 : 16 + Math.random() * 22); }
      el.classList.remove('caret'); return true;
    }
    async function play() {
      const id = ++run; applied = false; setOld(); undo.disabled = true;
      side.forEach((li, i) => { li.removeAttribute('data-done'); li.toggleAttribute('data-on', i === 0); });
      status.textContent = D.reading; say && (say.textContent = D.sayRead);
      await sleep(1400); if (id !== run) return;
      status.textContent = D.writing; say && (say.textContent = D.sayWrite);
      for (let i = 0; i < eds.length; i++) {
        const ed = eds[i];
        if (!ed.offsetParent) { $('.new', ed).textContent = D.fields[i].new; ed.setAttribute('data-done', ''); continue; }
        ed.setAttribute('data-on', ''); $('.old', ed).style.opacity = .55; if (ed.offsetParent) moveTo(ed);
        const ok = await type($('.new', ed), D.fields[i].new, id); if (!ok) return;
        if (i === 0) serpT.textContent = D.fields[0].new;
        if (i === 1) serpD.textContent = D.fields[1].new;
        ed.removeAttribute('data-on'); ed.setAttribute('data-done', ''); await sleep(350);
      }
      if (id !== run) return;
      moveTo(null); applied = true; undo.disabled = false; status.textContent = D.done; say && (say.textContent = D.sayDone);
      side[0].removeAttribute('data-on'); side[0].setAttribute('data-done', '');
    }
    undo.addEventListener('click', () => {
      if (!applied) return; run++; applied = false; setOld();
      status.textContent = D.restored; say && (say.textContent = D.sayRestored); undo.disabled = true;
      side[0].removeAttribute('data-done');
      setTimeout(() => { if (!applied) play(); }, 4200);
    });
    const vio = new IntersectionObserver(es => { if (es[0].isIntersecting) { vio.disconnect(); setTimeout(play, 500); } });
    vio.observe(con);
  }

  /* piano: ogni mossa si apre */
  $$('.mv button').forEach(b => b.addEventListener('click', () => {
    const mv = b.closest('.mv'), o = !mv.hasAttribute('data-open');
    $$('.mv[data-open]').forEach(m => { m.removeAttribute('data-open'); $('button', m).setAttribute('aria-expanded', 'false'); });
    if (o) { mv.setAttribute('data-open', ''); b.setAttribute('aria-expanded', 'true'); }
  }));

  /* risposte AI: domande d'esempio */
  const chat = $('.chat');
  if (chat && T.chat) {
    const qs = $$('.chat__qs button', chat), q = $('.bubble-q', chat), a = $('.bubble-a .txt', chat), ul = $('.cites ul', chat);
    let cid = 0;
    async function show(i) {
      const C = T.chat[i], id = ++cid;
      qs.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
      q.textContent = C.q; a.textContent = ''; ul.innerHTML = '';
      const words = C.a.split(' ');
      for (let k = 0; k < words.length; k++) { if (id !== cid) return; a.textContent += (k ? ' ' : '') + words[k]; await new Promise(r => setTimeout(r, calm ? 0 : 28)); }
      C.cites.forEach((c, k) => setTimeout(() => { if (id !== cid) return;
        const li = document.createElement('li'); if (c.you) li.setAttribute('data-you', '');
        li.innerHTML = `<i>${k + 1}</i><span></span><small></small>`; li.children[1].textContent = c.d; li.children[2].textContent = c.s;
        ul.appendChild(li); }, k * 160));
    }
    qs.forEach((b, i) => b.addEventListener('click', () => show(i)));
    const cio = new IntersectionObserver(es => { if (es[0].isIntersecting) { cio.disconnect(); show(0); } });
    cio.observe(chat);
  }

  /* prima e dopo */
  $$('.cmp').forEach(c => {
    const r = $('input[type=range]', c);
    const set = v => c.style.setProperty('--cut', v + '%');
    if (innerWidth < 700) r.value = 35;
    r.addEventListener('input', () => set(r.value)); set(r.value);
  });
  $$('[data-restore]').forEach(b => b.addEventListener('click', () => {
    const c = $('.cmp'); if (!c) return; const r = $('input', c);
    let v = +r.value; const go = () => { v = Math.min(100, v + 4); r.value = v; c.style.setProperty('--cut', v + '%'); if (v < 100) requestAnimationFrame(go); };
    go(); b.textContent = b.dataset.doneLabel || b.textContent; b.disabled = true;
    setTimeout(() => { const v0 = innerWidth < 700 ? 35 : 50; r.value = v0; c.style.setProperty('--cut', v0 + '%'); b.disabled = false; b.textContent = b.dataset.label; }, 3500);
  }));

  /* prezzi: mensile o annuale */
  $$('[data-billing]').forEach(b => b.addEventListener('click', () => {
    $$('[data-billing]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('[data-price]').forEach(e => e.hidden = e.dataset.price !== b.dataset.billing);
  }));

  /* report col marchio dell'agenzia */
  $$('.swatches button').forEach(b => b.addEventListener('click', () => {
    const rep = $('.report'); rep.style.setProperty('--ag', b.dataset.c);
    $('.report__logo').textContent = b.dataset.l; $('.report__head b').textContent = b.dataset.n;
    $$('.swatches button').forEach(x => x.setAttribute('aria-pressed', x === b));
  }));

  /* modulo a due passi → n8n → CRM */
  const ENDPOINT = 'https://n8n.srv1432354.hstgr.cloud/webhook/peakbase-contatti';
  /* codice partner: ?ref=<codice> vale per la visita in corso (sessionStorage, niente cookie) */
  try { const r0 = new URLSearchParams(location.search).get('ref'); if (r0 && /^[a-z0-9_-]{2,40}$/i.test(r0)) sessionStorage.setItem('pb_ref', r0.toLowerCase()); } catch (e) {}
  const refCode = () => { try { return sessionStorage.getItem('pb_ref') || ''; } catch (e) { return ''; } };
  $$('form.lead').forEach(f => {
    const more = $('.lead__more', f), msg = $('.lead__msg', f), sito = f.elements.sito;
    const norm = v => v.trim().replace(/\s+/g, '');
    const okSite = v => /^(https?:\/\/)?[^\s.\/]+\.[^\s]{2,}/i.test(norm(v));
    f.addEventListener('submit', async e => {
      e.preventDefault(); msg.textContent = ''; msg.removeAttribute('data-k');
      if (more.hidden) {
        if (!okSite(sito.value)) { msg.dataset.k = 'err'; msg.textContent = T.form.badSite; sito.focus(); return; }
        more.hidden = false; f.elements.email.focus(); track('lead_step1', {}); return;
      }
      const em = f.elements.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { msg.dataset.k = 'err'; msg.textContent = T.form.badEmail; f.elements.email.focus(); return; }
      if (!f.elements.privacy.checked) { msg.dataset.k = 'err'; msg.textContent = T.form.badPrivacy; return; }
      const btn = $('.lead__send .btn', f); btn.disabled = true; const lab = btn.innerHTML; btn.textContent = T.form.sending;
      const p = new URLSearchParams(location.search);
      const body = { sito: norm(sito.value), email: em, nome: f.elements.nome.value.trim(), privacy: true,
        consenso_testo: $('.check span', f).textContent.trim(), pubblico: f.dataset.pubblico || 'azienda', pagina: location.pathname,
        pb_trappola: f.elements.pb_trappola.value, lingua: document.documentElement.lang, ref: refCode() };
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(k => { if (p.get(k)) body[k] = p.get(k); });
      /* 24/12/2026 (Paolo Buro bloccato dalla compilazione automatica di Chrome): l'invio non deve mai fermare chi vuole provare.
         Tempo massimo per tentativo, un secondo tentativo se la rete cade, e per le aziende il passaggio all'app avviene comunque:
         la registrazione nell'app raccoglie di nuovo email e sito, quindi il contatto non si perde neanche con un blocco degli annunci. */
      const azienda = (f.dataset.pubblico || 'azienda') !== 'partner'; /* aziende e agenzie vanno alla registrazione (Mattia, 24/12) */
      const invia = async () => {
        const ctl = typeof AbortController === 'function' ? new AbortController() : null;
        const t = ctl ? setTimeout(() => ctl.abort(), 12000) : null;
        try {
          const r = await fetch(ENDPOINT, { method: 'POST', mode: 'cors', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined });
          const j = await r.json().catch(() => ({}));
          return { ok: r.ok && j.ok, motivo: j.motivo || '', rete: false };
        } catch (e) { return { ok: false, motivo: '', rete: true, scaduto: !!(e && e.name === 'AbortError') }; }
        finally { if (t) clearTimeout(t); }
      };
      let esito = await invia();
      /* si ritenta solo un errore di rete veloce, mai un tempo scaduto (il server potrebbe averla già presa). Un errore di rete può
         comunque arrivare dopo che il server l'ha presa: il doppione costa al più una nota e un avviso in più, il contatto si aggiorna per email */
      if (!esito.ok && esito.rete && !esito.scaduto) esito = await invia();
      const passaAllApp = () => {
        if (!(window.PB_SIGNUP && azienda)) return false;
        const vai = pbVersoApp(window.PB_SIGNUP, body.sito, body.email);
        const go = $('.lead__go', f); if (go) go.addEventListener('click', vai, { once: true });
        setTimeout(vai, calm ? 400 : 1400);
        return true;
      };
      if (esito.ok) {
        f.setAttribute('data-done', ''); track('generate_lead', { form: f.dataset.pubblico || 'azienda' });
        /* le aziende passano alla registrazione dell'app con email e sito già scritti (Mattia, 23/12: «evita che venga chiesta
           una seconda volta, salvala prima»). Viaggiano nel corpo di un POST a /registrati/inizia, che li tiene nella sessione:
           mai nell'indirizzo, da dove il 23/12 il pixel di Meta aveva letto l'email. */
        passaAllApp();
        return;
      }
      /* un dato sbagliato si dice com'è; tutto il resto (rete, blocchi, server) per un'azienda non è un vicolo cieco */
      const dato = { 'email non valida': T.form.badEmail, 'sito non valido': T.form.badSite, 'informativa non confermata': T.form.badPrivacy }[esito.motivo];
      if (!dato && azienda && window.PB_SIGNUP) {
        f.setAttribute('data-done', ''); track('generate_lead_fallback', { form: 'azienda' });
        passaAllApp();
        return;
      }
      msg.dataset.k = 'err'; msg.textContent = dato || T.form.fail; btn.disabled = false; btn.innerHTML = lab;
    });
  });

  /* consenso dei cookie → Google Tag Manager (consent mode v2) */
  function track(ev, p) {
    /* senza consenso nessun evento resta in coda: GTM lo leggerebbe dopo un «Accetto» successivo */
    if (!window.PB_CONSENSO) return;
    if (window.PB_GTM) (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: ev }, p));
    else if (window.gtag) gtag('event', ev, p);
  }
  /* v3 dal 23/12/2026: il consenso copre Analytics, Google Ads e il pixel di Meta; le scelte v1 (solo Analytics) e v2 (senza Meta) non valgono più, quindi si richiede */
  const KEY = 'pb_consent_v3', ck = $('.cookie');
  try { localStorage.removeItem('pb_consent_v1'); localStorage.removeItem('pb_consent_v2'); } catch (e) {}
  /* la scelta vale anche per app.peakbaseai.com: il cookie pb_consent sul dominio radice la porta all'app (localStorage non attraversa i sottodomini) */
  const shareConsent = v => { try {
    const dom = /(^|\.)peakbaseai\.com$/.test(location.hostname) ? '; domain=.peakbaseai.com' : '';
    // valore con la versione: l'app accetta solo v3.1
    document.cookie = 'pb_consent=' + (v === null ? '; max-age=0' : (v ? 'v3.1' : 'v3.0') + '; max-age=15552000') + dom + '; path=/; SameSite=Lax; Secure';
  } catch (e) {} };
  const apply = v => { window.PB_CONSENSO = !!v; const g = v ? 'granted' : 'denied';
    window.gtag && gtag('consent', 'update', { analytics_storage: g, ad_storage: g, ad_user_data: g, ad_personalization: 'denied' });   // misura sì, personalizzazione degli annunci no
    if (window.fbq) fbq('consent', v ? 'grant' : 'revoke');   // revoca nella stessa pagina: il pixel di Meta smette di inviare
    if (v) window.PB_LOAD_GTM && window.PB_LOAD_GTM(); };
  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === null) { shareConsent(null);   // nessuna scelta v2: un cookie condiviso rimasto da prima non vale per l'app
    ck && setTimeout(() => {   // ricontrolla: la scelta può essere arrivata da un'altra scheda
    let ora = null; try { ora = localStorage.getItem(KEY); } catch (e) {}
    if (ora === null) ck.setAttribute('data-show', '');
  }, 900); } else { apply(saved === '1'); shareConsent(saved === '1'); }
  $$('[data-consent]').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.consent === '1'; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {}
    apply(v); shareConsent(v); ck && ck.removeAttribute('data-show');
  }));
  $$('[data-cookie-open]').forEach(b => b.addEventListener('click', () => ck && ck.setAttribute('data-show', '')));
  /* revoca da un'altra scheda (o dati del sito cancellati): la scelta in memoria si riallinea */
  addEventListener('storage', e => {
    if (e.key !== KEY && e.key !== null) return;
    const v = e.key === null ? null : e.newValue;
    apply(v === '1'); shareConsent(v === null ? null : v === '1');
    if (ck) v === null ? ck.setAttribute('data-show', '') : ck.removeAttribute('data-show');  // scelta fatta altrove: banner chiuso; dati cancellati: si richiede
  });
})();

/* la squadra di Peaky: ognuno parte da un punto diverso del suo gesto, così non si muovono all'unisono;
   fuori dallo schermo si fermano, e con «riduci movimento» resta il fotogramma fermo */
(() => {
  const pk = [...document.querySelectorAll('video[data-peaky]')];
  if (!pk.length) return;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { pk.forEach(v => { v.removeAttribute('autoplay'); v.pause(); }); return; }
  const sfasa = (v, i) => { if (v.duration) v.currentTime = (v.duration * i * 0.27) % v.duration; };
  pk.forEach((v, i) => v.readyState >= 1 ? sfasa(v, i) : v.addEventListener('loadedmetadata', () => sfasa(v, i), { once: true }));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { rootMargin: '120px' });
    pk.forEach(v => io.observe(v));
  }
})();
