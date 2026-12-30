// Faz o Firebase responder no mesmo formato que o site já usava (from/rpc/auth).
(function(){
  const chave = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const limpa = s => String(s).replace(/\//g, '-');
  const agora = () => new Date().toISOString();
  const PADRAO = { trocas: 'criado_em', pedidos_oracao: 'criado_em', aniversariantes: 'criado_em', escala_publicada: 'publicado_em', cultos_limpos: 'limpo_em' };

  window.criaBanco = function(cfg){
    if (!cfg || !cfg.apiKey || !cfg.projectId || !window.firebase) return null;
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    const db = firebase.firestore(), auth = firebase.auth();

    const idNovo = (t, r) => {
      if (t === 'escala_publicada') return limpa(`${r.culto_data}_${r.culto_horario || ''}_${r.funcao}`);
      if (t === 'cultos_limpos') return limpa(`${r.culto_data}_${r.culto_horario || ''}`);
      if (t === 'aniversariantes') return limpa(r.nome.trim().toLowerCase());
      // um pedido de troca por vaga e pessoa a cada dia (evita duplicados)
      if (t === 'trocas' && !auth.currentUser) return limpa(`${r.culto_data}_${r.culto_horario}_${r.funcao}_${r.pessoa}_${agora().slice(0, 10)}`);
      return db.collection(t).doc().id;
    };
    const paraLinha = (t, d) => {
      const x = d.data();
      if (t === 'lideres') return { ...x, email: d.id }; // vale o ID do documento, como nas regras
      if (t !== 'disponibilidades') return { ...x, id: d.id };
      const resp = x.respostas || {};
      return { nome_chave: d.id, nome: x.nome, equipe: x.equipe, respondido_em: x.respondido_em,
               meses: Object.keys(resp).sort(), datas: Object.values(resp).flat().sort() };
    };
    const porMes = (meses, datas) => Object.fromEntries((meses || []).map(m => [m, (datas || []).filter(d => d.startsWith(m))]));

    function consulta(t){
      let op = 'select', valor, ordem, max; const filtros = [];
      async function executa(){
        const col = db.collection(t);
        if (op === 'insert'){
          const b = db.batch();
          for (const r of [].concat(valor)){
            const linha = { ...r };
            if (PADRAO[t] && !linha[PADRAO[t]]) linha[PADRAO[t]] = agora();
            if (t === 'trocas' && !linha.status) linha.status = 'pendente';
            const ref = col.doc(idNovo(t, linha));
            if (t === 'aniversariantes' && (await ref.get()).exists) return { data: null, error: { code: '23505' } };
            b.set(ref, linha);
          }
          await b.commit();
          return { data: null, error: null };
        }
        let docs;
        const porId = filtros.find(f => f[0] === 'id' || f[0] === 'nome_chave' && f[1] === '==');
        if (porId){ const d = await col.doc(String(porId[2])).get(); docs = d.exists ? [d] : []; }
        else {
          let q = col;
          filtros.filter(f => f[1] === '==').forEach(f => { q = q.where(f[0], '==', f[2]); });
          if (ordem && max && !filtros.length) q = q.orderBy(ordem[0], ordem[1] ? 'asc' : 'desc').limit(max);
          docs = (await q.get()).docs;
        }
        let linhas = docs.map(d => ({ ref: d.ref, r: paraLinha(t, d) })).filter(({ r }) => filtros.every(([c, o, v]) =>
          c === 'id' ? true : o === '==' ? r[c] === v : o === '!=' ? r[c] !== v : o === '>=' ? r[c] >= v : r[c] <= v));
        if (op !== 'select'){
          const b = db.batch();
          linhas.forEach(({ ref }) => {
            if (op === 'delete'){ b.delete(ref); if (t === 'disponibilidades') b.delete(db.collection('listas').doc(ref.id)); }
            else if (t === 'disponibilidades') b.update(ref, { respostas: porMes(valor.meses, valor.datas) });
            else b.update(ref, valor);
          });
          await b.commit();
        }
        if (ordem) linhas.sort((a, b) => String(a.r[ordem[0]]).localeCompare(String(b.r[ordem[0]]), 'pt-BR') * (ordem[1] ? 1 : -1));
        if (max) linhas = linhas.slice(0, max);
        return { data: linhas.map(l => l.r), error: null };
      }
      const f = o => (c, v) => { filtros.push([c, o, v]); return api; };
      const api = {
        select: () => api, eq: f('=='), neq: f('!='), gte: f('>='), lte: f('<='),
        order: (c, o) => { ordem = [c, !o || o.ascending !== false]; return api; },
        limit: n => { max = n; return api; },
        insert: v => { op = 'insert'; valor = v; return api; },
        update: v => { op = 'update'; valor = v; return api; },
        delete: () => { op = 'delete'; return api; },
        then: (ok, falha) => executa().catch(e => ({ data: null, error: e })).then(ok, falha)
      };
      return api;
    }

    async function rpc(nome, p){
      try {
        if (nome === 'listas_indisponibilidade'){
          const l = (await db.collection('listas').get()).docs.map(d => d.data());
          return { data: { nomes: l.map(x => x.nome), equipes: [...new Set(l.map(x => x.equipe))] }, error: null };
        }
        const id = chave(p.p_nome), b = db.batch(), base = { nome: p.p_nome, equipe: p.p_equipe };
        b.set(db.collection('disponibilidades').doc(id), { ...base, respondido_em: agora(), respostas: { [p.p_mes]: p.p_datas } }, { merge: true });
        b.set(db.collection('listas').doc(id), base);
        await b.commit();
        return { data: null, error: null };
      } catch(e){ return { data: null, error: e }; }
    }

    return {
      from: consulta, rpc,
      auth: {
        onAuthStateChange: cb => auth.onAuthStateChanged(u => cb('auth', u ? { user: { email: u.email } } : null)),
        signInWithPassword: ({ email, password }) => auth.signInWithEmailAndPassword(email, password).then(() => ({ error: null }), error => ({ error })),
        signOut: () => auth.signOut()
      }
    };
  };
})();
