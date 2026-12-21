/* LCM Express · comportamento do site (sem dependências). */
(function () {
  'use strict';
  var WHATSAPP = '552733276610';   // número da LCM, só dígitos, com DDI 55
  var EMAIL = 'lcmvix@lcmexpressvix.com.br';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var num = function (v, casas) { return v.toLocaleString('pt-BR', { minimumFractionDigits: casas || 0, maximumFractionDigits: casas || 0 }); };

  /* cabeçalho: some ao descer e volta ao subir; barra de progresso da página */
  var topo = $('#topo'), nav = $('#nav'), menu = $('.menu-btn'), barra = $('.progresso span'), ultimoY = scrollY;
  function marcaRolagem() {
    var y = scrollY, alto = document.documentElement.scrollHeight - innerHeight;
    topo.classList.toggle('rolou', y > 8);
    /* só troca de estado depois de um trecho contínuo na mesma direção (a rolagem lenta do celular não faz a barra tremer) */
    var yc = Math.max(0, Math.min(y, alto)), escondido = topo.classList.contains('esconde');
    if (yc < 480 || nav.classList.contains('aberto')) { topo.classList.remove('esconde'); ultimoY = yc; }
    else if (escondido) { if (yc > ultimoY) ultimoY = yc; else if (ultimoY - yc > 40) { topo.classList.remove('esconde'); ultimoY = yc; } }
    else { if (yc < ultimoY) ultimoY = yc; else if (yc - ultimoY > 16) { topo.classList.add('esconde'); ultimoY = yc; } }
    if (barra) barra.style.setProperty('--p', alto > 0 ? Math.min(1, y / alto) : 0);
  }
  addEventListener('scroll', marcaRolagem, { passive: true }); marcaRolagem();
  topo.addEventListener('focusin', function () { topo.classList.remove('esconde'); });

  /* menu: marca a seção em que a pessoa está */
  var links = $$('.nav a'), secoes = links.map(function (a) { return $(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var ioNav = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { var i = secoes.indexOf(en.target); links.forEach(function (a, j) { a.classList.toggle('ativo', j === i); }); } });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secoes.forEach(function (s) { if (s) ioNav.observe(s); });
  }

  /* títulos: cada palavra entra de baixo (o texto continua o mesmo) */
  function palavras(el) {
    var i = 0;
    $$('*', el).concat([el]).forEach(function (no) {
      Array.prototype.slice.call(no.childNodes).forEach(function (t) {
        if (t.nodeType !== 3 || !t.textContent.trim()) return;
        var frag = document.createDocumentFragment();
        t.textContent.split(/(\s+)/).forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          var w = document.createElement('span'), s = document.createElement('span');
          w.className = 'pw'; s.textContent = p; s.style.setProperty('--i', i++); w.appendChild(s); frag.appendChild(w);
        });
        no.replaceChild(frag, t);
      });
    });
  }
  if (!reduz) $$('.cab h2').forEach(palavras);
  $$('.hero-txt > *').forEach(function (e, k) { e.style.setProperty('--k', k); });
  $$('.hero-lado > *').forEach(function (e, k) { e.style.setProperty('--k', k + 2); });
  $$('.lista').forEach(function (l) { $$('li', l).forEach(function (li, j) { li.style.setProperty('--j', j); }); });

  /* parallax das fotos grandes */
  // folga: quanto a foto pode andar sem mostrar borda (depende do zoom de cada uma no CSS)
  var par = $$('.hero-fundo img, .dif-fundo img, .revela img').map(function (img) {
    var rev = img.closest('.revela'), hp = img.closest('.hero');
    return { img: img, box: rev || hp || img.closest('section'), k: hp ? .1 : rev ? .05 : .18, folga: hp ? .045 : rev ? .05 : 1 };
  });
  var parPend = false;
  function parallax() {
    parPend = false; var vh = innerHeight;
    par.forEach(function (p) {
      var r = p.box.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
      var y = ((r.top + r.height / 2) - vh / 2) * -p.k, m = r.height * p.folga;
      y = Math.max(-m, Math.min(m, y));
      p.img.style.setProperty('--py', y.toFixed(1) + 'px');
    });
  }
  if (!reduz) { addEventListener('scroll', function () { if (!parPend) { parPend = true; requestAnimationFrame(parallax); } }, { passive: true }); parallax(); }
  function fechaMenu() { nav.classList.remove('aberto'); menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Abrir menu'); menu.querySelector('use').setAttribute('href', '#i-menu'); }
  menu.addEventListener('click', function () {
    var abre = !nav.classList.contains('aberto');
    nav.classList.toggle('aberto', abre); menu.setAttribute('aria-expanded', String(abre)); menu.setAttribute('aria-label', abre ? 'Fechar menu' : 'Abrir menu');
    menu.querySelector('use').setAttribute('href', abre ? '#i-x' : '#i-menu');
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) fechaMenu(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('aberto')) { fechaMenu(); menu.focus(); } });

  /* entrada dos blocos, fotos que se revelam e linhas dos números */
  var blocos = $$('.rv, .revela, .numeros, .rod-gigante');
  if ('IntersectionObserver' in window && !reduz) {
    var io = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    blocos.forEach(function (b) { io.observe(b); });
  } else blocos.forEach(function (b) { b.classList.add('in'); });

  /* números contam uma vez */
  var conts = $$('[data-ate]');
  function conta(el) {
    var alvo = +el.dataset.ate, t0 = performance.now();
    (function f(t) { var k = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - k, 3); el.textContent = num(Math.round(alvo * e)); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  if ('IntersectionObserver' in window && !reduz) {
    var io2 = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) { conta(en.target); io2.unobserve(en.target); } }); }, { threshold: .6 });
    conts.forEach(function (c) { io2.observe(c); });
  }

  /* abas dos serviços */
  var abas = $$('.abas [role=tab]');
  function escolhe(b, foco) {
    abas.forEach(function (x) {
      var s = x === b, pn = $('#' + x.getAttribute('aria-controls')), mudou = s && pn.hidden;
      x.setAttribute('aria-selected', String(s)); x.tabIndex = s ? 0 : -1; pn.hidden = !s;
      if (mudou && !reduz) { pn.classList.remove('troca'); void pn.offsetWidth; pn.classList.add('troca'); }
    });
    if (foco) b.focus();
  }
  abas.forEach(function (b, i) {
    b.addEventListener('click', function () { escolhe(b); });
    b.addEventListener('keydown', function (e) {
      var k = e.key, n = (k === 'ArrowDown' || k === 'ArrowRight') ? i + 1 : (k === 'ArrowUp' || k === 'ArrowLeft') ? i - 1 : k === 'Home' ? 0 : k === 'End' ? abas.length - 1 : null;
      if (n === null) return; e.preventDefault(); escolhe(abas[(n + abas.length) % abas.length], true);
    });
  });

  /* etapas: a linha do tempo se desenha com a rolagem; cada etapa acende quando a linha chega no número dela */
  var etapas = $$('.etapa'), trilho = $('.lt-trilho'), caixaLt = $('.linha-tempo');
  var deitado = false;
  function medeTrilho() {
    if (!trilho || !etapas.length) return;
    var cx = caixaLt.getBoundingClientRect(), n1 = $('.n', etapas[0]).getBoundingClientRect(), n2 = $('.n', etapas[etapas.length - 1]).getBoundingClientRect();
    deitado = Math.abs(n1.top - n2.top) < 4;
    var st = trilho.style;
    if (deitado) {
      // a linha corre por cima das quatro colunas (posição no CSS)
      st.top = ''; st.height = ''; st.left = ''; st.width = '';
    } else {
      st.left = ''; st.width = '';
      st.top = (n1.top + n1.height / 2 - cx.top) + 'px';
      st.height = Math.max(0, (n2.top + n2.height / 2) - (n1.top + n1.height / 2)) + 'px';
    }
    acende();
  }
  function acende() {
    if (!trilho) return;
    if (reduz) { trilho.style.setProperty('--prog', 1); etapas.forEach(function (e) { e.classList.add('feita'); }); return; }
    var vh = innerHeight, r = trilho.getBoundingClientRect(), p;
    if (deitado) {
      // no computador a linha corre da esquerda para a direita enquanto a seção sobe na tela
      p = Math.min(1, Math.max(0, (vh * .86 - r.top) / (vh * .42)));
      etapas.forEach(function (e) { var b = e.getBoundingClientRect(), f = r.width ? (b.left - r.left) / r.width : 0; e.classList.toggle('feita', p >= f + .02); });
    } else {
      var alvo = vh * .62;
      p = r.height ? Math.min(1, Math.max(0, (alvo - r.top) / r.height)) : 0;
      etapas.forEach(function (e) { var n = $('.n', e).getBoundingClientRect(); e.classList.toggle('feita', n.top + n.height / 2 <= alvo + 1); });
    }
    trilho.style.setProperty('--prog', p.toFixed(4)); trilho.style.setProperty('--ponto', p > 0 && p < 1 ? 1 : 0);
  }
  if (trilho) {
    var pend = false;
    addEventListener('scroll', function () { if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; acende(); }); } }, { passive: true });
    var tm; addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(medeTrilho, 120); });
    medeTrilho(); addEventListener('load', medeTrilho);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(medeTrilho);
  }

  /* galeria em onda: os cartões correm em arco, sem fim; dá para arrastar ou usar as setas */
  var onda = $('#onda'), fila = $('#faz-lista');
  if (onda && fila) (function () {
    var orig = $$('.faz-card', fila);
    orig.forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.setAttribute('inert', ''); fila.appendChild(c); });
    var cards = $$('.faz-card', fila), cw = 300, gap = 24, passo = 324, total = 0, amp = 60, off = 0;
    var visivel = false, parado = false, arrastando = false, vel = 0, tween = null, ult = 0;
    function mede() {
      cw = cards[0].offsetWidth; gap = innerWidth < 760 ? 16 : 26; passo = cw + gap; total = passo * cards.length;
      amp = innerWidth < 760 ? 34 : 64;
      fila.style.setProperty('--ch', Math.round(cw * 4 / 3 + amp * 1.25) + 'px');
      desenha();
    }
    function desenha() {
      var meia = onda.clientWidth / 2 || 1;
      cards.forEach(function (c, i) {
        var x = ((i * passo + off) % total + total) % total;
        if (x >= total / 2) x -= total;
        var u = Math.max(-1.6, Math.min(1.6, x / (meia + cw * .35)));
        c.style.setProperty('--tx', x.toFixed(1) + 'px');
        c.style.setProperty('--ty', (amp * u * u).toFixed(1) + 'px');
        c.style.setProperty('--rz', (u * 6).toFixed(2) + 'deg');
      });
    }
    function quadro(t) {
      var dt = ult ? Math.min(48, t - ult) : 16; ult = t;
      if (tween) {
        var k = Math.min(1, (t - tween.t0) / 650), e = 1 - Math.pow(1 - k, 3);
        off = tween.de + (tween.para - tween.de) * e;
        if (k >= 1) tween = null;
      } else if (!arrastando) {
        if (Math.abs(vel) > .02) { off += vel * dt; vel *= Math.pow(.94, dt / 16); }
        else if (!reduz && !parado) off -= .022 * dt;
      }
      desenha();
      if (visivel) requestAnimationFrame(quadro); else ult = 0;
    }
    function liga() { if (visivel) return; visivel = true; ult = 0; requestAnimationFrame(quadro); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting) liga(); else visivel = false; }).observe(onda);
    else liga();
    /* para só com o mouse em cima de um cartão (não no espaço vazio da seção) */
    onda.addEventListener('pointerover', function (e) { if (e.pointerType === 'mouse') parado = !!e.target.closest('.faz-card'); });
    onda.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') parado = false; });
    var x0 = 0, xa = 0, ta = 0, id = null;
    onda.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      id = e.pointerId; x0 = xa = e.clientX; ta = performance.now(); vel = 0; tween = null;
      arrastando = true; onda.classList.add('arrasta');
      try { onda.setPointerCapture(id); } catch (er) {}
    });
    onda.addEventListener('pointermove', function (e) {
      if (!arrastando || e.pointerId !== id) return;
      var agora = performance.now(), dx = e.clientX - xa, dtm = Math.max(1, agora - ta);
      off += dx; vel = vel * .6 + (dx / dtm) * .4; xa = e.clientX; ta = agora;
      if (!visivel) desenha();
    });
    function solta(e) {
      if (!arrastando || e.pointerId !== id) return;
      arrastando = false; onda.classList.remove('arrasta');
      if (performance.now() - ta > 90) vel = 0;
      if (reduz) vel = 0;
    }
    onda.addEventListener('pointerup', solta); onda.addEventListener('pointercancel', solta);
    $$('.onda-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = +b.dataset.dir, alvo = Math.round((tween ? tween.para : off) / passo) * passo - d * passo;
        vel = 0;
        if (reduz) { off = alvo; tween = null; desenha(); return; }
        tween = { de: off, para: alvo, t0: performance.now() };
        if (!visivel) liga();
      });
    });
    var tg; addEventListener('resize', function () { clearTimeout(tg); tg = setTimeout(mede, 120); });
    mede();
  })();

  /* cotação */
  var form = $('#cot');
  if (form) (function () {
    var PAISES = 'AF ZA AL DE AD AO AG SA DZ AR AM AW AU AT AZ BS BH BD BB BE BZ BJ BM BY BO BA BW BN BG BF BI BT CV CM KH CA QA KZ TD CL CN CY CO KM CG CD KP KR CI CR HR CU CW DK DJ DM EG SV AE EC ER SK SI ES US EE SZ ET FJ PH FI FR GA GM GH GE GI GD GR GL GP GU GT GY GF GN GQ GW HT HN HK HU YE KY FO MP MH SB TC VG VI IN ID IR IQ IE IS IL IT JM JP JO XK KW LA LS LV LB LR LY LI LT LU MO MK MG MY MW MV ML MT MA MQ MU MR YT MX MM FM MZ MD MC MN ME MS NA NR NP NI NE NG NO NC NZ OM NL PW PS PA PG PK PY PE PF PL PR PT KE KG GB CF CZ DO RE RO RW RU WS AS SM LC SN SL RS SC SG SY SO LK ST SD SS SE CH SR TH TW TJ TZ TL TG TO TT TN TM TR TV UA UG UY UZ VU VA VE VN WF ZM ZW KN VC BQ SX MF BL';
    var nomes = [];
    try { var dn = new Intl.DisplayNames(['pt-BR'], { type: 'region' }); nomes = PAISES.split(' ').map(function (c) { return dn.of(c); }); } catch (e) { nomes = []; }
    nomes = nomes.filter(function (n, i) { return n && nomes.indexOf(n) === i; }).sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });
    $('#paises').innerHTML = nomes.map(function (n) { return '<option value="' + n + '">'; }).join('');

    var v = function (id) { var x = $('#' + id).value.trim().replace(',', '.'); return x === '' ? NaN : +x; };
    var kg = function (x) { return num(x, x < 10 ? 2 : 1) + ' kg'; };
    function calcula() {
      var tipo = form.tipo.value, qtd = Math.max(1, Math.round(v('c-qtd')) || 1), peso = v('c-peso'), c = v('c-c'), l = v('c-l'), a = v('c-a');
      var cub = (c > 0 && l > 0 && a > 0) ? c * l * a / 5000 : NaN;
      var pais = $('#c-pais').value.trim(), cidade = $('#c-cidade').value.trim();
      var cont = $('#c-cont').value.trim(), pedeCont = tipo !== 'Documentos';
      form.dataset.tipo = tipo;
      $('#r-tipo').textContent = tipo;
      $('#r-cont-l').hidden = !pedeCont; $('#r-cont').textContent = cont || '—';
      $('#r-dest').textContent = pais ? (cidade ? cidade + ', ' + pais : pais) : '—';
      $('#r-qtd').textContent = qtd;
      $('#r-real').textContent = peso > 0 ? kg(peso * qtd) : '—';
      $('#r-cub').textContent = cub > 0 ? kg(cub * qtd) : '—';
      var cons = Math.max(peso > 0 ? peso : 0, cub > 0 ? cub : 0) * qtd;
      $('#r-cons').textContent = cons > 0 ? kg(cons) : '—';
      return { tipo: tipo, cont: pedeCont ? cont : '', qtd: qtd, peso: peso, c: c, l: l, a: a, cub: cub, cons: cons, pais: pais, cidade: cidade };
    }
    function mensagem(d) {
      var L = ['Olá, LCM Express! Gostaria de uma cotação de envio.', '', '*Tipo:* ' + d.tipo];
      if (d.cont) L.push('*Conteúdo:* ' + d.cont);
      L.push('*Destino:* ' + (d.cidade ? d.cidade + ', ' : '') + d.pais, '*Volumes:* ' + d.qtd);
      if (d.peso > 0) L.push('*Peso por volume:* ' + kg(d.peso));
      if (d.cub > 0) L.push('*Medidas por volume:* ' + num(d.c) + ' × ' + num(d.l) + ' × ' + num(d.a) + ' cm', '*Peso cubado total:* ' + kg(d.cub * d.qtd));
      if (d.cons > 0) L.push('*Peso considerado:* ' + kg(d.cons));
      var obs = $('#c-obs').value.trim(), emp = $('#c-emp').value.trim();
      if (obs) L.push('*Observações:* ' + obs);
      L.push('', '*Nome:* ' + $('#c-nome').value.trim() + (emp ? ' · ' + emp : ''));
      return L.join('\n');
    }
    /* progresso do formulário, etapas completas e a caixa 3D com as medidas digitadas */
    var grupos = $$('.grupo', form), barraCot = $('.cot-barra span'), caixa = $('.caixa3d'), ddAntes = {};
    function estado(d) {
      var cheio = function (id) { return !!$('#' + id).value.trim(); };
      var g = [d.tipo === 'Documentos' || cheio('c-cont'), cheio('c-pais') && cheio('c-cidade'), d.peso > 0 || d.cub > 0, cheio('c-nome')];
      grupos.forEach(function (gr, i) { gr.classList.toggle('completo', !!g[i]); });
      if (barraCot) barraCot.style.setProperty('--p', g.filter(Boolean).length / g.length);
      if (caixa) {
        if (d.c > 0 && d.l > 0 && d.a > 0) {
          var m = Math.max(d.c, d.l, d.a), e = function (x) { return Math.max(12, Math.round(64 * x / m)) + 'px'; };
          caixa.style.setProperty('--w', e(d.c)); caixa.style.setProperty('--d', e(d.l)); caixa.style.setProperty('--h', e(d.a));
        } else { ['--w', '--d', '--h'].forEach(function (k) { caixa.style.removeProperty(k); }); }
      }
      $$('.res-lista dd, #r-cons').forEach(function (dd) {
        if (ddAntes[dd.id] !== undefined && ddAntes[dd.id] !== dd.textContent && !reduz) { dd.classList.remove('muda'); void dd.offsetWidth; dd.classList.add('muda'); }
        ddAntes[dd.id] = dd.textContent;
      });
    }
    var giro = -38;
    form.addEventListener('input', function (e) { if (caixa && /^c-[cla]$/.test(e.target.id)) { giro += 14; caixa.style.setProperty('--giro', giro + 'deg'); } });
    function atualizaMail() { var d = calcula(); estado(d); $('#cot-mail').href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Cotação de envio' + (d.pais ? ' · ' + d.pais : '')) + '&body=' + encodeURIComponent(mensagem(d).replace(/\*/g, '')); }
    form.addEventListener('input', function (e) { var c = e.target.closest('.campo'); if (c) c.classList.remove('invalido'); atualizaMail(); });
    form.addEventListener('change', atualizaMail);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var faltam = [];
      var obrig = [['c-cont', 'e-cont'], ['c-pais', 'e-pais'], ['c-cidade', 'e-cidade'], ['c-nome', 'e-nome']];
      if (form.tipo.value === 'Documentos') { obrig.shift(); $('#campo-conteudo').classList.remove('invalido'); }
      obrig.forEach(function (p) { var i = $('#' + p[0]); if (!i.value.trim()) { i.closest('.campo').classList.add('invalido'); i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', p[1]); faltam.push(i); } else i.removeAttribute('aria-invalid'); });
      if (faltam.length) { faltam[0].focus(); return; }
      var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(mensagem(calcula()));
      window.open(url, '_blank', 'noopener');
    });
    calcula(); atualizaMail();
  })();


  /* dúvidas: abre e fecha com a altura animada */
  if (!reduz && Element.prototype.animate) $$('.faq details').forEach(function (det) {
    var sum = $('summary', det), corpo = $('div', det), anim = null;
    sum.addEventListener('click', function (e) {
      e.preventDefault();
      if (anim) anim.cancel();
      if (!det.open) {
        det.open = true; var h = corpo.offsetHeight;
        anim = corpo.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
        anim.onfinish = function () { anim = null; };
      } else {
        var h2 = corpo.offsetHeight;
        anim = corpo.animate([{ height: h2 + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.65,0,.35,1)' });
        anim.onfinish = function () { det.open = false; anim = null; };
      }
    });
  });

  /* globo do topo: gira até cada destino e desenha a rota a partir de Vitória */
  var cv = $('#globo');
  if (cv && cv.getContext && window.LCM_TERRA) (function () {
    var ctx = cv.getContext('2d'), T = window.LCM_TERRA, N = T.length / 2, RAD = Math.PI / 180;
    var COR = '#CCF967', TINTA = '#FFFFFF', CONTORNO = '#061723';   // globo sobre o fundo escuro do topo
    var VIX = [-40.29, -20.32];
    var DEST = [['Lisboa', -9.14, 38.72], ['Miami', -80.19, 25.76], ['Joanesburgo', 28.05, -26.2], ['Tóquio', 139.69, 35.69], ['Buenos Aires', -58.38, -34.6], ['Londres', -0.13, 51.51], ['Dubai', 55.27, 25.2], ['Sydney', 151.21, -33.87], ['Frankfurt', 8.68, 50.11], ['Xangai', 121.47, 31.23], ['Santiago', -70.67, -33.45], ['Nova York', -74.0, 40.71]];
    // pontos de terra em 3D (calculados uma vez)
    var P = new Float32Array(N * 3);
    for (var k = 0; k < N; k++) { var lo = T[2 * k] / 10 * RAD, la = T[2 * k + 1] / 10 * RAD; P[3 * k] = Math.cos(la) * Math.cos(lo); P[3 * k + 1] = Math.cos(la) * Math.sin(lo); P[3 * k + 2] = Math.sin(la); }
    var v3 = function (ll) { var lo = ll[0] * RAD, la = ll[1] * RAD; return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]; };
    var slerp = function (a, b, t) { var d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), w = Math.acos(d); if (w < 1e-6) return a.slice(); var s = Math.sin(w), x = Math.sin((1 - t) * w) / s, y = Math.sin(t * w) / s; return [x * a[0] + y * b[0], x * a[1] + y * b[1], x * a[2] + y * b[2]]; };
    var vVix = v3(VIX), alvos = DEST.map(function (d) { return v3([d[1], d[2]]); });
    var W = 0, R = 0, C = 0, dpr = 1;
    function medida() { var r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); W = Math.max(200, Math.round(r.width)); cv.width = W * dpr; cv.height = W * dpr; R = W * 0.47; C = W / 2; }
    // projeção ortográfica com o centro em "cen" (vetor 3D), norte para cima
    var cen, eE, eN;
    function centro(v) {
      cen = v; var z = [0, 0, 1], e = [z[1] * v[2] - z[2] * v[1], z[2] * v[0] - z[0] * v[2], z[0] * v[1] - z[1] * v[0]], m = Math.hypot(e[0], e[1], e[2]) || 1;
      eE = [e[0] / m, e[1] / m, e[2] / m]; eN = [v[1] * eE[2] - v[2] * eE[1], v[2] * eE[0] - v[0] * eE[2], v[0] * eE[1] - v[1] * eE[0]];
    }
    function proj(x, y, z, alt) { return [C + R * alt * (x * eE[0] + y * eE[1] + z * eE[2]), C - R * alt * (x * eN[0] + y * eN[1] + z * eN[2]), x * cen[0] + y * cen[1] + z * cen[2]]; }
    function rotaPts(b) { var w = Math.acos(Math.max(-1, Math.min(1, vVix[0] * b[0] + vVix[1] * b[1] + vVix[2] * b[2]))), out = []; for (var i = 0; i <= 64; i++) { var t = i / 64, v = slerp(vVix, b, t); out.push([v, 1 + 0.2 * Math.sin(Math.PI * t) * Math.min(1, w / 1.2)]); } return out; }
    var rotas = alvos.map(rotaPts);
    // ponto de vista um pouco ao lado da rota (para o sul), senão a rota aparece como uma linha reta
    var norm = function (v) { var m = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / m, v[1] / m, v[2] / m]; };
    function vista(i, frac) {
      var a = alvos[i], c = slerp(vVix, a, frac), n = norm([vVix[1] * a[2] - vVix[2] * a[1], vVix[2] * a[0] - vVix[0] * a[2], vVix[0] * a[1] - vVix[1] * a[0]]);
      if (n[2] > 0) n = [-n[0], -n[1], -n[2]];
      return norm([c[0] + .32 * n[0], c[1] + .32 * n[1], c[2] + .32 * n[2]]);
    }
    function ponto(v, raio, cor, nome, alfa, dir) {
      var p = proj(v[0], v[1], v[2], 1); if (p[2] < 0.05) return;
      ctx.globalAlpha = alfa; ctx.fillStyle = CONTORNO; ctx.strokeStyle = cor; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p[0], p[1], raio, 0, 7); ctx.fill(); ctx.stroke();
      if (nome) {
        ctx.font = '600 13px "Source Sans 3", Arial, sans-serif'; ctx.textBaseline = 'middle';
        var tw = ctx.measureText(nome).width, fora = p[0] + 10 + tw > W - 4, x = fora ? p[0] - 10 - tw : p[0] + 10;
        ctx.lineWidth = 4; ctx.strokeStyle = CONTORNO; ctx.lineJoin = 'round'; ctx.strokeText(nome, x, p[1] - (dir || 0)); ctx.fillStyle = TINTA; ctx.fillText(nome, x, p[1] - (dir || 0));
      }
      ctx.globalAlpha = 1;
    }
    function desenha(rotaIdx, prog, alfa, todas) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, W);
      var g = ctx.createRadialGradient(C - R * .3, C - R * .35, R * .1, C, C, R);
      g.addColorStop(0, 'rgba(99,161,227,.30)'); g.addColorStop(1, 'rgba(8,93,135,.10)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(C, C, R, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(99,161,227,.45)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(175,212,245,.62)'; ctx.beginPath();
      var esc = W / 520;
      for (var k = 0; k < N; k++) {
        var p = proj(P[3 * k], P[3 * k + 1], P[3 * k + 2], 1);
        if (p[2] > 0.06) { var r = (1.05 + .75 * p[2]) * esc; ctx.moveTo(p[0] + r, p[1]); ctx.arc(p[0], p[1], r, 0, 6.2832); }
      }
      ctx.fill();
      // as rotas já feitas ficam na tela até o ciclo recomeçar; só a atual leva o nome do destino
      var lista = todas ? rotas.map(function (_, i) { return i; }) : rotas.slice(0, rotaIdx + 1).map(function (_, i) { return i; });
      // as rotas ficam dentro do contorno do globo (as já feitas, vistas de lado, não saem para fora)
      ctx.save(); ctx.beginPath(); ctx.arc(C, C, R + 1, 0, 7); ctx.clip();
      var nomes = [];
      lista.forEach(function (i) {
        var atual = !todas && i === rotaIdx, pts = rotas[i], fim = atual ? prog : 1, n = Math.floor(fim * (pts.length - 1));
        ctx.globalAlpha = todas ? 1 : alfa; ctx.strokeStyle = COR; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath();
        var ab = false;
        for (var j = 0; j <= n; j++) {
          var v = pts[j][0], q = proj(v[0], v[1], v[2], pts[j][1]), vis = proj(v[0], v[1], v[2], 1)[2] > 0.02;
          if (vis) { if (ab) ctx.lineTo(q[0], q[1]); else { ctx.moveTo(q[0], q[1]); ab = true; } } else ab = false;
        }
        ctx.stroke(); ctx.globalAlpha = 1;
        if (fim >= 1) nomes.push(i);
      });
      ctx.restore();
      // pontos e nomes depois do recorte, para o nome não ser cortado na borda
      nomes.forEach(function (i) { var atual = !todas && i === rotaIdx; ponto(alvos[i], atual || todas ? 3.4 : 2.8, COR, atual || todas ? DEST[i][0] : '', todas ? 1 : alfa, 9); });
      // Vitória
      var o = proj(vVix[0], vVix[1], vVix[2], 1);
      if (o[2] > 0.05) {
        ctx.fillStyle = 'rgba(204,249,103,.28)'; ctx.beginPath(); ctx.arc(o[0], o[1], 11, 0, 7); ctx.fill();
        ctx.fillStyle = COR; ctx.beginPath(); ctx.arc(o[0], o[1], 4.4, 0, 7); ctx.fill();
        ctx.font = '600 13px "Source Sans 3", Arial, sans-serif'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = CONTORNO; ctx.lineJoin = 'round';
        ctx.strokeText('Vitória', o[0] + 10, o[1] + 14); ctx.fillStyle = TINTA; ctx.fillText('Vitória', o[0] + 10, o[1] + 14);
      }
    }
    var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var leg = $('.globo-leg'), nomeDest = $('#globo-dest'), btn = $('#globo-pausa');
    var GIRA = 1000, TRACA = 800, MOSTRA = 800, SOME = 450;
    var idx = 0, t0 = 0, pausado = false, visivel = true, raf = 0, de = null, quadroAtual = { i: 0, prog: 1, alfa: 1 };
    medida();
    if (reduz) { centro(slerp(vVix, v3([-20, 15]), .5)); desenha(0, 1, 1, true); addEventListener('resize', function () { medida(); desenha(0, 1, 1, true); }); return; }
    leg.hidden = false;
    function quadro(agora) {
      var e = agora - t0, i = idx, prog = 0, alfa = 1, cenV, ultimo = i === alvos.length - 1, CICLO = GIRA + TRACA + MOSTRA + (ultimo ? SOME : 0);
      var inicio = vista(i, .3), fim = vista(i, .55);
      if (e < GIRA) { cenV = slerp(de, inicio, ease(e / GIRA)); }
      else if (e < GIRA + TRACA) { var u = (e - GIRA) / TRACA; prog = ease(u); cenV = slerp(inicio, fim, ease(u)); if (nomeDest.textContent !== DEST[i][0]) nomeDest.textContent = DEST[i][0]; }
      else if (e < GIRA + TRACA + MOSTRA) { prog = 1; cenV = fim; }
      else if (e < CICLO) { prog = 1; alfa = 1 - (e - GIRA - TRACA - MOSTRA) / SOME; cenV = fim; }   // só depois do último destino: todas as rotas somem juntas
      else { de = fim; idx = (idx + 1) % alvos.length; t0 = agora; raf = requestAnimationFrame(quadro); return; }
      centro(cenV); desenha(i, prog, alfa); quadroAtual = { i: i, prog: prog, alfa: alfa, cen: cenV };
      raf = requestAnimationFrame(quadro);
    }
    var pausaEm = 0;
    function para() { if (raf) { cancelAnimationFrame(raf); raf = 0; pausaEm = performance.now(); } }
    var pronto = false;
    function segue() { if (!pronto || raf || pausado || !visivel || document.hidden) return; t0 += pausaEm ? performance.now() - pausaEm : 0; pausaEm = 0; raf = requestAnimationFrame(quadro); }
    btn.addEventListener('click', function () {
      pausado = !pausado; btn.setAttribute('aria-pressed', String(pausado));
      btn.querySelector('use').setAttribute('href', pausado ? '#i-play' : '#i-pausa'); btn.querySelector('span').textContent = pausado ? 'Continuar' : 'Pausar';
      var gl = btn.closest('.globo-bloco'); gl && gl.classList.toggle('parado', pausado);
      if (pausado) para(); else segue();
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visivel = en[0].isIntersecting; if (visivel) segue(); else para(); }).observe(cv);
    document.addEventListener('visibilitychange', function () { if (document.hidden) para(); else segue(); });
    addEventListener('resize', function () { medida(); if (quadroAtual.cen) { centro(quadroAtual.cen); desenha(quadroAtual.i, quadroAtual.prog, quadroAtual.alfa); } });
    de = vista(0, .3); centro(de); desenha(0, 0, 1);
    var comeca = function () { if (pronto) return; pronto = true; t0 = performance.now(); pausaEm = 0; segue(); };   // começa uma vez só, depois das fontes
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(comeca); else comeca();
  })();

  var ano = $('#ano'); if (ano) ano.textContent = new Date().getFullYear();
})();
