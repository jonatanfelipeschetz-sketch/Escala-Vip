// Plano de leitura e versículo do dia. O progresso fica só neste navegador.
(function(){
  const B = window.BIBLIA, el = id => document.getElementById(id);
  const caps = []; B.qtd.forEach((q, l) => q.forEach((v, c) => caps.push({ l, c: c + 1, v })));
  const ini = []; caps.reduce((_, x, i) => (x.c === 1 && (ini[x.l] = i), 0), 0);
  // Ordem cronológica aproximada: livro:capítulos
  const CRONO = '0:1-11 17 0:12-50 1 2 3 4 5 6 7 8 18:1-72 9 12 18:73-150 10:1-11 19 20 21 10:12-22 11:1-14 28 31 29 27 22:1-39 32 11:15-23 22:40-66 33 35 23 34 11:24-25 30 24 25 26 13 14:1-6 36 37 16 14:7-10 15 38 39 40 41 42 43:1-14 58 47 43:15-18 51 52 43:19 45 46 44 43:20-28 48 49 50 56 53 55 59 57 54 60 64 61 62 63 65';
  const crono = CRONO.split(' ').flatMap(t => {
    const [l, f] = t.split(':'), [a, b] = f ? f.split('-').map(Number) : [1, B.qtd[l].length];
    return Array.from({ length: (b || a) - a + 1 }, (_, k) => ini[l] + a - 1 + k);
  });
  const normal = caps.map((_, i) => i);
  const le = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch(e){ return d; } };
  const grava = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const num = s => Math.round(Date.parse(s + 'T00:00:00Z') / 864e5);
  const br = s => s.split('-').reverse().join('/');
  const fim = (inicio, meses) => { const [a, m, d] = inicio.split('-').map(Number); return iso(new Date(a, m - 1 + meses, d - 1)); };
  const ano = new Date().getFullYear();
  let plano = le('vip:plano', { tipo: '12', ini: `${ano}-01-01`, fim: `${ano}-12-31`, ordem: 'normal' });
  const lidos = new Set(le('vip:lidos', []));
  let aberto = -1;
  const ordem = () => plano.ordem === 'crono' ? crono : normal;
  const nomeCap = i => `${B.nomes[caps[i].l]} ${caps[i].c}`;
  // Trecho que o plano reserva para hoje (não muda ao marcar leitura)
  function trechoHoje(){
    const total = num(plano.fim) - num(plano.ini) + 1, d = Math.max(0, Math.min(total - 1, num(iso(new Date())) - num(plano.ini)));
    const a = Math.floor(d * caps.length / total), b = Math.max(a + 1, Math.floor((d + 1) * caps.length / total));
    return ordem().slice(a, b);
  }

  const TEMAS = [
    [/amor|ama/i, 'O amor de Deus vem primeiro. Deixe que ele molde o jeito como você trata alguém hoje.'],
    [/fé|confi/i, 'Fé é confiar antes de ver o resultado. O que você precisa entregar a Deus hoje?'],
    [/paz|temas/i, 'A presença de Deus acalma o coração. Leve a Ele aquilo que está tirando sua paz.'],
    [/alegr|louv/i, 'Louvar muda o foco do problema para quem Deus é. Separe um momento para agradecer.'],
    [/força|fortale/i, 'Você não precisa dar conta de tudo sozinho. Peça a Deus força para o próximo passo.'],
    [/perdo|misericórdia|graça/i, 'A graça alcança onde o mérito não chega. Receba e também ofereça perdão.'],
    [/sabedoria/i, 'Sabedoria começa ouvindo a Deus. Antes de decidir algo hoje, pare e ore.'],
    [/./, 'Leia o capítulo inteiro e pergunte: o que isto revela sobre Deus e o que Ele me convida a fazer?']
  ];
  // Leitura do dia: definida na primeira visita do dia; os capítulos marcados continuam na lista
  function listaHoje(){
    const data = iso(new Date()), chave = [data, plano.ini, plano.fim, plano.ordem].join('|');
    const salvo = le('vip:hoje', null);
    if (salvo && salvo.chave === chave) return salvo.ids;
    const faltam = ordem().filter(i => !lidos.has(i)), dias = diasRestantes();
    const ids = data < plano.ini || !dias ? [] : faltam.slice(0, Math.ceil(faltam.length / dias));
    grava('vip:hoje', { chave, ids });
    return ids;
  }
  const diasRestantes = () => Math.max(0, num(plano.fim) - Math.max(num(iso(new Date())), num(plano.ini)) + 1);
  function versiculo(){
    const doDia = listaHoje(), hoje = doDia.length ? doDia : trechoHoje(), dia = num(iso(new Date()));
    let lista = hoje.flatMap(i => (B.v[i] || []).map(v => [i, v]));
    const destaque = lista.filter(x => x[1][2]); // versículos de encorajamento têm prioridade
    if (destaque.length) lista = destaque;
    const [i, [n, texto]] = lista[dia % lista.length];
    el('vdTexto').textContent = texto;
    el('vdRef').textContent = `${nomeCap(i)}:${n} · Bíblia Livre`;
    el('vdRefl').textContent = TEMAS.find(t => t[0].test(texto))[1];
    el('vdHoje').textContent = `Leitura de hoje no seu plano: ${resumo(hoje)}.`;
  }
  function resumo(lista){
    const g = [];
    lista.forEach(i => { const u = g[g.length - 1], x = caps[i]; if (u && u.l === x.l && u.b === x.c - 1) u.b = x.c; else g.push({ l: x.l, a: x.c, b: x.c }); });
    return g.map(x => `${B.nomes[x.l]} ${x.a}${x.b > x.a ? '–' + x.b : ''}`).join(', ');
  }

  const caixa = (i, rotulo) => `<label class="pl-c"><input type="checkbox" data-cap="${i}"${lidos.has(i) ? ' checked' : ''}> ${rotulo}</label>`;
  function render(){
    const faltam = ordem().filter(i => !lidos.has(i)), versos = faltam.reduce((s, i) => s + caps[i].v, 0), dias = diasRestantes();
    const pct = (Math.floor((caps.length - faltam.length) / caps.length * 1000) / 10).toLocaleString('pt-BR');
    const porDia = n => dias ? Math.ceil(n / dias).toLocaleString('pt-BR') : '–';
    const cartao = (n, t) => `<div class="pl-num"><b>${n}</b><span>${t}</span></div>`;
    el('plResumo').innerHTML = `<p>De ${br(plano.ini)} a ${br(plano.fim)}, ${plano.ordem === 'crono' ? 'ordem cronológica' : 'ordem da Bíblia'}.</p>
      <div class="pl-barra"><span style="width:${(caps.length - faltam.length) / caps.length * 100}%"></span></div>
      <p><b>${pct}%</b> concluído</p>
      <div class="pl-nums">${cartao(faltam.length.toLocaleString('pt-BR'), 'capítulos faltam')}${cartao(versos.toLocaleString('pt-BR'), 'versículos faltam')}${cartao(porDia(faltam.length), 'capítulos por dia')}${cartao(porDia(versos), 'versículos por dia')}</div>
      <p class="muted">${!faltam.length ? 'Você concluiu a Bíblia inteira. Glória a Deus! 🎉' : dias ? `${dias} dias até o prazo.` : 'O prazo terminou. Crie um novo plano: o que já foi lido continua marcado.'}</p>`;
    const hoje = listaHoje();
    el('plProx').innerHTML = hoje.length ? hoje.map(i => caixa(i, `${nomeCap(i)} <small class="muted">(${caps[i].v} vers.)</small>`)).join('')
      : `<p class="muted">${iso(new Date()) < plano.ini ? `Seu plano começa em ${br(plano.ini)}.` : 'Nada para hoje.'}</p>`;
    el('plLivros').innerHTML = [...new Set(ordem().map(i => caps[i].l))].map(l => {
      const q = B.qtd[l].length, n = B.qtd[l].filter((_, c) => lidos.has(ini[l] + c)).length;
      return `<div class="pl-livro"><button type="button" data-livro="${l}" aria-expanded="${aberto === l}">${aberto === l ? '▼' : '▶'} <b>${B.nomes[l]}</b> <span class="muted">${n}/${q}${n === q ? ' ✓' : ''}</span></button>
        ${aberto === l ? `<div class="pl-grade">${Array.from({ length: q }, (_, c) => caixa(ini[l] + c, c + 1)).join('')}</div>
        <button type="button" class="btn" data-todos="${l}">${n === q ? 'Desmarcar livro' : 'Marcar livro inteiro'}</button>` : ''}</div>`;
    }).join('');
  }
  function form(){
    el('plTipo').value = plano.tipo; el('plOrdem').value = plano.ordem; el('plIni').value = plano.ini; el('plFim').value = plano.fim;
    ajusta();
  }
  const ajusta = () => { el('plFimL').hidden = el('plTipo').value !== 'p'; };
  function muda(){
    const tipo = el('plTipo').value, i = el('plIni').value || iso(new Date());
    const f = tipo === 'p' ? el('plFim').value : fim(i, Number(tipo));
    el('plMsg').textContent = '';
    if (!f || f < i){ el('plMsg').textContent = 'A data final precisa ser depois da inicial.'; return; }
    plano = { tipo, ini: i, fim: f, ordem: el('plOrdem').value };
    grava('vip:plano', plano); form(); render(); versiculo();
    el('plCriar').open = false;
  }
  function marca(ids, sim){ ids.forEach(i => sim ? lidos.add(i) : lidos.delete(i)); grava('vip:lidos', [...lidos]); render(); }

  el('plTipo').addEventListener('change', ajusta);
  el('plComecar').addEventListener('click', muda);
  el('plCriar').open = !le('vip:plano', null);

  /* Leitura de livros (só neste navegador) */
  let livros = le('vip:livros', []);
  const txt = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const concluido = x => !!x.data && x.data <= iso(new Date());
  function renderLivros(){
    const feitos = livros.filter(concluido), paginas = feitos.reduce((s, x) => s + x.paginas, 0);
    const cartao = (n, t) => `<div class="pl-num"><b>${n.toLocaleString('pt-BR')}</b><span>${t}</span></div>`;
    el('lvResumo').innerHTML = cartao(feitos.length, 'livros concluídos') + cartao(paginas, 'páginas lidas') + cartao(livros.length - feitos.length, 'em leitura');
    const item = x => `<div class="lv"><div><b>${txt(x.nome)}</b><br>${txt(x.autor)}<br><span class="muted">${x.paginas} páginas${concluido(x) ? ' · concluído em ' + br(x.data) : ''}</span></div>
      <span>${concluido(x) ? '' : `<button type="button" class="btn" data-concluilivro="${x.id}">Concluir hoje</button> `}<button type="button" class="btn" data-apagalivro="${x.id}" aria-label="Apagar ${txt(x.nome)}">Apagar</button></span></div>`;
    const lendo = livros.filter(x => !concluido(x));
    let html = lendo.length ? `<h4 class="lv-cat">Em leitura (${lendo.length})</h4>` + lendo.map(item).join('') : '';
    if (feitos.length) html += `<h4 class="lv-cat">Lidos (${feitos.length})</h4>` + porMes(feitos).map(([m, l]) => `<h5 class="lv-mes">${nomeMesAno(m)} · ${resumoDe(l)}</h5>` + l.map(item).join('')).join('');
    el('lvLista').innerHTML = html || '<p class="muted">Nenhum livro registrado ainda.</p>';
    // opções do relatório: tudo, cada ano e cada mês com livros concluídos
    const sel = el('lvPeriodo'), atual = sel.value, meses = porMes(feitos).map(g => g[0]);
    sel.innerHTML = '<option value="">Tudo</option>' + [...new Set(meses.map(m => m.slice(0, 4)))].map(a => `<option value="${a}">Ano de ${a}</option>`).join('') + meses.map(m => `<option value="${m}">${nomeMesAno(m)}</option>`).join('');
    sel.value = [...sel.options].some(o => o.value === atual) ? atual : '';
  }
  const MES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const nomeMesAno = m => `${MES[Number(m.slice(5)) - 1]} de ${m.slice(0, 4)}`;
  const resumoDe = l => `${l.length} ${l.length === 1 ? 'livro' : 'livros'}, ${l.reduce((s, x) => s + x.paginas, 0).toLocaleString('pt-BR')} páginas`;
  function porMes(lista){
    const g = new Map();
    [...lista].sort((a, b) => b.data.localeCompare(a.data)).forEach(x => { const m = x.data.slice(0, 7); if (!g.has(m)) g.set(m, []); g.get(m).push(x); });
    return [...g];
  }

  /* Relatório em JPEG. É desenhado na hora do toque, para o iPhone permitir o compartilhamento */
  const logo = new Image(); logo.src = 'logo-branca.png';
  function desenhaRelatorio(periodo){
    const feitos = livros.filter(x => concluido(x) && x.data.startsWith(periodo)), lendo = periodo ? [] : livros.filter(x => !concluido(x));
    const linhas = [];
    let usados = 0;
    const livro = x => { if (usados++ < 60) linhas.push({ x }); };
    if (lendo.length){ linhas.push({ t: 'Em leitura' }); lendo.forEach(livro); }
    porMes(feitos).forEach(([m, l]) => { if (usados < 60){ linhas.push({ t: nomeMesAno(m) }); l.forEach(livro); } });
    if (usados > 60) linhas.push({ t: `e mais ${usados - 60} livros` });
    const W = 1080, H = Math.max(1350, 520 + linhas.reduce((s, l) => s + (l.x ? 124 : 80), 0));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), fonte = getComputedStyle(document.body).fontFamily;
    const escreve = (t, x, y, px, peso, cor, max = 960, al = 'left') => {
      c.font = `${peso} ${px}px ${fonte}`; c.fillStyle = cor; c.textAlign = al;
      let s = String(t); while (c.measureText(s).width > max && s.length > 4) s = s.slice(0, -2) + '…';
      c.fillText(s, x, y);
    };
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2e0709'); g.addColorStop(1, '#6b1118');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (logo.complete && logo.naturalWidth) c.drawImage(logo, 60, 56, 64 * logo.naturalWidth / logo.naturalHeight, 64);
    escreve('MINHA LEITURA', 1020, 104, 40, 800, '#e8b84a', 600, 'right');
    escreve(periodo.length === 7 ? nomeMesAno(periodo) : periodo ? `Ano de ${periodo}` : 'Todos os livros', 60, 220, 64, 800, '#fff');
    const pags = feitos.reduce((s, x) => s + x.paginas, 0);
    [[feitos.length, 'livros lidos'], [pags.toLocaleString('pt-BR'), 'páginas lidas']].forEach(([n, t], i) => {
      const x = 60 + i * 490; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x, 260, 470, 160);
      escreve(n, x + 235, 340, 64, 800, '#e8b84a', 440, 'center'); escreve(t, x + 235, 390, 30, 500, '#fff', 440, 'center');
    });
    let y = 500;
    linhas.forEach(l => {
      if (l.t){ escreve(l.t, 60, y + 30, 36, 800, '#e8b84a'); y += 80; return; }
      escreve(l.x.nome, 60, y + 20, 38, 700, '#fff');
      escreve(`${l.x.autor} · ${l.x.paginas} páginas${concluido(l.x) ? ' · ' + br(l.x.data) : ''}`, 60, y + 66, 28, 400, '#f0d9d9');
      y += 124;
    });
    return cv;
  }
  el('lvRel').addEventListener('click', async () => {
    const periodo = el('lvPeriodo').value, msg = el('lvRelMsg');
    if (!livros.length){ msg.textContent = 'Registre um livro antes de gerar o relatório.'; return; }
    const bin = atob(desenhaRelatorio(periodo).toDataURL('image/jpeg', .92).split(',')[1]);
    const blob = new Blob([Uint8Array.from(bin, ch => ch.charCodeAt(0))], { type: 'image/jpeg' });
    const nome = `Minha-leitura${periodo ? '-' + periodo : ''}.jpg`, arquivo = new File([blob], nome, { type: 'image/jpeg' });
    msg.textContent = '';
    try { if (navigator.canShare && navigator.canShare({ files: [arquivo] })){ await navigator.share({ files: [arquivo] }); return; } }
    catch(e){ if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
    msg.textContent = 'Imagem baixada.';
  });
  function salvaLivros(){
    try { localStorage.setItem('vip:livros', JSON.stringify(livros)); return true; } catch(e){ return false; }
  }
  el('lvSalvar').addEventListener('click', () => {
    const nome = el('lvNome').value.trim(), autor = el('lvAutor').value.trim(), paginas = Math.floor(Number(el('lvPag').value)), data = el('lvData').value;
    if (!nome || !autor || !(paginas > 0)){ el('lvMsg').textContent = 'Preencha o nome, o autor e as páginas.'; return; }
    livros.push({ id: Date.now(), nome, autor, paginas, data });
    el('lvMsg').textContent = salvaLivros() ? `“${nome}” salvo.` : 'Este navegador não permitiu salvar.';
    el('lvNome').value = el('lvAutor').value = el('lvPag').value = el('lvData').value = '';
    renderLivros();
  });
  el('lvLista').addEventListener('click', e => {
    const c = e.target.closest('[data-concluilivro]'), lido = c && livros.find(l => String(l.id) === c.dataset.concluilivro);
    if (lido){ lido.data = iso(new Date()); salvaLivros(); renderLivros(); return; }
    const b = e.target.closest('[data-apagalivro]'), x = b && livros.find(l => String(l.id) === b.dataset.apagalivro);
    if (x && confirm(`Apagar “${x.nome}”?`)){ livros = livros.filter(l => l !== x); salvaLivros(); renderLivros(); }
  });
  renderLivros();
  el('v-plano').addEventListener('change', e => { const i = e.target.dataset.cap; if (i !== undefined) marca([Number(i)], e.target.checked); });
  el('v-plano').addEventListener('click', e => {
    const a = e.target.closest('[data-livro]'), t = e.target.closest('[data-todos]');
    if (a){ const l = Number(a.dataset.livro); aberto = aberto === l ? -1 : l; render(); }
    if (t){ const l = Number(t.dataset.todos), ids = B.qtd[l].map((_, c) => ini[l] + c), sim = !ids.every(i => lidos.has(i));
      if (sim || confirm(`Desmarcar ${B.nomes[l]} inteiro?`)) marca(ids, sim); }
  });
  window.LEITURA = { total: caps.length, unicos: new Set(crono).size, crono: crono.length };
  form(); render(); versiculo();
  document.addEventListener('visibilitychange', () => { if (!document.hidden){ render(); versiculo(); } });
})();
