(() => {
  document.documentElement.classList.add('js');
  window.__drasJsReady = true;
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');

  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Abrir menu');
    }));
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Progressive reveal: all content remains visible if IntersectionObserver is unavailable.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(element => revealObserver.observe(element));
  } else {
    revealItems.forEach(element => element.classList.add('visible'));
  }

  // Statement typewriter. The complete sentence remains in the screen-reader-only text.
  const typeNode = document.querySelector('.typewriter');
  if (typeNode) {
    const sentence = typeNode.dataset.text || typeNode.textContent.trim();
    if (reducedMotion || !('IntersectionObserver' in window)) {
      typeNode.textContent = sentence;
    } else {
      let started = false;
      const startTyping = () => {
        if (started) return;
        started = true;
        typeNode.textContent = '';
        let index = 0;
        const typeNext = () => {
          if (document.hidden) {
            window.setTimeout(typeNext, 300);
            return;
          }
          typeNode.textContent = sentence.slice(0, index + 1);
          index += 1;
          if (index < sentence.length) window.setTimeout(typeNext, 32);
        };
        typeNext();
      };
      const typeObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          startTyping();
          typeObserver.disconnect();
        }
      }, { threshold: 0.45 });
      typeObserver.observe(typeNode.closest('.statement-type') || typeNode);
    }
  }

  // Journey timeline: native scroll-driven progression, independent of GSAP/CDN.
  const timeline = document.querySelector('.timeline');
  if (timeline) {
    const steps = [...timeline.querySelectorAll('.passo')];
    const progress = timeline.querySelector('.progresso');
    if (reducedMotion) {
      steps.forEach(step => step.classList.add('ativo'));
      if (progress) progress.style.transform = 'scaleY(1)';
    } else {
      let timelineRaf = 0;
      const updateTimeline = () => {
        timelineRaf = 0;
        const rect = timeline.getBoundingClientRect();
        const activationLine = window.innerHeight * 0.58;
        const total = Math.max(1, rect.height);
        const travelled = Math.max(0, Math.min(total, activationLine - rect.top));
        if (progress) progress.style.transform = `scaleY(${Math.max(0.02, travelled / total)})`;
        steps.forEach(step => {
          const stepRect = step.getBoundingClientRect();
          const marker = stepRect.top + Math.min(stepRect.height * 0.42, 48);
          step.classList.toggle('ativo', marker <= activationLine);
        });
      };
      const scheduleTimeline = () => {
        if (!timelineRaf) timelineRaf = requestAnimationFrame(updateTimeline);
      };
      window.addEventListener('scroll', scheduleTimeline, { passive: true });
      window.addEventListener('resize', scheduleTimeline, { passive: true });
      updateTimeline();
    }
  }

  // Count-up metrics when the professional section enters the viewport.
  const counters = document.querySelectorAll('[data-count]');
  const runCounter = element => {
    if (element.dataset.counted) return;
    element.dataset.counted = 'true';
    const target = Number(element.dataset.count || 0);
    const duration = 850;
    const start = performance.now();
    const prefixZero = element.dataset.prefixZero === 'true';
    const suffix = element.dataset.suffix || '';
    const step = now => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      element.textContent = (prefixZero ? String(value).padStart(2, '0') : String(value)) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const about = document.querySelector('.about');
  if (counters.length && about) {
    if (reducedMotion || !('IntersectionObserver' in window)) counters.forEach(el => {
      const target = Number(el.dataset.count || 0);
      el.textContent = (el.dataset.prefixZero === 'true' ? String(target).padStart(2, '0') : target) + (el.dataset.suffix || '');
    });
    else {
      const countObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          counters.forEach(runCounter);
          countObserver.disconnect();
        }
      }, { threshold: 0.35 });
      countObserver.observe(about);
    }
  }

  // WhatsApp invitation: delayed once per tab session, dismissible and safe-area aware.
  const bubble = document.querySelector('.whatsapp-bubble');
  const closeBubble = document.querySelector('.bubble-close');
  if (bubble && closeBubble) {
    let dismissed = false;
    try { dismissed = sessionStorage.getItem('dras-wa-bubble-dismissed') === '1'; } catch (error) {}
    if (!dismissed) {
      window.setTimeout(() => {
        if (!document.hidden) bubble.classList.add('show');
      }, 2200);
    }
    const dismiss = () => {
      bubble.classList.remove('show');
      try { sessionStorage.setItem('dras-wa-bubble-dismissed', '1'); } catch (error) {}
    };
    closeBubble.addEventListener('click', dismiss);
  }


  // Shared liquid-glass surface for every content card; 3D pointer tilt only on fine-pointer devices.
  const cardSelector = '.pillar,.about-photo-wrap,.service-card,.youtube-card,.product-visual,.google-review-card,.footer-location,.footer-map,.footer-google,.footer-links > a,.process-feature,.proof-placeholder';
  const visualCards = [...document.querySelectorAll(cardSelector)].filter(card => !card.closest('.timeline') && !card.matches('.product-features > div'));
  visualCards.forEach(card => {
    card.classList.add('dras-card-surface');
    if (!card.querySelector(':scope > .liquid-gloss')) {
      const gloss = document.createElement('span');
      gloss.className = 'liquid-gloss';
      gloss.setAttribute('aria-hidden', 'true');
      card.prepend(gloss);
    }
  });
  const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fineHover && !reducedMotion) {
    visualCards.forEach(card => {
      card.classList.add('dras-tilt-card');
      const wrap = card.parentElement;
      if (wrap) wrap.classList.add('dras-tilt-wrap');
      card.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        const rx = Math.max(-6, Math.min(6, (0.5 - y) * 12));
        const ry = Math.max(-6, Math.min(6, (x - 0.5) * 12));
        card.style.transitionDuration = '0.12s';
        card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
        card.style.setProperty('--x', `${x * 100}%`);
        card.style.setProperty('--y', `${y * 100}%`);
        card.classList.add('is-tilting');
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
        card.style.transitionDuration = '';
        card.classList.remove('is-tilting');
      });
    });
  }

  // Native Google reviews carousel: scroll-snap on touch, pointer drag on mouse.
  document.querySelectorAll('[data-reviews-carousel]').forEach(carousel => {
    const track = carousel.querySelector('.reviews-track');
    const cards = [...track.querySelectorAll('.google-review-card')];
    const dots = carousel.querySelector('.reviews-dots');
    const prev = carousel.querySelector('.reviews-prev');
    const next = carousel.querySelector('.reviews-next');
    if (!track || !cards.length || !dots) return;
    const dotButtons = cards.map((card, i) => {
      const dot = document.createElement('button'); dot.type = 'button'; dot.className = 'reviews-dot';
      dot.setAttribute('aria-label', `Ir para avaliação ${i + 1}`); dot.addEventListener('click', () => cards[i].scrollIntoView({behavior:reducedMotion?'auto':'smooth',block:'nearest',inline:'start'}));
      dots.append(dot); return dot;
    });
    let active = 0, raf = 0, drag = null, dragged = false, suppressClick = false;
    const stepSize = () => cards[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(track).gap) || 16);
    const update = () => {
      raf = 0; const index = Math.max(0, Math.min(cards.length - 1, Math.round(track.scrollLeft / Math.max(1, stepSize()))));
      active = index; dotButtons.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===active)));
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    track.addEventListener('scroll', schedule, {passive:true});
    prev?.addEventListener('click',()=>track.scrollBy({left:-stepSize(),behavior:reducedMotion?'auto':'smooth'}));
    next?.addEventListener('click',()=>track.scrollBy({left:stepSize(),behavior:reducedMotion?'auto':'smooth'}));
    track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();track.scrollBy({left:(e.key==='ArrowRight'?1:-1)*stepSize(),behavior:reducedMotion?'auto':'smooth'});}});
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion) {
      track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;drag={x:e.clientX,left:track.scrollLeft,id:e.pointerId};dragged=false;track.classList.add('arrastando');track.setPointerCapture(e.pointerId);});
      track.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>3)dragged=true;track.scrollLeft=drag.left-dx;});
      const endDrag=e=>{if(!drag||e.pointerId!==drag.id)return;const wasDragged=dragged;drag=null;track.classList.remove('arrastando');const target=Math.round(track.scrollLeft/Math.max(1,stepSize()))*stepSize();track.scrollTo({left:target,behavior:'smooth'});if(wasDragged)suppressClick=true;};
      track.addEventListener('pointerup',endDrag);track.addEventListener('pointercancel',endDrag);
      track.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopPropagation();suppressClick=false;}},true);
    }
    update();
  });

  // Progressive appointment form: the CTA remains a WhatsApp link if JS is unavailable.
  const appointmentDialog = document.getElementById('appointment-dialog');
  const appointmentForm = document.getElementById('appointment-form');
  const appointmentName = document.getElementById('appointment-name');
  const serviceSelect = document.getElementById('appointment-service');
  const dayInput = document.getElementById('appointment-day');
  const periodSelect = document.getElementById('appointment-period');
  const closeAppointment = document.querySelector('.appointment-close');
  if (appointmentDialog && appointmentForm) {
    const today = new Date(); today.setMinutes(today.getMinutes()-today.getTimezoneOffset()); if (dayInput) dayInput.min = today.toISOString().slice(0,10);
    document.querySelectorAll('.js-appointment-trigger').forEach(link => link.addEventListener('click', event => {
      if (typeof appointmentDialog.showModal !== 'function') return; // Keep the original wa.me link as fallback.
      event.preventDefault();
      appointmentForm.reset();
      serviceSelect.value = link.dataset.service || '';
      appointmentForm.querySelectorAll('[aria-invalid="true"]').forEach(el => el.removeAttribute('aria-invalid'));
      appointmentForm.querySelectorAll('.field-error').forEach(el => el.textContent = '');
      const success = document.getElementById('appointment-success');
      if (success) success.hidden = true;
      try {
        appointmentDialog.showModal();
        window.setTimeout(() => appointmentName?.focus(), 60);
      } catch (error) {
        window.location.assign(link.href);
      }
    }));
    const close = ()=>appointmentDialog.close(); closeAppointment?.addEventListener('click',close);
    appointmentDialog.addEventListener('click',e=>{if(e.target===appointmentDialog)close();});
    const errors = {nome:document.getElementById('error-name'),servico:document.getElementById('error-service'),dia:document.getElementById('error-day'),periodo:document.getElementById('error-period')};
    const fieldMap = [{el:appointmentName,key:'nome'},{el:serviceSelect,key:'servico'},{el:dayInput,key:'dia'},{el:periodSelect,key:'periodo'}];
    fieldMap.forEach(({el,key})=>el.addEventListener('input',()=>{if(el.value.trim()){el.removeAttribute('aria-invalid');errors[key].textContent='';}}));
    fieldMap.slice(1).forEach(({el,key})=>el.addEventListener('change',()=>{if(el.value.trim()){el.removeAttribute('aria-invalid');errors[key].textContent='';}}));
    appointmentForm.addEventListener('submit',e=>{
      e.preventDefault(); const fields=[{el:appointmentName,key:'nome',msg:'Informe seu nome.'},{el:serviceSelect,key:'servico',msg:'Selecione o serviço desejado.'},{el:dayInput,key:'dia',msg:'Escolha o melhor dia.'},{el:periodSelect,key:'periodo',msg:'Selecione o melhor período.'}];
      let firstError=null; fields.forEach(({el,key,msg})=>{const invalid=!el.value.trim();el.setAttribute('aria-invalid',String(invalid));errors[key].textContent=invalid?msg:'';if(invalid&&!firstError)firstError=el;});
      if(firstError){firstError.focus();return;}
      const dateParts=dayInput.value.split('-');const formattedDay=dateParts.length===3?`${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`:dayInput.value;
      const optional=document.getElementById('appointment-message').value.trim();
      const message=['Olá! Vim pelo site.','Nome: '+appointmentName.value.trim(),'Serviço: '+serviceSelect.value,'Melhor dia: '+formattedDay,'Melhor horário: '+periodSelect.value,'Mensagem: '+(optional||'Não informada.')].join('\n');
      if(typeof window.gtag==='function')window.gtag('event','whatsapp_form',{servico:serviceSelect.value});
      const url='https://wa.me/5561999041929?text='+encodeURIComponent(message);
      const opened=window.open(url,'_blank');
      if(opened) opened.opener = null;
      document.getElementById('appointment-success').hidden=false;
      if(!opened) window.location.assign(url);
    });
    document.querySelector('.privacy-open')?.addEventListener('click',()=>appointmentDialog.close());
  }

  // WhatsApp CTAs carry the subject of the section where they were clicked.
  const waBase = 'https://wa.me/5561999041929?text=';
  const encodeMessage = message => waBase + encodeURIComponent(message);
  const sectionTopics = {
    top: 'Quero conhecer o Método DRAS e entender como posso começar.',
    metodo: 'Quero saber mais sobre os pilares e a metodologia DRAS.',
    sobre: 'Gostaria de conhecer a formação e a atuação do Dr. Alexandre.',
    especialidades: 'Quero conversar sobre as especialidades e estratégias do Método DRAS.',
    servicos: 'Gostaria de informações sobre as possibilidades de atendimento.',
    conteudos: 'Quero conversar sobre os conteúdos e a metodologia do Dr. Alexandre.',
    faq: 'Tenho uma dúvida sobre o Método DRAS e gostaria de conversar.'
  };
  document.querySelectorAll('.button[href="#contato"], .nav-cta[href="#contato"]').forEach(link => {
    const card = link.closest('.service-card');
    const section = link.closest('section');
    let message = sectionTopics[section?.id] || (section?.classList.contains('hero') ? 'Quero agendar uma avaliação e conhecer o Método DRAS.' : 'Quero conversar sobre o Método DRAS.');
    if (card) {
      const title = card.querySelector('h3')?.innerText.replace(/\s+/g, ' ').trim();
      message = title ? `Gostaria de informações sobre ${title}.` : sectionTopics.servicos;
    }
    link.href = encodeMessage(message);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });
  const finalContact = document.querySelector('.final-cta .button[href*="wa.me"]');
  if (finalContact) finalContact.href = encodeMessage('Quero dar o primeiro passo e agendar uma avaliação com o Dr. Alexandre pelo Método DRAS.');

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
