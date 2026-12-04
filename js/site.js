/* =========================================================
   SITE SETTINGS: fill these in before going live
   ========================================================= */
window.DMF = {
  // LegitFit purchase link for each adult plan: [1 month, 3 months, 6 months, 12 months]
  // (LegitFit > Products > Memberships > click the plan > copy link)
  legitfit: ['', '', '', ''],
  // Used for any plan above that's still blank (e.g. Don's main LegitFit sign-up page)
  legitfitFallback: '',
  instagram: '',          // e.g. https://www.instagram.com/donmaguirefitness/
  reviews: 'https://www.google.com/search?q=Don+Maguire+Fitness+Ballybofey+reviews',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=Don+Maguire+Fitness%2C+Cannon+Business+Park%2C+Ballybofey',
  // Once you have Don's Google place ID, add &destination_place_id=PLACE_ID to the directions link above.
  // Google Analytics 4 measurement ID (e.g. 'G-ABC123XYZ'). Leave blank for no analytics.
  // When set, a small cookie banner appears and Analytics only loads if the visitor taps Accept.
  ga4: ''
};

/* Lightweight vanilla takes on React Bits components used across the redesign concepts:
   BlurText, SplitText, CountUp, SpotlightCard, Magnet, ClickSpark, ScrollVelocity, RotatingText,
   DecryptedText, TiltedCard, AnimatedList, plus open-now status, toggles, filters and a demo toast. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(pointer: fine)').matches;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function inView(el, fn, th) {
    if (!('IntersectionObserver' in window)) return fn();
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } }); }, { threshold: th || 0.3 });
    io.observe(el);
  }

  /* BlurText: words sharpen in, one after another */
  $$('[data-blur]').forEach(function (el) {
    if (reduce) return;
    var words = el.innerHTML.split(/(\s+|<br>)/), base = +(el.getAttribute('data-blur') || 0);
    el.innerHTML = words.map(function (w, i) {
      if (/^\s+$|^<br>$/.test(w) || !w) return w;
      return '<span class="rb-blur" style="animation-delay:' + (base + i * 55) + 'ms">' + w + '</span>';
    }).join('');
  });

  /* SplitText: letters rise in */
  $$('[data-split]').forEach(function (el) {
    if (reduce) return;
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(' ')); return; }
            var word = document.createElement('span');
            word.style.cssText = 'display:inline-block;white-space:nowrap';
            w.split('').forEach(function (ch) {
              var s = document.createElement('span');
              s.className = 'rb-char'; s.textContent = ch; s.style.animationDelay = (n++ * 28) + 'ms';
              word.appendChild(s);
            });
            f.appendChild(word);
          });
          node.replaceChild(f, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(el);
  });

  /* CountUp: numbers count up when they scroll into view (final value is the resting state) */
  $$('[data-count]').forEach(function (el) {
    if (reduce) return;
    var to = parseFloat(el.getAttribute('data-count')), pre = el.getAttribute('data-pre') || '', suf = el.getAttribute('data-suf') || '';
    inView(el, function () {
      var t0 = performance.now(), d = 1400;
      (function tick(t) {
        var p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 4);
        el.textContent = pre + Math.round(to * e) + suf;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }, 0.6);
  });

  /* SpotlightCard: a soft light follows the cursor */
  $$('.spot').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* Magnet: buttons lean toward the cursor */
  if (fine && !reduce) $$('.magnet').forEach(function (el) {
    var zone = el.parentElement;
    zone.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) > 140) { el.style.transform = ''; return; }
      el.style.transform = 'translate(' + dx * 0.18 + 'px,' + dy * 0.25 + 'px)';
    });
    zone.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  /* ClickSpark: a burst of lines on click */
  var sparkCv = null, ctx = null, sparks = [];
  function spark(x, y, col) {
    if (reduce) return;
    if (!sparkCv) {
      sparkCv = document.createElement('canvas');
      sparkCv.setAttribute('aria-hidden', 'true');
      sparkCv.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999';
      document.body.appendChild(sparkCv); ctx = sparkCv.getContext('2d');
    }
    sparkCv.width = innerWidth; sparkCv.height = innerHeight;
    var t0 = performance.now();
    for (var i = 0; i < 9; i++) sparks.push({ x: x, y: y, a: (Math.PI * 2 * i) / 9, t0: t0, col: col });
    if (sparks.length === 9) requestAnimationFrame(drawSparks);
  }
  function drawSparks(t) {
    ctx.clearRect(0, 0, sparkCv.width, sparkCv.height);
    sparks = sparks.filter(function (s) {
      var p = (t - s.t0) / 420; if (p >= 1) return false;
      var e = 1 - Math.pow(1 - p, 3), d = e * 28, len = 10 * (1 - e);
      ctx.strokeStyle = s.col; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(s.x + Math.cos(s.a) * d, s.y + Math.sin(s.a) * d);
      ctx.lineTo(s.x + Math.cos(s.a) * (d + len), s.y + Math.sin(s.a) * (d + len)); ctx.stroke();
      return true;
    });
    if (sparks.length) requestAnimationFrame(drawSparks); else ctx.clearRect(0, 0, sparkCv.width, sparkCv.height);
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-spark]');
    if (el) spark(e.clientX, e.clientY, el.getAttribute('data-spark') || '#fff');
  });

  /* ScrollVelocity: rows drift sideways and speed up with scroll */
  var rows = $$('[data-velocity]');
  if (rows.length && !reduce) {
    var last = scrollY, boost = 0, xs = rows.map(function () { return 0; });
    rows.forEach(function (r) { r.innerHTML = r.innerHTML + r.innerHTML; });
    (function loop() {
      var v = scrollY - last; last = scrollY; boost = boost * 0.9 + Math.abs(v) * 0.12;
      rows.forEach(function (r, i) {
        var dir = r.getAttribute('data-velocity') === '-1' ? -1 : 1, half = r.scrollWidth / 2;
        xs[i] = (xs[i] - dir * (0.5 + boost)) % half; if (xs[i] > 0) xs[i] -= half;
        r.style.transform = 'translateX(' + xs[i] + 'px)';
      });
      requestAnimationFrame(loop);
    })();
  }

  /* RotatingText: words take turns */
  $$('[data-rotate]').forEach(function (el) {
    var words = el.getAttribute('data-rotate').split('|'), i = 0;
    if (reduce || words.length < 2) return;
    setInterval(function () {
      i = (i + 1) % words.length;
      el.classList.remove('rb-in'); void el.offsetWidth;
      el.textContent = words[i]; el.classList.add('rb-in');
    }, 2200);
  });

  /* DecryptedText: letters scramble into place when seen */
  $$('[data-decrypt]').forEach(function (el) {
    if (reduce) return;
    var final = el.textContent, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    inView(el, function () {
      var n = 0, id = setInterval(function () {
        n++;
        el.textContent = final.split('').map(function (c, i) { return c === ' ' || i < n / 2 ? c : chars[(Math.random() * chars.length) | 0]; }).join('');
        if (n / 2 >= final.length) { clearInterval(id); el.textContent = final; }
      }, 30);
    }, 0.6);
  });

  /* TiltedCard: cards tilt toward the cursor */
  if (fine && !reduce) $$('.tilt').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(800px) rotateX(' + (-y * 8) + 'deg) rotateY(' + (x * 10) + 'deg) scale(1.02)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  /* AnimatedList: rows slide in as they enter */
  $$('[data-list]').forEach(function (list) {
    if (reduce) return;
    $$(':scope > *', list).forEach(function (row, i) {
      row.classList.add('rb-pre');
      inView(row, function () { row.style.transitionDelay = (i % 6) * 60 + 'ms'; row.classList.remove('rb-pre'); }, 0.15);
    });
  });

  /* Segmented toggles: data-group buttons set data-<group> on <html> */
  $$('[data-set]').forEach(function (b) {
    b.addEventListener('click', function () {
      var kv = b.getAttribute('data-set').split('='), k = kv[0], v = kv[1];
      document.documentElement.setAttribute('data-' + k, v);
      $$('[data-set^="' + k + '="]').forEach(function (o) { o.setAttribute('aria-pressed', String(o.getAttribute('data-set') === k + '=' + v)); });
      $$('[data-' + k + '-text]').forEach(function (t) {
        var m = JSON.parse(t.getAttribute('data-' + k + '-text')); if (m[v] != null) t.textContent = m[v];
      });
      if (window.onSet) window.onSet(k, v);
    });
  });

  /* Filters: data-filter buttons show items whose data-cat matches */
  $$('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      $$('[data-filter]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      $$('[data-cat]').forEach(function (it) { it.hidden = !(f === 'all' || it.getAttribute('data-cat').split(' ').indexOf(f) > -1); });
    });
  });

  /* Pickers: one choice per group, label text follows */
  $$('[data-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      var g = b.getAttribute('data-pick');
      $$('[data-pick="' + g + '"]').forEach(function (o) { o.setAttribute('aria-checked', String(o === b)); });
      $$('[data-pick-out="' + g + '"]').forEach(function (o) { o.textContent = b.getAttribute('data-label'); });
    });
  });

  /* Open now, in Ballybofey time */
  var H = [[1, 2, 3, 4, 360, 1290, '6:00', '21:30'], [5, 360, 1200, '6:00', '20:00'], [6, 480, 1200, '8:00', '20:00'], [0, 600, 840, '10:00', '14:00']];
  function rowFor(d) { for (var i = 0; i < H.length; i++) { var r = H[i]; if (r.slice(0, r.length - 4).indexOf(d) > -1) return { i: i, o: r[r.length - 4], c: r[r.length - 3], oT: r[r.length - 2], cT: r[r.length - 1] }; } }
  function status() {
    var d, m;
    try {
      var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Dublin', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      var g = function (t) { return (p.find(function (x) { return x.type === t; }) || {}).value; };
      d = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g('weekday')]; m = (+g('hour') % 24) * 60 + +g('minute');
    } catch (e) { var n = new Date(); d = n.getDay(); m = n.getHours() * 60 + n.getMinutes(); }
    var t = rowFor(d), open = m >= t.o && m < t.c, txt;
    if (open) txt = 'Open now · closes ' + t.cT; else if (m < t.o) txt = 'Closed · opens ' + t.oT + ' today'; else txt = 'Closed · opens ' + rowFor((d + 1) % 7).oT + ' tomorrow';
    $$('[data-open]').forEach(function (el) { el.textContent = txt; });
    $$('[data-open-dot]').forEach(function (el) { el.classList.toggle('is-open', open); });
    $$('[data-hours-row]').forEach(function (el) { el.classList.toggle('today', +el.getAttribute('data-hours-row') === t.i); });
    var mins = open ? t.c - m : (m < t.o ? t.o - m : 1440 - m + rowFor((d + 1) % 7).o);
    var eta = (open ? 'Closes in ' : 'Opens in ') + (mins >= 60 ? Math.floor(mins / 60) + 'h ' : '') + (mins % 60) + 'm';
    $$('[data-eta]').forEach(function (el) { el.textContent = eta; });
    var hh = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    $$('[data-clock]').forEach(function (el) { el.textContent = hh; });
  }
  status(); setInterval(status, 30000);

  /* Countdown to the end of Black Friday */
  $$('[data-countdown]').forEach(function (el) {
    var end = Date.UTC(2026, 10, 27, 23, 59, 59), pad = function (n) { return String(n).padStart(2, '0'); };
    (function tick() {
      var s = Math.floor((end - Date.now()) / 1000);
      el.textContent = s <= 0 ? 'Offer ended' : 'Ends in ' + pad(Math.floor(s / 86400)) + 'd ' + pad(Math.floor(s % 86400 / 3600)) + 'h ' + pad(Math.floor(s % 3600 / 60)) + 'm ' + pad(s % 60) + 's';
    })();
    setInterval(function () { var s = Math.floor((end - Date.now()) / 1000); el.textContent = s <= 0 ? 'Offer ended' : 'Ends in ' + pad(Math.floor(s / 86400)) + 'd ' + pad(Math.floor(s % 86400 / 3600)) + 'h ' + pad(Math.floor(s % 3600 / 60)) + 'm ' + pad(s % 60) + 's'; }, 1000);
  });

  /* Mobile menu */
  $$('[data-menu]').forEach(function (b) {
    var nav = document.getElementById(b.getAttribute('data-menu'));
    b.addEventListener('click', function () { var o = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', String(!o)); nav.classList.toggle('open', !o); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { b.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); }); });
  });

  /* (demo toast removed for the live site) */
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href="#"]'); if (a) e.preventDefault(); });
})();

