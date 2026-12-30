const $ = id => document.getElementById(id);
const diz = t => { $('log').textContent += t + '\n'; };
$('ir').onclick = async () => {
  $('ir').disabled = true; $('log').textContent = '';
  try {
    const c = window.ESCALA.config.supabase, sb = supabase.createClient(c.url, c.anonKey), email = $('email').value.trim();
    const login = await sb.auth.signInWithPassword({ email, password: $('s1').value });
    if (login.error) throw new Error('Supabase: ' + login.error.message);
    firebase.initializeApp(window.FIREBASE_CONFIG);
    await firebase.auth().signInWithEmailAndPassword(email, $('s2').value);
    const db = firebase.firestore();
    await db.collection('lideres').doc(email.toLowerCase()).get();
    const limpa = s => String(s).replace(/\//g, '-');
    const ids = {
      trocas: r => 'sb-' + r.id, pedidos_oracao: r => 'sb-' + r.id,
      aniversariantes: r => limpa(r.nome.trim().toLowerCase()),
      escala_publicada: r => limpa(`${r.culto_data}_${r.culto_horario || ''}_${r.funcao}`),
      cultos_limpos: r => limpa(`${r.culto_data}_${r.culto_horario || ''}`),
      disponibilidades: r => r.nome_chave
    };
    for (const [t, id] of Object.entries(ids)){
      const r = await sb.from(t).select('*');
      if (r.error){ diz(`${t}: não copiado (${r.error.message})`); continue; }
      for (const linha of r.data){
        const doc = { ...linha }; delete doc.id;
        if (t !== 'disponibilidades'){ await db.collection(t).doc(id(linha)).set(doc); continue; }
        const datas = linha.datas || [], meses = [...new Set([...(linha.meses || []), ...datas.map(d => d.slice(0, 7))])];
        const base = { nome: linha.nome, equipe: linha.equipe || 'Sem equipe' };
        await db.collection(t).doc(id(linha)).set({ ...base, respondido_em: linha.respondido_em || null,
          respostas: Object.fromEntries(meses.map(m => [m, datas.filter(d => d.startsWith(m))])) });
        await db.collection('listas').doc(id(linha)).set(base);
      }
      diz(`${t}: ${r.data.length} registro(s)`);
    }
    diz('Pronto!');
  } catch(e){ diz('Erro: ' + e.message); }
  $('ir').disabled = false;
};
