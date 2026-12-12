/*
  MESES EXTRAS — carregado depois do escala.js.
  Para um mês novo, copie o bloco de "2027-02" (tema + lista de cultos) e troque a chave (AAAA-MM).
  Assim você nunca precisa mexer no escala.js (onde ficam a URL e a chave do Supabase).
*/
(function(){
  const E = window.ESCALA; if (!E) return;
  E.temas = E.temas || {}; E.meses = E.meses || {};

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
