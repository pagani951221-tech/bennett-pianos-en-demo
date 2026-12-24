// The page without the 3D: form, phone bar, header, and the four things a piano can be doing.
(()=>{const $=s=>document.querySelector(s),root=document.documentElement;
const WHY={'Out of tune':'The strings have slipped a little. Tuning brings each one back, and regular visits keep it there.','A key sticks':'A key that stays down is often a tight fit in its cloth or wood. It usually needs easing, not replacing.','A note keeps sounding':'The damper should drop back on the string when you let go. This one stays up.','It feels heavy':'Too much friction makes every key slower to go down and slower to come back. Regulation sets the touch again.'};
let pick='';const what=$('#what');
$('#sym').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;for(const x of $('#sym').children)x.setAttribute('aria-pressed',x==b);const t=b.textContent;$('#why').textContent=WHY[t];
  // only replace our own words, never what somebody typed
  if(!what.value.trim()||what.value.trim()==pick)what.value=t;pick=t;dispatchEvent(new CustomEvent('symptom',{detail:t}))});
$('#form').addEventListener('submit',e=>{e.preventDefault();const kind=$('[name=kind]:checked').value,v=s=>$(s).value.trim();
  const body=`Hello,\n\nPiano: ${kind}\nWhere: ${v('#town')||'(please add)'}\nLast tuned: ${v('#last')}\n\n${v('#what')||'(what is the piano doing?)'}\n\nThanks`;
  location.href='mailto:enquiries@bennettpianos.co.nz?subject='+encodeURIComponent('Piano enquiry')+'&body='+encodeURIComponent(body);$('#note').textContent='Check the message in your email app, then send it.'});
// phone: one button with the three numbers behind it; out of the way when the numbers are on screen, over a control, or while typing
const bar=$('#bar'),b=$('#barb'),l=$('#barl'),open=v=>{l.hidden=!v;b.setAttribute('aria-expanded',v)};b.addEventListener('click',()=>open(l.hidden));
addEventListener('keydown',e=>{if(e.key=='Escape'&&!l.hidden){open(false);b.focus()}});document.addEventListener('click',e=>{if(!bar.contains(e.target))open(false)});
const seen=new Set,vis=()=>{const off=[...seen].some(e=>e.id!='sym'||root.classList.contains('no3d'));bar.classList.toggle('off',off);if(off)open(false)};
const io=new IntersectionObserver(a=>{for(const e of a)seen[e.isIntersecting?'add':'delete'](e.target);vis()});[$('#ring'),$('#form'),$('#sym'),$('.pv')].forEach(e=>io.observe(e)); // #sym only counts on the page without 3D, where it scrolls past the button
})();

// The change: the picture is a keyboard. A run from the left to the right, and every key that goes down takes its strip of the old picture with it.
const PV = {
  d: 1700, w: .5,
  swap({ box, a, b, W, H, P, mv, el, copy }) {
    const n = P ? 7 : 14, w = W / n, at = i => .1 + .46 * i / (n - 1), fall = t => [{ transform: 'none', offset: 0 }, { transform: 'none', offset: t, easing: 'cubic-bezier(.3,0,.6,1)' }, { transform: `translateY(${H * .02}px)`, offset: t + .07, easing: 'cubic-bezier(.65,0,.9,.55)' }, { transform: `translateY(${H + 30}px)`, offset: t + .4 }, { transform: `translateY(${H + 30}px)`, offset: 1 }];
    for (let i = 0; i < n; i++) {
      const x = Math.round(i * w), x1 = Math.round((i + 1) * w), k = el('fxl', box, `left:${x}px;top:0;width:${x1 - x}px;height:${H}px;border-radius:0 0 ${w * .09}px ${w * .09}px`);
      copy(a, k, -x, 0);
      mv(el('fxh', k, 'background:linear-gradient(90deg,rgba(255,255,255,.55),rgba(255,255,255,0) 5%,rgba(0,0,0,0) 90%,rgba(20,10,8,.75)),linear-gradient(transparent 94%,rgba(20,10,8,.4))'), { opacity: 0 }, { opacity: 1 }, 0, .1, 'ease-out');
      mv(k, fall(at(i)));
    }
    // black keys, two and three in turn
    for (let i = 0; i < n - 1; i++) if (![2, 6].includes(i % 7)) {
      const k = el('fxl', box, `left:${(i + 1) * w - w * .28}px;top:${-H * .03}px;width:${w * .56}px;height:${H * .6}px;overflow:visible`), c = el('fxh', k, `border-radius:0 0 ${w * .07}px ${w * .07}px;background:linear-gradient(90deg,#000,#45403b 16% 76%,#0b0a09);box-shadow:inset 0 ${-H * .035}px ${H * .014}px ${-H * .012}px #6a645e,0 8px 14px rgba(0,0,0,.5)`);
      mv(c, { transform: `translateY(${-H * .62}px)` }, { transform: 'none' }, 0, .1 + .06 * (i / n), 'cubic-bezier(.2,.8,.3,1)');
      mv(k, fall(Math.min(.58, at(i) + .035)));
    }
    return b;
  }
};