/* --- Motion layer: scroll reveals, scroll-linked word reveal, ghost-word spotlight --- */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(pointer: fine)').matches;
  var els = Array.prototype.slice.call(document.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
    setTimeout(function () { els.forEach(function (el) { el.classList.add('on'); }); }, 4000);
  } else els.forEach(function (el) { el.classList.add('on'); });

  Array.prototype.slice.call(document.querySelectorAll('[data-words]')).forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    var spans = el.querySelectorAll('.w');
    if (reduce) { el.classList.add('done'); return; }
    function upd() {
      var r = el.getBoundingClientRect(), vh = innerHeight;
      var p = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (r.height + vh * 0.45)));
      var n = Math.round(p * spans.length);
      for (var i = 0; i < spans.length; i++) spans[i].classList.toggle('lit', i < n);
    }
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  });

  Array.prototype.slice.call(document.querySelectorAll('[data-ghost]')).forEach(function (zone) {
    var g = zone.querySelector('.ghost-fill');
    if (!g) return;
    function set(x, y) { g.style.setProperty('--gx', x + 'px'); g.style.setProperty('--gy', y + 'px'); }
    var r0 = g.getBoundingClientRect(); set(r0.width * 0.5, r0.height * 0.5);
    if (reduce) return;
    var tx = null, ty = null, cx = r0.width * 0.5, cy = r0.height * 0.5, t0 = performance.now();
    if (fine) zone.addEventListener('pointermove', function (e) { var r = g.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; });
    zone.addEventListener('pointerleave', function () { tx = ty = null; });
    (function loop(t) {
      var r = g.getBoundingClientRect(), ax, ay;
      if (tx == null) { var s = (t - t0) / 1000; ax = r.width * (0.5 + 0.38 * Math.sin(s * 0.45)); ay = r.height * (0.5 + 0.3 * Math.sin(s * 0.8)); }
      else { ax = tx; ay = ty; }
      cx += (ax - cx) * 0.08; cy += (ay - cy) * 0.08; set(cx, cy);
      requestAnimationFrame(loop);
    })(t0);
  });
})();



