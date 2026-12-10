/*
  ESCALA MINISTÉRIO VIP — arquivo de dados
  ----------------------------------------
  Este é o único arquivo que você precisa editar todo mês.
  - config: nome da igreja, líderes e WhatsApp (só números, com 55 + DDD).
  - funcoes: cada vaga e a cor. "Recepção" tem 4 vagas (recepcao1 a recepcao4)
    e "Estacionamento" tem 1; todas as vagas de recepção usam o mesmo checklist.
  - equipe: nomes de quem serve.
  - avisos: recados fixos que aparecem na aba Avisos.
  - meses: a escala de cada mês. A chave é "AAAA-MM".
    "horario" é o horário em que a equipe deve CHEGAR.
    Sem horário definido? Deixe horario: "" e o site mostra "horário a definir".
    Em cada culto, "equipe" liga a vaga (a chave de "funcoes") à pessoa.
    "obs" é um recado opcional do dia. "semEscala: true" marca um dia sem escala (não conta como furo).
*/
window.ESCALA = {
  config: {
    igreja: "Sara Itajaí",
    ministerio: "Escala Ministério VIP",
    lideres: [
      // Opcional. Preencha com o líder do VIP para o WhatsApp de troca ir direto para ele. WhatsApp só com números: 55 + DDD + número, ex.: "5547999990000"
      { nome: "", whatsapp: "" }
    ],
    // WhatsApp da liderança para o botão "Avisar a liderança" (55 + DDD + número, só números)
    liderancaWhatsapp: "5547988698452",
    exemplo: false,

    funcoesObrigatorias: [],

    // Supabase: cole aqui a Project URL e a chave anon/publishable (Supabase → Project Settings → API).
    // Enquanto estiver vazio, o site funciona sem banco (checklist salvo só no celular, troca pelo WhatsApp).
    supabase: { url: "https://pbkvkswhrmjumlyexhhe.supabase.co", anonKey: "sb_publishable_NyU_7O2O-bu_NgImV09_tA_2GWSVa0_" }
  },

  // Texto da aba Funções (uma vez por função, na ordem que aparece no site)
  guia: {
    "Recepção": [
      "Apresentar-se para o Head do Culto e perguntar se tem algo em que pode ajudar.",
      "Colocar as bandeiras para a rua.",
      "30 min antes de começar o culto, pegar as placas no Base e ir para a porta de entrada (no culto de domingo - 4 pessoas - 2 ficam na porta interna e 2 na porta externa).",
      "Recepcionar as pessoas com alegria e cordialidade.",
      "Após o terceiro louvor, os dois da porta externa podem ir para dentro do salão.",
      "Os que ficarem na porta interna, auxiliar na colocação de cadeiras e direcionar as pessoas que chegam para as cadeiras vazias.",
      "Ao fim do culto, guardar as bandeiras."
    ],
    "Estacionamento": [
      "Pegar o colete no Base.",
      "Auxiliar os motoristas ao manobrarem os carros.",
      "Cuidar dos carros no estacionamento.",
      "Em dias de chuva, auxiliar as famílias com guarda-chuva."
    ]
  },

  funcoes: {
    recepcao1: { nome: "Recepção", cor: 1, descricao: "Recebe com carinho quem chega à igreja. Servir também é adorar." },
    recepcao2: { nome: "Recepção", cor: 1, descricao: "Recebe com carinho quem chega à igreja. Servir também é adorar." },
    recepcao3: { nome: "Recepção", cor: 1, descricao: "Recebe com carinho quem chega à igreja. Servir também é adorar." },
    recepcao4: { nome: "Recepção", cor: 1, descricao: "Recebe com carinho quem chega à igreja. Servir também é adorar." },
    estacionamento: {
      nome: "Estacionamento",
      cor: 3,
      descricao: "Organiza a entrada e a saída dos carros e ajuda quem chega a estacionar com segurança."
    }
  },

  // WhatsApp de cada pessoa (55 + DDD + número). Usado no botão "Solicitação de troca".
  contatos: {
    "Alice Arceno": "5547999696178",
    "Ana Claudia": "5547984470507",
    "Ana Paula": "5547984679946",
    "Júnior": "5547999535701",
    "Édson": "5547996633611",
    "Gabriel V": "5547992515783",
    "Guilherme": "5547996727957",
    "Gustavo Nunes": "5547996143896",
    "João Arceno": "5547997714440",
    "João Victor": "5547996222779",
    "Julia Baptista": "5547992267355",
    "Lary": "5547997736720",
    "Luana": "5547997012656",
    "Lucas da Silva": "5547996134909",
    "Matheus": "5547997793865",
    "Marcelo": "5547999419744",
    "Marcos": "5547991591373",
    "Maria Letícia": "5547996752153",
    "Mario": "5547996570012",
    "Nathali": "5547999907241",
    "Núbia": "5547992530902",
    "Pietra": "5547992898275",
    "Rafa": "5547996756931",
    "Raissa": "5547997955093",
    "Rick": "5547988748783",
    "Samara": "5547996214011",
    "Samuel": "5547997442047",
    "Sarah": "5547997303789",
    "Thaís da Silva": "5547996989851",
    "Vitor Alves": "5547996924960"
  },

  // Nome da aba de respostas na planilha (usado quando o link não traz a aba).
  abaRespostas: "Respostas ao formulário 1",

  // Equipes que servem em cada culto de domingo (usado na Simulação de escala).
  equipesDomingo: {
    manha: ["RDA", "Rocha", "Escolhidos", "3:16"],
    noite: ["Atos", "Fortis", "Revival", "Danilo & Mayara"]
  },

  // Sexo de cada pessoa: "M" ou "F". Só quem é "M" entra no Estacionamento. CONFIRA e ajuste.
  sexo: {
    "Alice Arceno": "F", "Ana Claudia": "F", "Ana Paula": "F", "Édson": "M", "Gabriel V": "M", "Guilherme": "M",
    "Gustavo Nunes": "M", "João Arceno": "M", "João Victor": "M", "Julia Baptista": "F", "Júnior": "M", "Lary": "F",
    "Luana": "F", "Lucas da Silva": "M", "Marcelo": "M", "Marcos": "M", "Maria Letícia": "F", "Mario": "M",
    "Matheus": "M", "Nathali": "F", "Núbia": "F", "Pietra": "F", "Rafa": "M", "Raissa": "F", "Rick": "M",
    "Samara": "F", "Samuel": "M", "Sarah": "F", "Thaís da Silva": "F", "Vitor Alves": "M"
  },

  equipe: [
    "Alice Arceno", "Ana Claudia", "Ana Paula", "Édson", "Gabriel V", "Guilherme", "Gustavo Nunes", "João Arceno",
    "João Victor", "Julia Baptista", "Júnior", "Lary", "Luana", "Lucas da Silva", "Marcelo", "Marcos", "Maria Letícia",
    "Mario", "Matheus", "Nathali", "Núbia", "Pietra", "Raissa", "Rafa", "Rick", "Samara", "Samuel", "Sarah", "Thaís da Silva", "Vitor Alves"
  ],

    avisos: [
    "O voluntário que por algum motivo estiver impossibilitado de servir no dia em que for escalado deve providenciar alguém para substituição. Em caso de troca, comunique a liderança com antecedência através da plataforma.",
    "EVITE ATRASOS. Chegue com antecedência, no horário de chegada que aparece na escala.",
    "Obrigatório uso da CAMISA DO VOLUNTARIADO, CALÇA E SAPATO FECHADO.",
    "Dúvidas entrar em contato com a liderança."
  ],

  versiculoAvisos: {
    texto: "“Tudo o que fizerem, façam de todo o coração, como para o Senhor.”",
    ref: "Colossenses 3:23"
  },

  // Tema de cada mês: cores, imagem do cabeçalho e PDF da escala completa.
  temas: {
    "2026-12": { vinho: "#4a0d12", topo: ["#2e0709", "#6b1118"], ouro: "#e8b84a",
                 rodape: "Chegue com antecedência. Em caso de troca, comunique a equipe. Nosso serviço faz a diferença. Juntos por algo maior.",
                 versiculo: "“Tudo o que fizerem, façam de todo o coração, como para o Senhor.” Colossenses 3:23" },
    "2027-01": { vinho: "#2b3a28", topo: ["#1a2418", "#586d4f"], ouro: "#e8b84a",
                 imagem: "cabecalho-janeiro-2027.jpg",
                 rodape: "O voluntário que por algum motivo estiver impossibilitado de servir no dia em que for escalado deve providenciar alguém para substituição.",
                 versiculo: "“Apesar disso, esta certeza eu tenho: viverei até ver a bondade do Senhor na terra.” Salmos 27:13" }
  },

  meses: {
    "2026-12": [
      { data: "2026-12-05", horario: "18:00", culto: "Arena Jovem",            equipe: { recepcao1: "Vitor Alves", recepcao2: "Sarah" } },
      { data: "2026-12-06", horario: "18:00", culto: "Culto da Família",       equipe: { recepcao1: "João Victor", recepcao2: "Nathali", recepcao3: "Ana Paula", recepcao4: "Ana Claudia", estacionamento: "Rafa" } },
      { data: "2026-12-08", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: { recepcao1: "Samuel", recepcao2: "Marcos" } },
      { data: "2026-12-12", horario: "18:00", culto: "Arena Jovem",            equipe: { recepcao1: "João Victor", recepcao2: "Maria Letícia" } },
      { data: "2026-12-13", horario: "18:00", culto: "Culto da Família",       equipe: { recepcao1: "Samara", recepcao2: "Matheus", recepcao3: "Thaís da Silva", recepcao4: "Raissa", estacionamento: "Gustavo Nunes" } },
      { data: "2026-12-15", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: { recepcao1: "Rick", recepcao2: "Matheus" } },
      { data: "2026-12-19", horario: "18:00", culto: "Mega Célula BC",         equipe: {}, semEscala: true, obs: "Sem escala de recepção neste dia." },
      { data: "2026-12-20", horario: "18:00", culto: "Espetáculo de Natal",       equipe: { recepcao1: "Nathali", recepcao2: "Alice Arceno", recepcao3: "Júnior", recepcao4: "Samara", estacionamento: "Gabriel V" } },
      { data: "2026-12-22", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: { recepcao1: "Ana Paula", recepcao2: "Ana Claudia" } },
      { data: "2026-12-26", horario: "18:00", culto: "Arena Jovem",            equipe: { recepcao1: "Vitor Alves", recepcao2: "Luana" } },
      { data: "2026-12-27", horario: "18:00", culto: "Culto da Família",       equipe: { recepcao1: "Thaís da Silva", recepcao2: "Lucas da Silva", recepcao3: "João Arceno", recepcao4: "Julia Baptista", estacionamento: "Édson" } },
      { data: "2026-12-29", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: { recepcao1: "Lary", recepcao2: "Lucas da Silva" } },
      { data: "2026-12-31", horario: "09:00", culto: "Culto de Ano Novo",      obs: "O culto começa às 10h.", equipe: { recepcao1: "Nathali", recepcao2: "Maria Letícia", recepcao3: "Gabriel V", recepcao4: "Julia Baptista", estacionamento: "Mario" } }
    ],
    "2027-01": [
      { data: "2027-01-01", horario: "18:30", culto: "12 Dias para 12 Meses", equipe: {} },
      { data: "2027-01-02", horario: "18:30", culto: "12 Dias para 12 Meses", equipe: {} },
      { data: "2027-01-03", horario: "18:30", culto: "12 Dias para 12 Meses", equipe: {} },
      { data: "2027-01-04", horario: "18:30", culto: "12 Dias para 12 Meses", equipe: {} },
      { data: "2027-01-05", horario: "18:30", culto: "12 Dias para 12 Meses", equipe: {} },
      { data: "2027-01-06", horario: "18:30", culto: "12 Dias para 12 Meses", equipe: {} },
      { data: "2027-01-07", horario: "18:30", culto: "12 Dias para 12 Meses", equipe: {} },
      { data: "2027-01-08", horario: "", culto: "Celebrações Proféticas em BC", equipe: {}, semEscala: true, obs: "Sem escala de recepção neste dia." },
      { data: "2027-01-09", horario: "", culto: "Celebrações Proféticas em BC", equipe: {}, semEscala: true, obs: "Sem escala de recepção neste dia." },
      { data: "2027-01-10", horario: "18:30", culto: "12 Dias para 12 Meses", equipe: {} },
      { data: "2027-01-11", horario: "18:30", culto: "12 Dias para 12 Meses", equipe: {} },
      { data: "2027-01-12", horario: "18:30", culto: "12 Dias para 12 Meses", equipe: {} },
      { data: "2027-01-16", horario: "18:00", culto: "Arena Jovem", equipe: {} },
      { data: "2027-01-17", horario: "09:00", culto: "Culto da Família – Manhã", equipe: {}, obs: "Culto às 10h." },
      { data: "2027-01-17", horario: "18:30", culto: "Culto da Família – Noite", equipe: {}, obs: "Culto às 19h30." },
      { data: "2027-01-19", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: {} },
      { data: "2027-01-23", horario: "18:00", culto: "Arena Jovem", equipe: {} },
      { data: "2027-01-24", horario: "09:00", culto: "Culto da Família – Manhã", equipe: {}, obs: "Culto às 10h." },
      { data: "2027-01-24", horario: "18:30", culto: "Culto da Família – Noite", equipe: {}, obs: "Culto às 19h30." },
      { data: "2027-01-26", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: {} },
      { data: "2027-01-30", horario: "18:00", culto: "Arena Jovem", equipe: {} },
      { data: "2027-01-31", horario: "09:00", culto: "Culto da Família – Manhã", equipe: {}, obs: "Culto às 10h." },
      { data: "2027-01-31", horario: "18:30", culto: "Culto da Família – Noite", equipe: {}, obs: "Culto às 19h30." }
    ]
  }
};
