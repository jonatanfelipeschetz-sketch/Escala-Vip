/*
  MESES EXTRAS — carregado depois do escala.js.
  Para um mês novo, copie o bloco de "2027-02" (tema + lista de cultos) e troque a chave (AAAA-MM).
  Assim você nunca precisa mexer no escala.js (onde ficam a URL e a chave do Supabase).
*/
(function(){
  const E = window.ESCALA; if (!E) return;
  E.temas = E.temas || {}; E.meses = E.meses || {};

  // Dezembro/26 — 20/12 passa a ter 2 cultos (18h e 20h), chegada 1h antes.
  // O culto das 20h tem 1 vaga "a definir": ela aparece como pendência na Área do Líder (aba Trocas).
  (function(){
    const dez = E.meses["2026-12"]; if (!dez) return;
    const c18 = dez.find(c => c.data === "2026-12-20" && c.horario === "18:00");
    if (c18){ c18.horario = "17:00"; c18.culto = "Espetáculo de Natal – 18h"; c18.obs = "Culto às 18h."; }
    if (!dez.some(c => c.data === "2026-12-20" && c.horario === "19:00")){
      dez.push({ data: "2026-12-20", horario: "19:00", culto: "Espetáculo de Natal – 20h", obs: "Culto às 20h.",
        equipe: { recepcao1: "Samara", recepcao2: "Maria Letícia", recepcao3: "Nathali", estacionamento: "Gabriel V" },
        vagas: ["recepcao4"] });
    }
  })();

  // Dezembro/26 — 29/12: não haverá culto.
  (function(){
    const dez = E.meses["2026-12"]; if (!dez) return;
    const i = dez.findIndex(c => c.data === "2026-12-29");
    const novo = { data: "2026-12-29", horario: "", culto: "Não haverá culto", equipe: {}, semEscala: true };
    if (i >= 0) dez[i] = novo; else dez.push(novo);
  })();

  // Janeiro/27 — 10/01: a Equipe 3:16 serve a recepção (conta como escalada).
  // "fixa: true" impede que a simulação ou uma escala publicada troque essa equipe.
  (function(){
    const c = (E.meses["2027-01"] || []).find(c => c.data === "2027-01-10");
    if (c){ c.equipe = { recepcao1: "Equipe 3:16" }; c.fixa = true; }
  })();

  // Fevereiro/27 — paleta: azul #2351e7, vermelho #e53338, cinza #dddddd
  E.temas["2027-02"] = {
    vinho: "#1d3fb8", topo: ["#0b1d6e", "#2351e7"], ouro: "#dddddd", tinta: "#0e1f66",
    fundo: "fundo-fevereiro-2027.jpg",
    imagem: "cabecalho-fevereiro-2027.jpg",
    rodape: "Eis-me aqui. Envia-me. Usa-me.",
    versiculo: "“Então disse eu: Eis-me aqui, envia-me a mim.” Isaías 6:8"
  };

  E.meses["2027-02"] = [
    { data: "2027-02-02", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: {} },
    { data: "2027-02-06", horario: "18:00", culto: "Arena Jovem", equipe: {} },
    { data: "2027-02-07", horario: "09:00", culto: "Culto da Família – Manhã", equipe: {}, obs: "Culto às 10h." },
    { data: "2027-02-07", horario: "18:30", culto: "Culto da Família – Noite", equipe: {}, obs: "Culto às 19h30." },
    { data: "2027-02-09", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: {} },
    { data: "2027-02-13", horario: "18:00", culto: "Arena Jovem", equipe: {} },
    { data: "2027-02-14", horario: "09:00", culto: "Culto da Família – Manhã", equipe: {}, obs: "Culto às 10h." },
    { data: "2027-02-14", horario: "18:30", culto: "Culto da Família – Noite", equipe: {}, obs: "Culto às 19h30." },
    { data: "2027-02-16", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: {} },
    { data: "2027-02-20", horario: "18:00", culto: "Arena Jovem", equipe: {} },
    { data: "2027-02-21", horario: "09:00", culto: "Culto da Família – Manhã", equipe: {}, obs: "Culto às 10h." },
    { data: "2027-02-21", horario: "18:30", culto: "Culto da Família – Noite", equipe: {}, obs: "Culto às 19h30." },
    { data: "2027-02-23", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: {} },
    { data: "2027-02-27", horario: "18:00", culto: "Arena Jovem", equipe: {} },
    { data: "2027-02-28", horario: "09:00", culto: "Culto da Família – Manhã", equipe: {}, obs: "Culto às 10h." },
    { data: "2027-02-28", horario: "18:30", culto: "Culto da Família – Noite", equipe: {}, obs: "Culto às 19h30." }
  ];
})();