(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer: fine)').matches,$=function(i){return document.getElementById(i);};
var pre=$('pre');
if(pre){var seen=false,H=document.documentElement;try{seen=sessionStorage.getItem('dmfIntro')==='1';sessionStorage.setItem('dmfIntro','1');}catch(e){}
 if(reduce||seen){pre.remove();}else{H.classList.add('intro');setTimeout(function(){pre.classList.add('open');},700);setTimeout(function(){pre.remove();},1900);}}
if(fine&&!reduce){var r=document.createElement('div');r.className='cring';r.setAttribute('aria-hidden','true');document.body.appendChild(r);var x=-100,y=-100,cx=x,cy=y;
 addEventListener('pointermove',function(e){x=e.clientX;y=e.clientY;r.classList.add('show');r.classList.toggle('hot',!!e.target.closest('a,button,input'));});
 document.documentElement.addEventListener('pointerleave',function(){r.classList.remove('show');});
 (function loop(){cx+=(x-cx)*.22;cy+=(y-cy)*.22;r.style.transform='translate('+cx+'px,'+cy+'px)';requestAnimationFrame(loop);})();}
var R=$('cRange');
if(R){var P={adult:[42,115,170,325],student:[33,90,130,250]},M=[1,3,6,12],Lb=['1 month','3 months','6 months','12 months'],WAS=[0,0,209,389],rate='adult',idx=3,cur=325,
 ticks=document.querySelectorAll('.ticks button'),join=$('cJoin'),rates=document.querySelectorAll('[data-r]'),CALL='Live site: calls the gym on 085 218 8339 to sign up with your student ID';
 function anim(to){var from=cur,t1=performance.now();cur=to;if(reduce){$('cPrice').textContent='€'+to;return;}(function k(t){var q=Math.min(1,(t-t1)/480),e=1-Math.pow(1-q,3);$('cPrice').textContent='€'+Math.round(from+(to-from)*e);if(q<1)requestAnimationFrame(k);})(t1);}
 function draw(){var p=P[rate][idx],m=M[idx],st=rate==='student',base=P[rate][0];
  var POS=[0,25,50,100];R.value=POS[idx];R.setAttribute('aria-valuetext',Lb[idx]);R.style.setProperty('--fill',POS[idx]+'%');
  $('cLab').textContent=Lb[idx]+(st?' · student rate':'')+(idx===3&&!st?' · best value':'');anim(p);
  var w=st?0:WAS[idx];$('cWas').textContent=w?'€'+w:'';$('cWas').hidden=!w;
  $('cPm').textContent=st?(m===1?'Student rate. Call in to the gym with your student ID to sign up.':'About €'+Math.round(p/m)+' a month. Call in with your student ID to sign up.'):(m===1?'Pay month to month. No long commitment.':'Works out at about €'+Math.round(p/m)+' a month');
  var save=base*m-p,max=base*12-P[rate][3];$('cSave').textContent=save>0?'€'+save+' less than paying month to month':'Move to a longer plan any time';
  $('cBar').style.width=[0,25,50,100][idx]+'%';
  if(st){join.textContent='Call to sign up · 085 218 8339';join.href='tel:+353852188339';join.removeAttribute('target');}
  else{join.textContent='Join · '+Lb[idx]+' · €'+p;var u=(window.DMF&&DMF.legitfit[idx])||(window.DMF&&DMF.legitfitFallback);join.href=u||'#memberships';if(u)join.setAttribute('target','_blank');else join.removeAttribute('target');}
  ticks.forEach(function(b,j){b.setAttribute('aria-pressed',String(j===idx));b.querySelector('b').textContent='€'+P[rate][j];});
  rates.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-r')===rate));});
  if($('fpLab')){$('fpLab').textContent=Lb[idx]+(st?' · student':'');$('fpPrice').textContent='€'+p;var fb=$('fpBtn');fb.textContent=st?'Call to join':'Join now';fb.removeAttribute('data-go');var fu=(window.DMF&&DMF.legitfit[idx])||(window.DMF&&DMF.legitfitFallback);if(st){fb.href='tel:+353852188339';fb.removeAttribute('target');}else if(fu){fb.href=fu;fb.target='_blank';fb.rel='noopener';}else{fb.href='#memberships';fb.removeAttribute('target');}}
 }
 R.addEventListener('input',function(){var v=+R.value,P4=[0,25,50,100],b=0;P4.forEach(function(x,j){if(Math.abs(x-v)<Math.abs(P4[b]-v))b=j;});idx=b;draw();});
 R.addEventListener('keydown',function(e){var k=e.key,n=idx;if(k==='ArrowRight'||k==='ArrowUp')n=Math.min(3,idx+1);else if(k==='ArrowLeft'||k==='ArrowDown')n=Math.max(0,idx-1);else if(k==='Home')n=0;else if(k==='End')n=3;else return;e.preventDefault();idx=n;draw();});
 ticks.forEach(function(b,j){b.addEventListener('click',function(){idx=j;draw();});});
 rates.forEach(function(b){b.addEventListener('click',function(){rate=b.getAttribute('data-r');draw();});});draw();}
