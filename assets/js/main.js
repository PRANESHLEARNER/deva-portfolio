(function(){
  const buttons = Array.from(document.querySelectorAll('.nav__btn'));
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const year = document.getElementById('year');
  const pageTitle = document.querySelector('.page-title');
  if (year) year.textContent = new Date().getFullYear();

  function show(tabId){
    buttons.forEach(b=> b.classList.toggle('is-active', b.dataset.tab===tabId));
    tabs.forEach(t=> t.classList.toggle('is-active', t.id===tabId));
    primeReveal();
    const activeBtn = buttons.find(b=> b.dataset.tab===tabId);
    if (pageTitle && activeBtn){ pageTitle.textContent = activeBtn.textContent.trim(); }
  }

  // Lightbox for portfolio (with galleries + animated meta)
  (function(){
    const lb = document.getElementById('lightbox');
    if(!lb) return;
    const lbImg = document.getElementById('lbImg');
    const lbTitle = document.getElementById('lbTitle');
    const lbDesc = document.getElementById('lbDesc');
    const lbChips = document.getElementById('lbChips');
    const lbFeatures = document.getElementById('lbFeatures');
    const closeEls = lb.querySelectorAll('[data-close]');
    const prevBtn = lb.querySelector('[data-prev]');
    const nextBtn = lb.querySelector('[data-next]');
    const items = Array.from(document.querySelectorAll('.portfolio .p-card'));

    // Prepare data
    const data = items.map(el=>{
      const baseImg = el.querySelector('.p-thumb img')?.src || '';
      const gallery = (el.getAttribute('data-gallery')||'')
        .split('|').map(s=> s.trim()).filter(Boolean);
      const images = gallery.length ? gallery : [baseImg];
      const title = el.querySelector('.p-meta h3')?.textContent?.trim() || '';
      const desc = el.getAttribute('data-desc') || el.querySelector('.p-meta p')?.textContent?.trim() || '';
      const chips = Array.from(el.querySelectorAll('.chips .chip')).map(c=> c.cloneNode(true));
      const featAttr = el.getAttribute('data-features') || '';
      let features = featAttr
        .split(/\||\n|;/).map(s=> s.trim()).filter(Boolean);
      if(!features.length){
        // fallback: use chip labels as bullets
        features = Array.from(el.querySelectorAll('.chips .chip'))
          .map(c=> c.textContent.trim())
          .filter(Boolean);
      }
      return { images, title, desc, chips, features };
    });

    let itemIndex = -1;
    let imageIndex = 0;

    function animateMeta(){
      const meta = lb.querySelector('.lightbox__meta');
      if(!meta) return;
      meta.classList.remove('lb-animate');
      // trigger reflow
      void meta.offsetWidth;
      meta.classList.add('lb-animate');
    }

    function showCurrent(){
      const cur = data[itemIndex];
      if(!cur) return;
      const src = cur.images[imageIndex] || cur.images[0];
      if (lbImg && src) lbImg.src = src;
      if (lbTitle) lbTitle.textContent = cur.title;
      if (lbDesc) lbDesc.textContent = cur.desc;
      if (lbChips){
        lbChips.innerHTML = '';
        cur.chips.forEach(c=> lbChips.appendChild(c.cloneNode(true)));
      }
      if (lbFeatures){
        lbFeatures.innerHTML = '';
        if (cur.features && cur.features.length){
          cur.features.forEach(t=>{
            const li = document.createElement('li');
            li.textContent = t;
            lbFeatures.appendChild(li);
          });
          lbFeatures.style.display = '';
        } else {
          lbFeatures.style.display = 'none';
        }
      }
      animateMeta();
    }

    function open(i){ itemIndex = i; imageIndex = 0; lb.classList.remove('profile-view'); lb.classList.add('is-open'); lb.setAttribute('aria-hidden','false'); showCurrent(); }
    function close(){ lb.classList.remove('is-open'); lb.setAttribute('aria-hidden','true'); }
    function next(){
      const cur = data[itemIndex];
      if (!cur) return;
      imageIndex++;
      if (imageIndex >= cur.images.length){ imageIndex = 0; itemIndex = (itemIndex+1) % data.length; }
      showCurrent();
    }
    function prev(){
      const cur = data[itemIndex];
      if (!cur) return;
      imageIndex--;
      if (imageIndex < 0){ itemIndex = (itemIndex-1+data.length) % data.length; imageIndex = (data[itemIndex].images.length-1); }
      showCurrent();
    }

    items.forEach((el,i)=> el.addEventListener('click', (e)=>{ if(!e.target.closest('a,button')) open(i); }));
    closeEls.forEach(el=> el.addEventListener('click', close));
    prevBtn?.addEventListener('click', prev);
    nextBtn?.addEventListener('click', next);
    window.addEventListener('keydown', (e)=>{
      if(lb.classList.contains('is-open')){
        if(e.key==='Escape') close();
        if(e.key==='ArrowRight') next();
        if(e.key==='ArrowLeft') prev();
      }
    });

    // Fallback for lightbox image
    if(lbImg){
      const ph = './assets/img/placeholder.svg';
      lbImg.addEventListener('error', ()=>{ if(!lbImg.dataset.fallback){ lbImg.dataset.fallback='1'; lbImg.src = ph; } });
      lbImg.loading = 'lazy';
      lbImg.decoding = 'async';
    }
  })();

// Custom animated cursor
(function(){
  const el = document.getElementById('cursor');
  if(!el) return;
  let x = 0, y = 0; // target
  let dx = 0, dy = 0; // displayed
  let raf = null;

  function loop(){
    dx += (x - dx) * 0.18;
    dy += (y - dy) * 0.18;
    el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    raf = requestAnimationFrame(loop);
  }

  function onMove(e){
    x = e.clientX; y = e.clientY;
    el.classList.add('show');
    // provide CSS vars for scale variants
    el.style.setProperty('--cx', x + 'px');
    el.style.setProperty('--cy', y + 'px');
    if(!raf) raf = requestAnimationFrame(loop);
  }
  function onLeave(){ el.classList.remove('show'); cancelAnimationFrame(raf); raf = null; }
  function onDown(){ el.classList.add('cursor--down'); }
  function onUp(){ el.classList.remove('cursor--down'); }

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerleave', onLeave);
  window.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);

  // Link/btn hover highlight
  const hoverables = () => Array.from(document.querySelectorAll('a, button, .nav__btn, .filter, .c-btn, .preset-btn'));
  function bindHover(){
    hoverables().forEach(elm=>{
      elm.addEventListener('mouseenter', ()=> el.classList.add('cursor--link'));
      elm.addEventListener('mouseleave', ()=> el.classList.remove('cursor--link'));
    });
  }
  bindHover();
})();

  buttons.forEach(btn=> btn.addEventListener('click', ()=> show(btn.dataset.tab)));

  const btn = document.getElementById('mobileMenuBtn');
  const sidebar = document.querySelector('.sidebar');
  if (btn && sidebar){
    btn.addEventListener('click', ()=> sidebar.classList.toggle('open'));
  }

  // Theme toggle with persistence
  (function(){
    const root = document.documentElement;
    const key = 'pref-theme';
    const toggle = document.getElementById('themeToggle');
    function apply(theme){ root.setAttribute('data-theme', theme); if(toggle) toggle.textContent = theme==='light'?'☀️':'🌙'; }
    const saved = localStorage.getItem(key);
    if(saved){ apply(saved); } else {
      const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
      apply(prefersLight?'light':'dark');
    }
    toggle && toggle.addEventListener('click', ()=>{
      const next = (root.getAttribute('data-theme')==='light')?'dark':'light';
      apply(next); localStorage.setItem(key, next);
    });
  })();

  // Avatar opens lightbox with profile image
  (function(){
    const avatar = document.getElementById('avatarImg');
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lbImg');
    const lbTitle = document.getElementById('lbTitle');
    const lbDesc = document.getElementById('lbDesc');
    const lbChips = document.getElementById('lbChips');
    const lbFeatures = document.getElementById('lbFeatures');
    if(!avatar || !lb) return;
    avatar.style.cursor = 'zoom-in';
    avatar.addEventListener('click', ()=>{
      if(lbImg) lbImg.src = avatar.currentSrc || avatar.src;
      if(lbTitle) lbTitle.textContent = 'Devadharshini — About Me';
      if(lbDesc) lbDesc.textContent = 'Frontend‑leaning engineer with a design‑system mindset. I craft accessible, performant UIs with tiny interactions that feel premium.';
      if(lbFeatures){
        lbFeatures.innerHTML = '';
        const lines = [
          'Focus: design systems, dashboards, onboarding UX',
          'Approach: tokens → components → integrations',
          'Quality: performance budgets and a11y checks',
          'Vibe: calm UI, crisp micro‑interactions'
        ];
        lines.forEach(t=>{ const li=document.createElement('li'); li.textContent=t; lbFeatures.appendChild(li); });
      }
      if(lbChips){
        lbChips.innerHTML = '';
        // Chips with mock images embedded for location and internship
        const chips = [
          { icon:'./assets/img/hometown.jpg', fallback:'https://img.shields.io/badge/Tamil%20Nadu-%23f5c453?style=flat-square', label:'Tamil Nadu, IN', local:true },
          { icon:'https://cdn.simpleicons.org/figma/F24E1E', label:'Figma → Code' },
          { icon:'https://cdn.simpleicons.org/react/61DAFB', label:'React/Next.js' },
          { icon:'./assets/img/internship.jpg', fallback:'https://img.shields.io/badge/Internship-%23f5c453?style=flat-square', label:'Open to internships', local:true }
        ];
        chips.forEach(c=>{
          const span = document.createElement('span');
          span.className = 'chip';
          const img = document.createElement('img'); img.src = c.icon; img.alt = c.label;
          if(c.local && c.fallback){ img.addEventListener('error', ()=>{ if(img.src!==c.fallback) img.src=c.fallback; }); }
          span.appendChild(img); span.appendChild(document.createTextNode(c.label));
          lbChips.appendChild(span);
        });
      }
      lb.classList.add('profile-view');
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden','false');
    });
  })();

  // Subtle parallax for content on mouse move
  (function(){
    const content = document.querySelector('.content');
    if(!content) return;
    content.addEventListener('mousemove', (e)=>{
      const rect = content.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width * 100;
      const y = (e.clientY - rect.top) / rect.height * 100;
      content.style.setProperty('--mx', x + '%');
      content.style.setProperty('--my', y + '%');
    });
  })();

  // Tech Stack: build seamless marquee by duplicating items
  (function(){
    const viewport = document.querySelector('.stack-viewport');
    const track = document.querySelector('.stack-track');
    if(!viewport || !track) return;
    const items = Array.from(track.children);
    if(items.length === 0) return;
    // Duplicate until track width >= 2x viewport width
    const ensureWidth = ()=>{
      let guard = 0;
      while(track.scrollWidth < viewport.clientWidth * 2 && guard < 20){
        items.forEach(node=> track.appendChild(node.cloneNode(true)));
        guard++;
      }
    };
    // Run after layout
    requestAnimationFrame(()=>{
      ensureWidth();
      track.classList.add('marquee');
    });
  })();

  function primeReveal(){
    const els = Array.from(document.querySelectorAll('.tab.is-active .card, .tab.is-active .contact-card, .tab.is-active h2, .tab.is-active .grid > div, .tab.is-active .portfolio .p-card'));
    els.forEach((el,i)=>{
      el.classList.add('reveal');
      el.style.transitionDelay = (i*60)+'ms';
      observer.observe(el);
      el.classList.add('tilt');
    });
  }

  const observer = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add('in');
        observer.unobserve(e.target);
      }
    });
  },{ threshold: .12 });

  primeReveal();

  const tiltTargets = () => Array.from(document.querySelectorAll('.card, .contact-card, .p-card'));
  function addTilt(el){
    let rAF = null;
    function onMove(ev){
      const rect = el.getBoundingClientRect();
      const x = (ev.clientX - rect.left) / rect.width;
      const y = (ev.clientY - rect.top) / rect.height;
      const rx = (0.5 - y) * 10;
      const ry = (x - 0.5) * 12;
      if(rAF) cancelAnimationFrame(rAF);
      rAF = requestAnimationFrame(()=>{
        el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
    }
    function onLeave(){
      if(rAF) cancelAnimationFrame(rAF);
      el.style.transform = '';
    }
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
  }
  tiltTargets().forEach(addTilt);

  buttons.forEach(b=>{
    let raf = null;
    b.addEventListener('mousemove', e=>{
      const r = b.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width/2);
      const dy = e.clientY - (r.top + r.height/2);
      if(raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(()=>{
        b.style.transform = `translate(${dx*0.05}px, ${dy*0.05}px)`;
      });
    });
    b.addEventListener('mouseleave', ()=>{ if(raf) cancelAnimationFrame(raf); b.style.transform = ''; });
  });

  const content = document.querySelector('.content');
  if (content){
    content.addEventListener('pointermove', e=>{
      const r = content.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      content.style.setProperty('--mx', x+'px');
      content.style.setProperty('--my', y+'px');
    });
  }

  // Hash-based routing for tabs
  function applyHash(){
    const h = location.hash.replace('#','');
    if (!h) return;
    if (tabs.some(t=> t.id === h)) show(h);
  }
  window.addEventListener('hashchange', applyHash);
  applyHash();

  // Keyboard navigation for tabs (Left/Right arrows)
  window.addEventListener('keydown', (e)=>{
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const idx = buttons.findIndex(b=> b.classList.contains('is-active'));
    if (idx === -1) return;
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    const next = (idx + dir + buttons.length) % buttons.length;
    const tabId = buttons[next].dataset.tab;
    show(tabId);
    buttons[next].focus({preventScroll:true});
    location.hash = tabId;
  });

  // Resume sub-navigation: smooth scroll and active link highlight
  const subnav = document.querySelector('#resume .subnav');
  if (subnav){
    const links = Array.from(subnav.querySelectorAll('.subnav__link'));
    links.forEach(a=>{
      a.addEventListener('click', (ev)=>{
        const href = a.getAttribute('href');
        if (!href?.startsWith('#')) return;
        ev.preventDefault();
        const target = document.querySelector(href);
        if (target){ target.scrollIntoView({behavior:'smooth', block:'start'}); }
      });
    });

    const sections = links
      .map(a=> document.querySelector(a.getAttribute('href')))
      .filter(Boolean);

    const subObs = new IntersectionObserver((entries)=>{
      entries.forEach(en=>{
        if (en.isIntersecting){
          const id = '#'+en.target.id;
          links.forEach(l=> l.classList.toggle('is-active', l.getAttribute('href')===id));
        }
      });
    },{ root: document.querySelector('.content'), threshold: 0.4 });

    sections.forEach(s=> subObs.observe(s));
  }

  // Animate skill bars when visible
  const bars = Array.from(document.querySelectorAll('.progress'));
  if (bars.length){
    const pbObs = new IntersectionObserver((entries)=>{
      entries.forEach(en=>{
        if (en.isIntersecting){
          const el = en.target;
          const val = Math.max(0, Math.min(100, Number(el.dataset.value||0)));
          const bar = el.querySelector('.progress__bar');
          if (bar){ bar.style.width = val + '%'; }
          pbObs.unobserve(el);
        }
      });
    },{ threshold: 0.6 });
    bars.forEach(b=> pbObs.observe(b));
  }

  // Portfolio filters
  const filterBtns = Array.from(document.querySelectorAll('.filters .filter'));
  const cards = Array.from(document.querySelectorAll('.portfolio .p-card'));
  if (filterBtns.length){
    function restaggerVisible(){
      const visible = cards.filter(c=> !c.classList.contains('is-hidden'));
      visible.forEach((el,i)=>{
        el.classList.remove('reveal','in');
        void el.offsetWidth; // reflow
        el.classList.add('reveal');
        el.style.transitionDelay = (i*60)+'ms';
        observer.observe(el);
      });
    }
    filterBtns.forEach(btn=> btn.addEventListener('click', ()=>{
      const key = btn.dataset.filter;
      filterBtns.forEach(b=> b.classList.toggle('is-active', b===btn));
      cards.forEach(c=>{
        const show = key==='all' || c.dataset.category===key;
        c.classList.toggle('is-hidden', !show);
      });
      restaggerVisible();
    }));
  }

  // Contact form mock submit
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (form){
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name')||'').toString().trim();
      const email = (data.get('email')||'').toString().trim();
      const message = (data.get('message')||'').toString().trim();
      if(!name || !email || !message){
        status.textContent = 'Please fill all fields.';
        status.style.color = '#f59e0b';
        return;
      }
      status.textContent = 'Sending...';
      status.style.color = '#9aa4b2';
      setTimeout(()=>{
        status.textContent = 'Thanks! Your message has been sent.';
        status.style.color = '#22c55e';
        form.reset();
      }, 800);
    });
  }

  // Stack carousel (slideshow)
  (function(){
  const viewport = document.querySelector('.stack-viewport');
  const track = document.querySelector('.stack-track');
  const prevBtn = document.querySelector('.stack-prev');
  const nextBtn = document.querySelector('.stack-next');
  if (viewport && track){
    const itemWidth = () => (track.querySelector('.stack__item')?.getBoundingClientRect().width || 120) + 12; // include gap
    function scrollByItems(count){ viewport.scrollBy({ left: itemWidth()*count, behavior: 'smooth' }); }
    prevBtn && prevBtn.addEventListener('click', ()=> scrollByItems(-2));
    nextBtn && nextBtn.addEventListener('click', ()=> scrollByItems(2));

    let timer = setInterval(()=> scrollByItems(1), 2500);
    function pause(){ clearInterval(timer); timer = null; }
    function resume(){ if(!timer) timer = setInterval(()=> scrollByItems(1), 2500); }
    viewport.addEventListener('mouseenter', pause);
    viewport.addEventListener('mouseleave', resume);
    prevBtn && prevBtn.addEventListener('mouseenter', pause);
    nextBtn && nextBtn.addEventListener('mouseenter', pause);
    prevBtn && prevBtn.addEventListener('mouseleave', resume);
    nextBtn && nextBtn.addEventListener('mouseleave', resume);

    viewport.setAttribute('tabindex','0');
    viewport.addEventListener('keydown', (e)=>{
      if(e.key==='ArrowLeft') scrollByItems(-1);
      if(e.key==='ArrowRight') scrollByItems(1);
    });
  }
  })();

  // Image fallbacks and lazy for portfolio thumbs and stack icons
  const placeholder = './assets/img/placeholder.svg';
  document.querySelectorAll('.p-thumb img, .stack__item img').forEach(img=>{
    img.addEventListener('error', ()=>{
      if (!img.dataset.fallback){ img.dataset.fallback = '1'; img.src = placeholder; }
    });
    img.loading = 'lazy';
    img.decoding = 'async';
  });
})();

