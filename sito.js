{
  const $ = i => document.getElementById(i);
  /* ricerca */
  const r = $('ric'), ri = $('ri'), ro = $('ro'), pul = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const trova = () => {
    const w = pul(ri.value).split(/\s+/).filter(Boolean).map(x => x.length > 4 ? x.slice(0, -1) : x);
    const l = w.length ? VOCI.map(v => { const a = pul(v[0]), b = pul(v.join(' ')); return [v, w.every(x => b.includes(x)) ? w.reduce((n, x) => n + (a.includes(x) ? 3 : 1), 0) : 0]; }).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 7) : VOCI;
    ro.innerHTML = l.length ? l.map(v => `<a href="${v[2]}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${v[5]}"/></svg><span>${v[0]}<small>${v[1]}</small></span></a>`).join('') : '<p>Nessun risultato. Prova con un’altra parola, oppure chiama il 329 1227728.</p>';
  };
  $('lente').addEventListener('click', () => { ri.value = ''; trova(); r.showModal(); ri.focus(); });
  ri.addEventListener('input', trova); ri.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ro.querySelector('a')?.click(); } });
  $('rx').addEventListener('click', () => r.close()); r.addEventListener('click', e => { if (e.target === r || e.target.closest('a')) r.close(); });
  /* pulsanti in basso: spariscono davanti al modulo */
  const az = $('azioni'), mo = $('modulo'); if (az && mo) new IntersectionObserver(([e]) => az.classList.toggle('via', e.isIntersecting), { rootMargin: '0px 0px -25% 0px' }).observe(mo);
  /* prima e dopo */
  const pd = $('pd'); if (pd) $('pdr').addEventListener('input', e => pd.style.setProperty('--x', e.target.value + '%'));

  /* scheda di un lavoro */
  const d = $('scheda');
  if (d) {
    document.querySelectorAll('.lav').forEach(b => b.addEventListener('click', () => {
      const i = b.querySelector('img');
      $('s-img').src = i.src; $('s-img').alt = i.alt; $('s-tit').textContent = b.querySelector('.t').textContent;
      $('s-voci').replaceChildren(...b.dataset.voci.split('|').map(v => { const l = document.createElement('li'); l.textContent = v; return l; }));
      d.showModal(); d.scrollTop = 0;
    }));
    $('s-chiudi').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
  }
  /* frecce del carosello */
  const c = $('nastro');
  if (c) document.querySelectorAll('[data-va]').forEach(b => b.addEventListener('click', () => c.scrollBy({ left: b.dataset.va * (c.firstElementChild.offsetWidth + 18), behavior: 'smooth' })));
  /* filtro dei lavori */
  const f = document.querySelectorAll('[data-f]');
  f.forEach(b => b.addEventListener('click', () => {
    f.forEach(x => x.setAttribute('aria-pressed', x === b));
    document.querySelectorAll('.griglia .lav').forEach(l => l.hidden = b.dataset.f !== '' && !l.dataset.s.split(' ').includes(b.dataset.f));
  }));

  /* richiesta di preventivo: prepara la mail, la invia il cliente */
  const q = $('modulo');
  if (q) {
    const C = ['nome', 'fono', 'lavoro', 'via', 'testo'], K = 'edil-preventivo';
    try { const b = JSON.parse(sessionStorage.getItem(K) || '{}'); C.forEach(k => { if (b[k]) $(k).value = b[k]; }); } catch (e) {}
    const v = new URLSearchParams(location.hash.slice(1)).keys().next().value;
    const o = v && [...$('lavoro').options].find(x => x.dataset.id === v); if (o) o.selected = true;
    q.addEventListener('input', () => { try { sessionStorage.setItem(K, JSON.stringify(Object.fromEntries(C.map(k => [k, $(k).value])))); } catch (e) {} });
    q.addEventListener('submit', e => {
      e.preventDefault();
      const [no, fo, la, vi, te] = C.map(k => $(k).value.trim());
      const manca = { nome: !no, fono: fo.replace(/\D/g, '').length < 6, testo: !te && !la };
      for (const k in manca) $(k).setAttribute('aria-invalid', manca[k]);
      const t = { nome: 'il nome', fono: 'un telefono valido', testo: 'il tipo di lavoro o una descrizione' }, x = Object.keys(manca).filter(k => manca[k]);
      if (x.length) { $('err').textContent = 'Manca ' + x.map(k => t[k]).join(', ') + '.'; $(x[0]).focus(); return; }
      $('err').textContent = '';
      const r = ['Buongiorno, vorrei un preventivo.', '', la && 'Lavoro: ' + la, vi && 'Indirizzo: ' + vi, te, '', no, fo].filter((x, i) => x || i === 1 || i === 5).join('\n');
      $('msg').textContent = r;
      $('mail').href = 'mailto:ediltecnicaferrara@gmail.com?subject=' + encodeURIComponent('Richiesta di preventivo' + (la ? ', ' + la : '')) + '&body=' + encodeURIComponent(r.replace(/\n/g, '\r\n'));
      $('nota').textContent = ''; q.hidden = true; $('pronto').hidden = false; $('pronto').focus();
    });
    $('torna').addEventListener('click', () => { $('pronto').hidden = true; q.hidden = false; });
    $('copia').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('msg').textContent); $('nota').textContent = 'Testo copiato.'; }
      catch (e) { getSelection().selectAllChildren($('msg')); $('nota').textContent = 'Il testo è selezionato: copialo a mano.'; }
    });
  }
}