var fp=$('fpill'),hero=document.querySelector('.hero2'),mem=$('memberships'),foot=document.querySelector('.foot');
if(fp&&hero&&mem){var u=function(){var hb=hero.getBoundingClientRect().bottom,mr=mem.getBoundingClientRect(),fr=foot.getBoundingClientRect();
 fp.classList.toggle('show',hb<0&&!(mr.top<innerHeight*.75&&mr.bottom>innerHeight*.25)&&fr.top>innerHeight-20);};addEventListener('scroll',u,{passive:true});u();}
})();

(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var bar=document.createElement('div');bar.className='prog';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar);
function prog(){var h=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')';}
addEventListener('scroll',prog,{passive:true});addEventListener('resize',prog);prog();
var links=[].slice.call(document.querySelectorAll('[data-spy]'));
function spy(){var cur='';links.forEach(function(a){var s=document.getElementById(a.getAttribute('data-spy'));if(s&&s.getBoundingClientRect().top<innerHeight*.45)cur=a.getAttribute('data-spy');});
 links.forEach(function(a){var on=a.getAttribute('data-spy')===cur;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
addEventListener('scroll',spy,{passive:true});spy();
document.querySelectorAll('.qa button').forEach(function(b){b.addEventListener('click',function(){var q=b.closest('.qa'),open=!q.classList.contains('open');
 q.parentNode.querySelectorAll('.qa.open').forEach(function(o){if(o!==q){o.classList.remove('open');o.querySelector('button').setAttribute('aria-expanded','false');}});
 q.classList.toggle('open',open);b.setAttribute('aria-expanded',String(open));});});
var first=document.querySelector('.qa');if(first){first.classList.add('open');first.querySelector('button').setAttribute('aria-expanded','true');}
document.querySelectorAll('.starfill').forEach(function(st){if(reduce||!('IntersectionObserver' in window)){st.classList.add('lit');return;}
 var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){st.classList.add('lit');io.disconnect();}},{threshold:.6});io.observe(st);});
