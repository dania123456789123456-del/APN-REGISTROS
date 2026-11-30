/* =====================================================================
 *  apn-ui.js — Selector estilo iPhone (cristal) para TODOS los <select>
 *
 *  Reemplaza la lista oscura que abre el navegador por una hoja de cristal
 *  que sube desde abajo. El <select> original sigue existiendo (oculto):
 *  su valor, sus eventos (onchange) y su validación (required) funcionan igual,
 *  así que no hay que cambiar nada en la lógica de cada pantalla.
 *
 *  Uso: <script src="apn-ui.js"></script> en cada HTML.
 *  Para dejar un <select> con el selector normal del navegador: data-nativo.
 * ===================================================================== */
(function (g) {
  'use strict';
  if (g.APNUI) return;

  var CSS = [
    '.apn-sel-btn{display:flex;align-items:center;justify-content:space-between;gap:.6rem;width:100%;min-width:0;max-width:100%;box-sizing:border-box;text-align:left;cursor:pointer;font:inherit;-webkit-tap-highlight-color:transparent}',
    '.apn-sel-btn .apn-sel-txt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.apn-sel-btn.ph .apn-sel-txt{opacity:.62}',
    '.apn-sel-btn::after{content:"";flex:0 0 auto;width:.62em;height:.62em;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-.12em) rotate(45deg);opacity:.55;margin-right:.15rem}',
    '.apn-sel-btn:disabled{opacity:.55;cursor:not-allowed}',
    '.apn-sel-btn:active:not(:disabled){transform:scale(.985)}',
    '.apn-s-back{position:fixed;inset:0;z-index:2147483000;background:rgba(10,15,35,.34);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);opacity:0;transition:opacity .22s ease}',
    '.apn-s-back.on{opacity:1}',
    '.apn-s{position:fixed;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));width:min(calc(100vw - 24px),460px);max-height:72vh;max-height:72dvh;display:flex;flex-direction:column;border-radius:30px;color:#0f172a;',
    'background:linear-gradient(160deg,rgba(255,255,255,.86),rgba(238,242,255,.74));-webkit-backdrop-filter:blur(34px) saturate(190%);backdrop-filter:blur(34px) saturate(190%);',
    'border:1px solid rgba(255,255,255,.75);box-shadow:0 24px 70px rgba(5,10,40,.42),inset 0 1px 0 rgba(255,255,255,.9);transform:translate(-50%,28px) scale(.98);opacity:0;transition:transform .28s cubic-bezier(.2,.9,.25,1),opacity .22s ease;font-family:inherit}',
    '.apn-s-back.on .apn-s{transform:translate(-50%,0) scale(1);opacity:1}',
    '.apn-s-grab{width:42px;height:5px;border-radius:99px;background:rgba(15,23,42,.18);margin:10px auto 2px}',
    '.apn-s-head{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:8px 22px 6px}',
    '.apn-s-title{font-weight:800;font-size:1.02rem;letter-spacing:-.01em}',
    '.apn-s-close{border:0;background:rgba(15,23,42,.08);color:#0f172a;font:inherit;font-weight:700;font-size:.85rem;padding:.45rem .95rem;border-radius:99px;cursor:pointer}',
    '.apn-s-search{padding:4px 16px 8px}',
    '.apn-s-search input{width:100%;box-sizing:border-box;border:1px solid rgba(15,23,42,.1);background:rgba(255,255,255,.7);border-radius:99px;padding:.7rem 1.1rem;font:inherit;font-size:.98rem;color:#0f172a;outline:none}',
    '.apn-s-search input:focus{border-color:#0a84ff;box-shadow:0 0 0 3px rgba(10,132,255,.2)}',
    '.apn-s-list{overflow-y:auto;-webkit-overflow-scrolling:touch;padding:4px 10px 14px;overscroll-behavior:contain}',
    '.apn-o{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.95rem 1.1rem;border-radius:18px;font-size:1.04rem;font-weight:500;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .12s}',
    '.apn-o + .apn-o{margin-top:2px}',
    '.apn-o:active{background:rgba(15,23,42,.08)}',
    '.apn-o.sel{background:rgba(10,132,255,.15);color:#0a5fd0;font-weight:800}',
    '.apn-o.sel::after{content:"";flex:0 0 auto;width:.5em;height:.9em;border-right:3px solid #0a84ff;border-bottom:3px solid #0a84ff;transform:translateY(-.1em) rotate(45deg)}',
    '.apn-o.ph{opacity:.55}',
    '.apn-o.off{opacity:.35;pointer-events:none}',
    '.apn-s-empty{padding:1.4rem;text-align:center;opacity:.6;font-size:.95rem}'
  ].join('');

  var selValDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  var selIdxDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
  var abierto = null;

  function norm(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function etiquetaDe(sel) {
    var l = sel.id ? document.querySelector('label[for="' + sel.id + '"]') : null;
    if (l) return l.textContent.replace(/\s+/g, ' ').trim();
    return sel.getAttribute('aria-label') || sel.title || 'Selecciona una opción';
  }

  function textoActual(sel) {
    var o = sel.options[sel.selectedIndex];
    return o ? o.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function sincronizar(sel) {
    var b = sel._apnBtn; if (!b) return;
    var t = textoActual(sel), vacio = !sel.value;
    b.querySelector('.apn-sel-txt').textContent = t || '\u00a0';
    b.classList.toggle('ph', vacio);
    b.disabled = !!sel.disabled;
  }

  function mejorar(sel) {
    if (!sel || sel._apnBtn || sel.multiple || sel.size > 1 || sel.hasAttribute('data-nativo')) return;
    var b = el('button', (sel.className || '') + ' apn-sel-btn');
    b.type = 'button';
    b.appendChild(el('span', 'apn-sel-txt'));
    sel.parentNode.insertBefore(b, sel);
    sel.parentNode.style.minWidth = '0';      // evita que un nombre largo ensanche la columna del formulario
    // El select original queda oculto pero vivo (valor, eventos y validación required)
    sel.setAttribute('tabindex', '-1');
    sel.style.cssText += ';position:absolute;opacity:0;pointer-events:none;width:1px;height:1px;margin:0;padding:0;border:0;overflow:hidden';
    sel._apnBtn = b;
    // Si el código de la pantalla cambia .value o .selectedIndex, el botón se actualiza solo
    Object.defineProperty(sel, 'value', { configurable: true, get: function () { return selValDesc.get.call(this); }, set: function (v) { selValDesc.set.call(this, v); sincronizar(this); } });
    Object.defineProperty(sel, 'selectedIndex', { configurable: true, get: function () { return selIdxDesc.get.call(this); }, set: function (v) { selIdxDesc.set.call(this, v); sincronizar(this); } });
    new MutationObserver(function () { sincronizar(sel); }).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
    sel.addEventListener('change', function () { sincronizar(sel); });
    b.addEventListener('click', function () { abrir(sel); });
    sincronizar(sel);
  }

  function cerrar() {
    if (!abierto) return;
    var a = abierto; abierto = null;
    a.back.classList.remove('on');
    document.removeEventListener('keydown', a.tecla, true);
    setTimeout(function () { if (a.back.parentNode) a.back.parentNode.removeChild(a.back); }, 260);
    try { a.btn.focus({ preventScroll: true }); } catch (e) {}
  }

  function abrir(sel) {
    if (sel.disabled || abierto) return;
    var opts = Array.prototype.slice.call(sel.options);
    var back = el('div', 'apn-s-back'), hoja = el('div', 'apn-s');
    hoja.appendChild(el('div', 'apn-s-grab'));
    var head = el('div', 'apn-s-head'); head.appendChild(el('div', 'apn-s-title', etiquetaDe(sel)));
    var cx = el('button', 'apn-s-close', 'Cerrar'); cx.type = 'button'; cx.onclick = cerrar; head.appendChild(cx);
    hoja.appendChild(head);

    var lista = el('div', 'apn-s-list'), input = null;
    if (opts.length > 12) {
      var bs = el('div', 'apn-s-search'); input = el('input'); input.type = 'search'; input.placeholder = 'Buscar…'; input.autocomplete = 'off';
      bs.appendChild(input); hoja.appendChild(bs);
    }
    hoja.appendChild(lista);

    var filas = opts.map(function (o) {
      var txt = o.textContent.replace(/\s+/g, ' ').trim();
      var r = el('div', 'apn-o' + (o.selected ? ' sel' : '') + (!o.value ? ' ph' : '') + (o.disabled ? ' off' : ''));
      r.appendChild(el('span', null, txt || '\u00a0'));
      r.addEventListener('click', function () {
        if (o.disabled) return;
        selValDesc.set.call(sel, o.value); sincronizar(sel);
        sel.dispatchEvent(new Event('input', { bubbles: true }));
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        cerrar();
      });
      r._t = norm(txt); lista.appendChild(r); return r;
    });
    var vacio = el('div', 'apn-s-empty', 'Sin resultados'); vacio.style.display = 'none'; lista.appendChild(vacio);
    if (input) input.addEventListener('input', function () {
      var q = norm(input.value.trim()), n = 0;
      filas.forEach(function (r) { var ok = !q || r._t.indexOf(q) !== -1; r.style.display = ok ? '' : 'none'; if (ok) n++; });
      vacio.style.display = n ? 'none' : '';
    });

    back.appendChild(hoja); document.body.appendChild(back);
    back.addEventListener('click', function (e) { if (e.target === back) cerrar(); });
    var tecla = function (e) { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } };
    document.addEventListener('keydown', tecla, true);
    abierto = { back: back, btn: sel._apnBtn, tecla: tecla };
    requestAnimationFrame(function () {
      back.classList.add('on');
      var s = lista.querySelector('.apn-o.sel'); if (s) lista.scrollTop = Math.max(0, s.offsetTop - lista.clientHeight / 2 + s.clientHeight / 2);
      if (input && window.matchMedia && window.matchMedia('(hover:hover)').matches) input.focus({ preventScroll: true });
    });
  }

  function todos(raiz) { Array.prototype.forEach.call((raiz || document).querySelectorAll('select'), mejorar); }
  function resincronizar() { Array.prototype.forEach.call(document.querySelectorAll('select'), function (s) { if (s._apnBtn) sincronizar(s); }); }

  function iniciar() {
    var st = document.createElement('style'); st.id = 'apn-ui-css'; st.textContent = CSS; document.head.appendChild(st);
    todos();
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) { if (n.tagName === 'SELECT') mejorar(n); else todos(n); } }); });
    }).observe(document.body, { childList: true, subtree: true });
    // form.reset() cambia los select sin avisar
    document.addEventListener('reset', function () { setTimeout(resincronizar, 0); }, true);
    // tocar la etiqueta de un select abre su selector
    document.addEventListener('click', function (e) {
      var l = e.target.closest && e.target.closest('label[for]'); if (!l) return;
      var s = document.getElementById(l.getAttribute('for'));
      if (s && s._apnBtn) { e.preventDefault(); abrir(s); }
    });
  }

  g.APNUI = { mejorar: mejorar, refrescar: resincronizar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})(window);