// Photo version: one full-screen photograph per stop. Scrolling, the buttons, a sideways swipe or a tap on the picture bring the next one.
// How it changes is the site's own PV.swap: it puts the moving pieces into box and returns the scene that lies underneath; going back plays the same thing backwards.
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], { min, max, abs, round } = Math;
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, show = $('.pv'), wall = $('.pw', show), SC = $$('.ps', wall), SAY = $$('.py>*', show), TB = $$('[data-go]', show);
  const N = SC.length - 1, D = PV.d || 1100, EZ = 'cubic-bezier(.66,0,.2,1)';
  let cur = 0, want = 0, busy = false, hold = null, ht = 0, drift = [];
  const el = (c, p, css = '', html = '') => { const e = document.createElement('div'); e.className = c; e.style.cssText = css; e.innerHTML = html; p?.append(e); return e; };
  const poly = P => `polygon(${P.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')})`;

  function prep(a, b, back) {
    const W = wall.clientWidth, H = wall.clientHeight, A = [], box = el('fx');
    box.setAttribute('aria-hidden', 'true');
    // a second copy of a whole scene, in the state it is in now
    const copy = (s, p, x = 0, y = 0) => {
      const c = s.cloneNode(true), t = getComputedStyle($('img', s)).transform;
      c.classList.add('on'); c.style.cssText += `;inset:auto;left:${x}px;top:${y}px;width:${W}px;height:${H}px`;
      $$('img', c).forEach(i => { i.style.transform = t; }); p?.append(c); return c;
    };
    // mv(piece, from, to, start 0..1, end 0..1, easing) or mv(piece, whole list of keyframes)
    const mv = (e, f, to, t0 = 0, t1 = 1, ez = EZ) => {
      let K = f;
      if (!Array.isArray(f)) { K = [{ ...f, offset: 0 }]; if (t0) K.push({ ...f, offset: t0 }); K.at(-1).easing = ez; K.push({ ...to, offset: t1 }); if (t1 < 1) K.push({ ...to, offset: 1 }); }
      A.push(e.animate(K, { duration: D, fill: 'both', direction: back ? 'reverse' : 'normal' })); return e;
    };
    // a window of radius R (css gives its shape) that moves and grows over the picture while scene b stands still behind it; f(0..1) gives x, y from the middle and the scale
    const iris = (R, css, f, t0 = 0, t1 = 1) => {
      const k0 = 2 * R / min(W, H), w = el('fxl', box, `left:${W / 2 - R}px;top:${H / 2 - R}px;width:${2 * R}px;height:${2 * R}px;${css}`), i = el('fxh', w), n = 44, K = [], L = [];
      copy(b, i, W / 2 * -1 + R, H / 2 * -1 + R);
      for (let j = 0; j <= n; j++) {
        const { x = 0, y = 0, s } = f(j / n), g = min(1, s * k0), o = t0 + (t1 - t0) * j / n;
        K.push({ transform: `translate(${x}px,${y}px) scale(${s})`, offset: o }); L.push({ transform: `scale(${min(k0, 1 / s)}) translate(${-x * g}px,${-y * g}px)`, offset: o });
      }
      [K, L].forEach(q => { if (t0) q.unshift({ ...q[0], offset: 0 }); if (t1 < 1) q.push({ ...q.at(-1), offset: 1 }); });
      mv(w, K); mv(i, L); return w;
    };
    // for coverings: scene a is there until the middle, then it is gone
    const till = (t = .5) => mv(copy(a, box), [{ opacity: 1, offset: 0 }, { opacity: 1, offset: t }, { opacity: 0, offset: t }, { opacity: 0, offset: 1 }]);
    const under = PV.swap({ box, a, b, W, H, P: W < H, copy, mv, el, poly, till, iris });
    if (!back && under == b) {
      $$('img', b).forEach(i => mv(i, { transform: 'scale(1.12)' }, { transform: 'none' }, .1, 1, 'cubic-bezier(.2,.6,.2,1)'));
      $$('.pt', b).forEach((e, i) => mv(e, { translate: '0 .4em', opacity: 0 }, { translate: '0 0', opacity: 1 }, min(.6, (PV.w ?? .4) + .08 * i), 1, 'cubic-bezier(.2,.7,.2,1)'));
    }
    return { box, A, under };
  }
  async function swing(a, b, back) {
    const { box, A, under } = prep(a, b, back);
    under.classList.add('on'); wall.append(box); (under == b ? a : b).classList.remove('on');
    await Promise.all(A.map(x => x.finished));
    (back ? a : b).classList.add('on'); (back ? b : a).classList.remove('on'); A.forEach(x => x.cancel()); box.remove();
  }
  const ready = s => Promise.race([Promise.all($$('img', s).map(m => { m.loading = 'eager'; return m.decode().catch(() => { }); })), new Promise(r => setTimeout(r, 900))]);
  const ui = i => {
    show.dataset.i = i;
    const s = SC[i].style;
    document.documentElement.style.setProperty('--hk', s.getPropertyValue('--h') || s.getPropertyValue('--k'));
    SAY.forEach((e, k) => e.classList.toggle('on', k == i));
    TB.forEach(e => e.setAttribute('aria-pressed', e.dataset.go == i));
    dispatchEvent(new CustomEvent('stop', { detail: i }));
  };
  // while a picture stands still the camera moves in a little
  const live = () => { drift.forEach(d => d.cancel()); if (!RM) drift = $$('img', SC[cur]).map(i => i.animate([{ transform: 'none' }, { transform: 'scale(1.05)' }], { duration: 9000, easing: 'cubic-bezier(.35,0,.65,1)', fill: 'forwards' })); };
  async function go(i) {
    want = i; ui(i); if (busy) return; busy = true;
    while (cur != want) {
      const a = cur, b = want;
      await ready(SC[b]);
      if (!RM) await swing(SC[min(a, b)], SC[max(a, b)], b < a);
      cur = b; SC.forEach((s, k) => s.classList.toggle('on', k == b)); live();
    }
    busy = false;
  }
  const span = () => show.offsetHeight - innerHeight, at = () => round(min(1, max(0, (scrollY - show.offsetTop) / span())) * N);
  // a button goes straight to its picture; the scroll position follows without playing the ones in between
  const jump = i => {
    hold = show.offsetTop + span() * i / N; clearTimeout(ht); ht = setTimeout(() => { hold = null; }, 1800);
    scrollTo({ top: hold, behavior: RM ? 'instant' : 'smooth' }); go(i);
  };
  addEventListener('scroll', () => {
    if (hold != null) { if (abs(scrollY - hold) < 3) hold = null; return; }
    const i = at(); if (i != want) go(i);
  }, { passive: true });
  ['wheel', 'touchstart'].forEach(e => addEventListener(e, () => { hold = null; }, { passive: true }));
  TB.forEach(b => b.addEventListener('click', () => jump(+b.dataset.go)));
  let x0 = 0, y0 = 0;
  wall.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  wall.addEventListener('pointerup', e => {
    if (e.button || e.target.closest('a,button,label')) return;
    const x = e.clientX - x0, y = e.clientY - y0, i = abs(x) > 44 && abs(x) > 1.4 * abs(y) ? want - Math.sign(x) : abs(x) + abs(y) < 9 ? want + 1 : want;
    if (i != want && i >= 0 && i <= N) jump(i);
  });
  // the first time such layers are drawn costs a hitch: draw the middle of one change once, almost transparent, right after loading
  addEventListener('load', async () => {
    for (const s of SC) await ready(s);
    if (RM || busy || cur) return;
    const { box, A } = prep(SC[0], SC[1]);
    box.style.opacity = .004;
    A.forEach(x => { if (box.contains(x.effect.target)) { x.pause(); x.currentTime = D * .45; } else x.cancel(); });
    wall.append(box); setTimeout(() => { A.forEach(x => x.cancel()); box.remove(); }, 250);
  });
  ui(0); live(); if (at()) go(at());
})();