var rn=document.querySelector('[data-rate]');
if(rn&&!reduce&&'IntersectionObserver' in window){rn.textContent='0.0';var io2=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;io2.disconnect();var t0=performance.now();
 (function k(t){var p=Math.min(1,(t-t0)/1200),e=1-Math.pow(1-p,4);rn.textContent=(5*e).toFixed(1);if(p<1)requestAnimationFrame(k);})(t0);},{threshold:.6});io2.observe(rn);}
var toast=null;
document.querySelectorAll('[data-copy]').forEach(function(b){b.addEventListener('click',function(){var v=b.getAttribute('data-copy'),sm=b.querySelector('small');
 function done(ok){sm.textContent=ok?'Copied':'Copy';if(ok)setTimeout(function(){sm.textContent='Copy';},1800);}
 try{navigator.clipboard.writeText(v).then(function(){done(true);},function(){done(false);});}catch(e){done(false);}});});
})();



(function(){
var b=document.createElement('button');b.type='button';b.className='totop';b.setAttribute('aria-label','Back to top');
b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
document.body.appendChild(b);
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
b.addEventListener('click',function(){scrollTo({top:0,behavior:reduce?'auto':'smooth'});});
function chk(){var near=scrollY+innerHeight>document.documentElement.scrollHeight-innerHeight*1.2;b.classList.toggle('show',near);var fp=document.getElementById('fpill');if(fp)fp.style.visibility=near?'hidden':'';}
addEventListener('scroll',chk,{passive:true});chk();
var row=document.getElementById('rqRow');
if(row)document.querySelectorAll('[data-rq]').forEach(function(x){x.addEventListener('click',function(){var c=row.querySelector('.rq');row.scrollBy({left:(+x.getAttribute('data-rq'))*(c.offsetWidth+18),behavior:reduce?'auto':'smooth'});});});
})();