// Contact quick actions + presets (non-intrusive)
(function(){
  const t = document.getElementById('toast');
  function toast(msg){
    if(!t){ alert(msg); return; }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._to);
    t._to = setTimeout(()=> t.classList.remove('show'), 1400);
  }

  const emailEl = document.querySelector('.contact-grid a[href^="mailto:"]') || document.querySelector('.contact a[href^="mailto:"]');
  const phoneEl = document.querySelector('.contact-grid a[href^="tel:"]') || document.querySelector('.contact a[href^="tel:"]');
  const liEl = document.querySelector('.contact-grid a[href*="linkedin.com/"]') || document.querySelector('.contact a[href*="linkedin.com/"]');
  const ghEl = document.querySelector('.contact-grid a[href*="github.com/"]') || document.querySelector('.contact a[href*="github.com/"]');
  const email = emailEl ? (emailEl.getAttribute('href')||'').replace('mailto:','') : '';
  const phone = phoneEl ? (phoneEl.getAttribute('href')||'').replace('tel:','') : '';
  const li = liEl ? liEl.href : '';
  const gh = ghEl ? ghEl.href : '';

  const byId = id => document.getElementById(id);
  const btnEmail = byId('qaCopyEmail');
  const btnPhone = byId('qaCopyPhone');
  const btnWa = byId('qaWhatsapp');
  const btnVcf = byId('qaVcard');
  const btnLi = byId('qaCopyLinkedIn');
  const btnGh = byId('qaCopyGitHub');

  btnEmail && btnEmail.addEventListener('click', async ()=>{
    try{ await navigator.clipboard.writeText(email); toast('Email copied'); } catch{ toast('Copy failed'); }
  });
  btnPhone && btnPhone.addEventListener('click', async ()=>{
    try{ await navigator.clipboard.writeText(phone); toast('Phone copied'); } catch{ toast('Copy failed'); }
  });
  btnWa && btnWa.addEventListener('click', ()=>{
    if(!phone) return toast('Phone not found');
    const digits = phone.replace(/[^\d]/g,'');
    const url = `https://wa.me/${digits}?text=${encodeURIComponent('Hi! I saw your portfolio and would like to connect.')}`;
    window.open(url, '_blank', 'noopener');
  });
  btnVcf && btnVcf.addEventListener('click', ()=>{
    const vcf = `BEGIN:VCARD\nVERSION:3.0\nFN:Devadharshini M\nEMAIL:${email}\nTEL:${phone}\nTITLE:Electrical & Electronics Engineering\nURL:${gh || 'https://github.com/MDevadharshini06'}\nEND:VCARD`;
    const a = document.createElement('a');
    a.href = 'data:text/vcard;charset=utf-8,' + encodeURIComponent(vcf);
    a.download = 'Devadharshini.vcf';
    document.body.appendChild(a); a.click(); a.remove();
    toast('vCard saved');
  });
  btnLi && btnLi.addEventListener('click', async ()=>{
    try{ await navigator.clipboard.writeText(li); toast('LinkedIn URL copied'); } catch{ toast('Copy failed'); }
  });
  btnGh && btnGh.addEventListener('click', async ()=>{
    try{ await navigator.clipboard.writeText(gh); toast('GitHub URL copied'); } catch{ toast('Copy failed'); }
  });

  // Message presets
  const presetBtns = Array.from(document.querySelectorAll('.preset-btn'));
  const msg = document.querySelector('#contactForm textarea[name="message"]');
  presetBtns.forEach(b=> b.addEventListener('click', ()=>{ if(msg){ msg.value = b.dataset.preset||''; msg.focus(); } }));
})();
