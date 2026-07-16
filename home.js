/* ============================================================
   COB RUN — HOME
   O hack de canvas que apagava o fundo do logo a cada load saiu:
   img/logo.png agora tem transparencia de verdade.
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- NAV: fundo solido apos sair do topo ---- */
  var nav = document.getElementById('nav');
  var onScroll = function () {
    nav.classList.toggle('is-stuck', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- MENU MOBILE ---- */
  var burger = document.getElementById('burger');
  var drawer = document.getElementById('drawer');

  var setMenu = function (open) {
    burger.classList.toggle('is-open', open);
    drawer.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };

  burger.addEventListener('click', function () {
    setMenu(!drawer.classList.contains('is-open'));
  });
  drawer.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) setMenu(false);
  });

  /* ---- REVEAL NO SCROLL ----
     Inclui os do hero sem problema: la o CSS (.hero .reveal) sobrepoe
     com animation propria, entao o is-in nao muda nada. */
  var reveals = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---- SLIDESHOW DO SOBRE ---- */
  var slideshow = document.getElementById('slideshow');
  if (slideshow && !reduced) {
    var slides = slideshow.querySelectorAll('img');
    if (slides.length > 1) {
      var current = 0;
      setInterval(function () {
        slides[current].classList.remove('is-active');
        current = (current + 1) % slides.length;
        slides[current].classList.add('is-active');
      }, 4200);
    }
  }

  /* ---- CONTADORES ---- */
  var counters = document.querySelectorAll('.count');
  var runCount = function (el) {
    var target = parseInt(el.dataset.to, 10) || 0;
    if (reduced) { el.textContent = String(target); return; }

    var duration = 1500;
    var start = null;

    var tick = function (now) {
      if (start === null) start = now;
      var p = Math.min((now - start) / duration, 1);
      // ease-out: rapido no comeco, desacelera no fim
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(runCount);
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          runCount(entry.target);
          cio.unobserve(entry.target);
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }

  /* ---- GALERIA VIVA ----
     Mural rotativo: a cada tick UMA celula do mosaico troca de foto com
     crossfade, circulando o acervo inteiro (20 fotos em 10 celulas).
     Setas passam manual; hover pausa; fora da tela nao roda. */
  var mosaic = document.querySelector('.mosaic');
  if (mosaic) {
    // acervo completo — as 10 iniciais NA ORDEM DO HTML + 10 extras
    var POOL = [
      { src: 'img/opt/g-trio.webp',        alt: 'Três atletas da COB Run correndo lado a lado na orla',            cap: 'Juntos no ritmo' },
      { src: 'img/opt/g-porsol.webp',      alt: 'Atleta da COB Run correndo na orla ao entardecer',                cap: 'Hora dourada' },
      { src: 'img/opt/g-comemora.webp',    alt: 'Atleta da COB Run comemorando de braços erguidos',                cap: 'Chegada', face: true },
      { src: 'img/opt/g-cachorro.webp',    alt: 'Atleta da COB Run com seu cão ao lado da bandeira da equipe',     cap: 'Da família' },
      { src: 'img/opt/g-grupo.webp',       alt: 'Equipe COB Run reunida no dia da prova',                          cap: 'Nossa turma' },
      { src: 'img/opt/g-medalhas.webp',    alt: 'Duas atletas da COB Run exibindo suas medalhas',                  cap: 'Conquista', face: true },
      { src: 'img/opt/g-noturno.webp',     alt: 'Atleta da COB Run em treino noturno',                             cap: 'Treino noturno' },
      { src: 'img/opt/g-dupla.webp',       alt: 'Dupla da COB Run correndo lado a lado ao entardecer',             cap: 'Lado a lado', face: true },
      { src: 'img/opt/g-coracao.webp',     alt: 'Atleta da COB Run fazendo coração com as mãos',                   cap: 'Feito com amor', face: true },
      { src: 'img/opt/g-thiago.webp',      alt: 'Atleta da COB Run em dia de prova',                               cap: 'Dia de prova', face: true },
      { src: 'img/opt/equipe-tenda.webp',  alt: 'Equipe COB Run reunida sob a tenda no dia da prova',              cap: 'Nossa equipe' },
      { src: 'img/opt/cris25mmfd00922.webp', alt: 'Atleta correndo com a Ponte Hercílio Luz ao fundo',             cap: 'Ponte Hercílio Luz' },
      { src: 'img/opt/eito66688136462.webp', alt: 'Atleta correndo no fim de tarde em Florianópolis',              cap: 'Fim de tarde', face: true },
      { src: 'img/opt/treino-1.webp',      alt: 'Treino da equipe COB Run',                                        cap: 'Treino de equipe' },
      { src: 'img/opt/buru25mif10215.webp', alt: 'Chegada da prova',                                               cap: 'Linha de chegada' },
      { src: 'img/opt/ieda25mif07510.webp', alt: 'Atleta chegando com o público vibrando',                         cap: 'Chegando juntos' },
      { src: 'img/opt/prova-1.webp',       alt: 'Atleta da COB Run em dia de prova',                               cap: 'Foco total', face: true },
      { src: 'img/opt/magnus238428.webp',  alt: 'Atleta em ritmo forte na avenida',                                cap: 'Ritmo forte', face: true },
      { src: 'img/opt/fsul2mflr16855.webp', alt: 'Atleta cruzando a linha de chegada',                             cap: 'Reta final' },
      { src: 'img/opt/equipe-maratona.webp', alt: 'Equipe COB Run no dia da maratona',                             cap: 'Dia de maratona' }
    ];

    var cells = Array.prototype.slice.call(mosaic.querySelectorAll('.shot'));
    var atCell = cells.map(function (_, i) { return i; }); // POOL[i] esta na celula i
    var cursor = cells.length;  // proxima foto do acervo a entrar
    var rr = 0;                 // celula da vez (round-robin)
    var hist = [];
    var paused = false;
    var inView = false;

    var swapCell = function (cellIdx, poolIdx) {
      var fig = cells[cellIdx];
      var img = fig.querySelector('img');
      var item = POOL[poolIdx];
      var pre = new Image();
      var go = function () {
        img.style.opacity = '0';
        setTimeout(function () {
          img.src = item.src;
          img.alt = item.alt;
          fig.classList.toggle('shot--face', !!item.face);
          var cap = fig.querySelector('figcaption');
          if (cap) cap.textContent = item.cap;
          img.style.opacity = '1';
        }, 400);
      };
      pre.onload = go;
      pre.onerror = function () {}; // foto indisponivel: mantem a atual
      pre.src = item.src;
      if (pre.complete) { pre.onload = null; go(); }
      atCell[cellIdx] = poolIdx;
    };

    var nextSwap = function () {
      var cell = rr % cells.length;
      rr++;
      // pula fotos ja visiveis em outra celula
      while (atCell.indexOf(cursor % POOL.length) !== -1) cursor++;
      hist.push({ cell: cell, old: atCell[cell] });
      if (hist.length > POOL.length) hist.shift();
      swapCell(cell, cursor % POOL.length);
      cursor++;
    };

    var prevSwap = function () {
      var h = hist.pop();
      if (!h || atCell.indexOf(h.old) !== -1) return;
      rr = Math.max(0, rr - 1);
      swapCell(h.cell, h.old);
    };

    // roda so com a galeria na tela e a aba visivel
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
      }, { threshold: 0.15 }).observe(mosaic);
    } else {
      inView = true;
    }

    if (!reduced) {
      setInterval(function () {
        if (!paused && inView && !document.hidden) nextSwap();
      }, 3400);
    }

    // hover pausa; clique nas setas pausa por 9s (nao brigar com o usuario)
    var holdT;
    var hold = function () {
      paused = true;
      clearTimeout(holdT);
      holdT = setTimeout(function () { paused = false; }, 9000);
    };
    mosaic.addEventListener('mouseenter', function () { paused = true; });
    mosaic.addEventListener('mouseleave', function () { clearTimeout(holdT); paused = false; });

    var btnNext = document.getElementById('galNext');
    var btnPrev = document.getElementById('galPrev');
    if (btnNext) btnNext.addEventListener('click', function () { nextSwap(); hold(); });
    if (btnPrev) btnPrev.addEventListener('click', function () { prevSwap(); hold(); });
  }

  /* ---- ANO DO RODAPE (estava fixo em 2024) ---- */
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = String(new Date().getFullYear());
})();