(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function idleCtl(el,onTick,ms){var last=0,hover=false;function poke(){last=performance.now();}
 ['pointerdown','touchstart','wheel','keydown'].forEach(function(e){el.addEventListener(e,poke,{passive:true});});
 el.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')hover=true;});el.addEventListener('pointerleave',function(){hover=false;});
 addEventListener('scroll',function(){last=0;},{passive:true});
 return function(){return !hover&&performance.now()-last>ms;};}
var mq=document.querySelector('.rq-marquee');
if(mq&&!reduce){var tr=mq.querySelector('.rq-track'),ok=idleCtl(mq,null,3000),acc=0,prev=performance.now();
 (function loop(t){var dt=Math.min(64,t-prev);prev=t;var r=mq.getBoundingClientRect();
  if(ok()&&r.bottom>0&&r.top<innerHeight){acc+=dt*0.035;var s=Math.floor(acc);if(s){acc-=s;mq.scrollLeft+=s;}}
  var w=tr.offsetWidth+18;if(mq.scrollLeft>=w)mq.scrollLeft-=w;
  requestAnimationFrame(loop);})(prev);}
var row=document.getElementById('rqRow');
if(row&&!reduce){var ok2=idleCtl(row,null,3000);document.querySelectorAll('[data-rq]').forEach(function(b){b.addEventListener('click',function(){row.dispatchEvent(new Event('pointerdown'));});});
 setInterval(function(){var r=row.getBoundingClientRect();if(!ok2()||r.bottom<0||r.top>innerHeight)return;var c=row.querySelector('.rq'),step=c.offsetWidth+18;
  if(row.scrollLeft+row.clientWidth>=row.scrollWidth-4)row.scrollTo({left:0,behavior:'smooth'});else row.scrollBy({left:step,behavior:'smooth'});},4000);}
})();


document.querySelectorAll('.star .btn').forEach(function(b){b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.setProperty('--mx',(e.clientX-r.left)+'px');b.style.setProperty('--my',(e.clientY-r.top)+'px');});});


(function(){
var h=document.querySelector('.site-head');if(!h)return;var hi=h.querySelector('.head-in'),img=h.querySelector('.logo img'),mb=h.querySelector('.menu-btn');
var docked=false,TH=80,REL=56,lastY=scrollY,lastW=0;
function measure(){var was=docked;h.classList.remove('docked');var lw=img.getBoundingClientRect().width;h.style.setProperty('--lw',lw+'px');
 h.classList.add('fnb-measure','docked');var pw=hi.getBoundingClientRect().width;h.classList.remove('fnb-measure');if(!was)h.classList.remove('docked');
 h.style.setProperty('--pill-w',Math.ceil(pw)+'px');lastW=innerWidth;}
function menuOpen(){return mb&&mb.getAttribute('aria-expanded')==='true';}
function set(d){if(d===docked)return;docked=d;h.classList.toggle('docked',d);}
function onScroll(){var y=scrollY;if(menuOpen()){set(false);h.classList.remove('is-hidden');lastY=y;return;}
 if(!docked&&y>=TH)set(true);else if(docked&&y<REL)set(false);
 var hero=document.querySelector('.hero2'),past=hero?y>hero.offsetTop+hero.offsetHeight:y>600;
 if(past&&y>lastY+4)h.classList.add('is-hidden');else if(y<lastY-4||!past)h.classList.remove('is-hidden');
 lastY=y;}
function init(){measure();onScroll();}
if(img.complete)init();else img.addEventListener('load',init);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);
addEventListener('scroll',onScroll,{passive:true});
var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(innerWidth!==lastW)measure();},150);});
if(mb)mb.addEventListener('click',function(){setTimeout(onScroll,0);});
})();


/* Settings -> links */
(function(){
  var C = window.DMF || {};
  document.querySelectorAll('[data-cfg-href]').forEach(function(a){ var v = C[a.getAttribute('data-cfg-href')]; if (v) a.href = v; else if (a.getAttribute('href') === '#') a.style.display = 'none'; });
  document.querySelectorAll('[data-year]').forEach(function(e){ e.textContent = new Date().getFullYear(); });
  /* "Find the gym": opens maps on phones, scrolls to the map on desktop */
  var touch = matchMedia('(pointer: coarse)').matches;
  document.querySelectorAll('[data-findgym]').forEach(function(a){
    if (touch && C.directions) { a.href = C.directions; a.target = '_blank'; a.rel = 'noopener'; }
  });
})();
/* Hero photo: gentle parallax while it's on screen */
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var img = document.querySelector('.hphoto img'), hero = document.querySelector('.hero2'); if (!img || !hero) return;
  var tick = false;
  function upd(){ tick = false; var h = hero.offsetHeight, y = Math.min(scrollY, h); img.style.setProperty('--py', (y * 0.22).toFixed(1) + 'px'); hero.style.setProperty('--hp', (y / h).toFixed(3)); hero.style.setProperty('--gs', Math.min(1, (y / h) * 2.2).toFixed(3)); }
  addEventListener('scroll', function(){ if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
})();

