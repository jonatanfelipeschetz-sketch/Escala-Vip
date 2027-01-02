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
  function versiculo(){
    const hoje = trechoHoje(), dia = num(iso(new Date()));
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
    const faltam = ordem().filter(i => !lidos.has(i)), versos = faltam.reduce((s, i) => s + caps[i].v, 0);
    const hoje = num(iso(new Date())), dias = Math.max(0, num(plano.fim) - Math.max(hoje, num(plano.ini)) + 1);
    const porDia = dias ? Math.ceil(faltam.length / dias) : 0, pct = Math.floor((caps.length - faltam.length) / caps.length * 100);
    const meta = !faltam.length ? 'Você concluiu a Bíblia inteira. Glória a Deus! 🎉'
      : !dias ? 'O prazo terminou. Escolha novas datas: o que já foi lido continua marcado.'
      : `Para terminar até ${br(plano.fim)}: <b>${porDia} ${porDia === 1 ? 'capítulo' : 'capítulos'}</b> (cerca de ${Math.ceil(versos / dias)} versículos) por dia, em ${dias} dias.`;
    el('plResumo').innerHTML = `<div class="pl-barra"><span style="width:${pct}%"></span></div>
      <p><b>${pct}%</b> lido · faltam <b>${faltam.length}</b> capítulos e <b>${versos.toLocaleString('pt-BR')}</b> versículos</p><p>${meta}</p>`;
    el('plProx').innerHTML = faltam.slice(0, porDia || 3).slice(0, 40).map(i => caixa(i, nomeCap(i))).join('');
    const livros = [...new Set(ordem().map(i => caps[i].l))];
    el('plLivros').innerHTML = livros.map(l => {
      const q = B.qtd[l].length, n = B.qtd[l].filter((_, c) => lidos.has(ini[l] + c)).length;
      return `<div class="pl-livro"><button type="button" data-livro="${l}" aria-expanded="${aberto === l}"><b>${B.nomes[l]}</b><span>${n}/${q}${n === q ? ' ✓' : ''}</span></button>
        ${aberto === l ? `<div class="pl-grade">${Array.from({ length: q }, (_, c) => caixa(ini[l] + c, c + 1)).join('')}</div>
        <button type="button" class="btn" data-todos="${l}">${n === q ? 'Desmarcar livro' : 'Marcar livro inteiro'}</button>` : ''}</div>`;
    }).join('');
  }
  function form(){
    el('plTipo').value = plano.tipo; el('plOrdem').value = plano.ordem; el('plIni').value = plano.ini; el('plFim').value = plano.fim;
    el('plFim').disabled = plano.tipo !== 'p';
  }
  function muda(){
    const tipo = el('plTipo').value, i = el('plIni').value || iso(new Date());
    const f = tipo === 'p' ? el('plFim').value : fim(i, Number(tipo));
    el('plMsg').textContent = '';
    if (!f || f < i){ el('plFim').disabled = false; el('plMsg').textContent = 'A data final precisa ser depois da inicial.'; return; }
    plano = { tipo, ini: i, fim: f, ordem: el('plOrdem').value };
    grava('vip:plano', plano); form(); render(); versiculo();
  }
  function marca(ids, sim){ ids.forEach(i => sim ? lidos.add(i) : lidos.delete(i)); grava('vip:lidos', [...lidos]); render(); }

  ['plTipo', 'plOrdem', 'plIni', 'plFim'].forEach(id => el(id).addEventListener('change', muda));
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