/* Gallery carousel: drifts on its own, follows your swipe, picks up again after ~2.75s */
(function(){
  var g = document.querySelector('.gal-t1'); if (!g) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var orig = [].slice.call(g.querySelectorAll('.gph')), n = orig.length; if (!n) return;
  orig.forEach(function(f,i){ f.setAttribute('data-i', i); f.classList.remove('rv'); });
  g.classList.add('car');
  function set(){ var fr = document.createDocumentFragment(); orig.forEach(function(f){ var c = f.cloneNode(true); c.classList.add('clone'); c.setAttribute('aria-hidden','true'); c.setAttribute('tabindex','-1'); c.removeAttribute('role'); fr.appendChild(c); }); return fr; }
  for (var k = 0; k < 2; k++) { g.appendChild(set()); g.insertBefore(set(), g.firstChild); }
  var W = 0, S0 = 0, pos = 0;
  function measure(){
    var gap = parseFloat(getComputedStyle(g).columnGap) || 0;
    W = orig[n-1].offsetLeft + orig[n-1].offsetWidth + gap - orig[0].offsetLeft;
    S0 = orig[0].offsetLeft - (g.clientWidth - orig[0].offsetWidth) / 2;
  }
  measure(); g.scrollLeft = pos = S0;
  addEventListener('resize', function(){ var off = (((g.scrollLeft - S0) % W) + W) % W; measure(); g.scrollLeft = pos = S0 + off; });
  var last = -1e9, active = false, visible = true;
  function poke(){ last = performance.now(); }
  ['touchstart','pointerdown'].forEach(function(e){ g.addEventListener(e, function(){ active = true; poke(); }, { passive: true }); });
  ['touchmove','wheel'].forEach(function(e){ g.addEventListener(e, poke, { passive: true }); });
  ['touchend','touchcancel'].forEach(function(e){ g.addEventListener(e, function(){ active = false; poke(); }, { passive: true }); });
  var down = false, sx = 0, sl = 0, moved = 0;
  g.addEventListener('pointerdown', function(e){ if (e.pointerType !== 'mouse' || e.button) return; down = true; sx = e.clientX; sl = g.scrollLeft; moved = 0; g.classList.add('drag'); });
  addEventListener('pointermove', function(e){ if (!down) return; var d = e.clientX - sx; moved = Math.max(moved, Math.abs(d)); g.scrollLeft = sl - d; poke(); });
  addEventListener('pointerup', function(){ if (!down) return; down = false; active = false; g.classList.remove('drag'); window.__galDragged = moved > 6; setTimeout(function(){ window.__galDragged = false; }, 0); poke(); });
  addEventListener('pointerup', function(e){ if (e.pointerType === 'mouse') return; active = false; }, true);
  g.addEventListener('dragstart', function(e){ e.preventDefault(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(g);
  var prev = performance.now(), SPEED = 0.032;
  (function tick(t){
    var dt = Math.min(50, t - prev); prev = t;
    if (Math.abs(g.scrollLeft - pos) > 1.5) pos = g.scrollLeft;
    var idle = !active && !down && t - last > 2750;
    if (idle && visible && !reduce && !document.hidden) { pos += dt * SPEED; g.scrollLeft = pos; }
    if (!active && !down && t - last > 450) {
      if (g.scrollLeft > S0 + W/2) { g.scrollLeft -= W; pos = g.scrollLeft; }
      else if (g.scrollLeft < S0 - W/2) { g.scrollLeft += W; pos = g.scrollLeft; }
    }
    requestAnimationFrame(tick);
  })(prev);
})();
/* Gallery lightbox: tap to enlarge, swipe between photos, X / Esc / tap outside to close */
(function(){
  var figs = [].slice.call(document.querySelectorAll('.gph:not(.clone)')); if (!figs.length) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role','dialog'); lb.setAttribute('aria-modal','true'); lb.setAttribute('aria-label','Gym photos');
  var slides = figs.map(function(f){
    var p = f.querySelector('picture'), base = p.getAttribute('data-full'), cap = f.querySelector('figcaption'), alt = f.querySelector('img').alt;
    return '<div class="lb-slide"><picture><source srcset="'+base+'.webp" type="image/webp"><img src="'+base+'.jpg" alt="'+alt.replace(/"/g,'&quot;')+'" loading="lazy" decoding="async"></picture>'+
           '<div class="lb-cap">'+(cap ? '<b>'+cap.querySelector('b').textContent+'</b><span>'+cap.querySelector('span').textContent+'</span>' : '')+'</div></div>';
  }).join('');
  var dots = figs.map(function(){ return '<i></i>'; }).join('');
  var ico = function(d){ return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'; };
  lb.innerHTML = '<div class="lb-n" aria-live="polite"></div><button type="button" class="lb-x" aria-label="Close">'+ico('M6 6l12 12M18 6L6 18')+'</button>'+
    '<button type="button" class="lb-arr prev" aria-label="Previous photo">'+ico('M15 6l-6 6 6 6')+'</button><button type="button" class="lb-arr next" aria-label="Next photo">'+ico('M9 6l6 6-6 6')+'</button>'+
    '<div class="lb-track">'+slides+'</div><div class="lb-dots" aria-hidden="true">'+dots+'</div>';
  document.body.appendChild(lb);
  var track = lb.querySelector('.lb-track'), n = lb.querySelector('.lb-n'), ds = lb.querySelectorAll('.lb-dots i'), last = null, cur = 0;
  function idx(){ return Math.round(track.scrollLeft / track.clientWidth); }
  function mark(){ cur = idx(); n.textContent = (cur+1) + ' / ' + figs.length; ds.forEach(function(d,i){ d.classList.toggle('on', i===cur); }); }
  function go(i){ i = Math.max(0, Math.min(figs.length-1, i)); track.scrollTo({ left: i*track.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); }
  function open(i){
    last = document.activeElement; document.documentElement.classList.add('lb-lock');
    lb.classList.add('open'); track.style.scrollSnapType = 'none'; track.scrollLeft = i*track.clientWidth; track.style.scrollSnapType = ''; mark();
    lb.querySelector('.lb-x').focus({ preventScroll: true });
  }
  function close(){ lb.classList.remove('open'); document.documentElement.classList.remove('lb-lock'); if (last) last.focus({ preventScroll: true }); }
  [].slice.call(document.querySelectorAll('.gph')).forEach(function(f,k){
    var i = f.hasAttribute('data-i') ? +f.getAttribute('data-i') : k;
    f.addEventListener('click', function(){ if (window.__galDragged) return; open(i); });
    f.addEventListener('keydown', function(e){ if (e.key==='Enter' || e.key===' ') { e.preventDefault(); open(i); } });
  });
  var st; track.addEventListener('scroll', function(){ clearTimeout(st); st = setTimeout(mark, 60); }, { passive: true });
  lb.querySelector('.lb-x').addEventListener('click', close);
  lb.querySelector('.prev').addEventListener('click', function(){ go(cur-1); });
  lb.querySelector('.next').addEventListener('click', function(){ go(cur+1); });
  /* tap anywhere outside the photo closes it */
  track.addEventListener('click', function(e){ if (!e.target.closest('img')) close(); });
  document.addEventListener('keydown', function(e){
    if (!lb.classList.contains('open')) return;
    if (e.key==='Escape') close(); else if (e.key==='ArrowRight') go(cur+1); else if (e.key==='ArrowLeft') go(cur-1);
    else if (e.key==='Tab') { var b=[].slice.call(lb.querySelectorAll('button')).filter(function(x){return x.offsetParent;}), a=document.activeElement, k=b.indexOf(a); e.preventDefault(); b[(k+(e.shiftKey?-1:1)+b.length)%b.length].focus(); }
  });
  addEventListener('resize', function(){ if (lb.classList.contains('open')) track.scrollLeft = cur*track.clientWidth; });
})();

/* Google Analytics 4, consent first (only runs when DMF.ga4 is set) */
(function(){
  var id = window.DMF && DMF.ga4; if (!id) return;
  var K = 'dmfConsent', v = null; try { v = localStorage.getItem(K); } catch(e){}
  function load(){ var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id; document.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function(){ dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', id, { anonymize_ip: true }); }
  if (v === 'yes') { load(); return; } if (v === 'no') return;
  var b = document.createElement('div'); b.className = 'ckb'; b.setAttribute('role','region'); b.setAttribute('aria-label','Cookie choice');
  b.innerHTML = '<p>We use Google Analytics to see how people use this site. OK with that? <a href="terms.html">More info</a></p><div><button type="button" data-c="no">No thanks</button><button type="button" data-c="yes">Accept</button></div>';
  b.addEventListener('click', function(e){ var c = e.target.getAttribute && e.target.getAttribute('data-c'); if (!c) return; try { localStorage.setItem(K, c); } catch(er){} if (c === 'yes') load(); b.remove(); });
  setTimeout(function(){ document.body.appendChild(b); }, 2400);
})();
