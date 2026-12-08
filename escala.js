/*
  ESCALA MINISTÉRIO VIP — arquivo de dados
  ----------------------------------------
  Este é o único arquivo que você precisa editar todo mês.
  - config: nome da igreja, líderes e WhatsApp (só números, com 55 + DDD).
  - funcoes: cada função, o checklist e a cor. "Recepção" tem 4 vagas (recepcao1 a recepcao4)
    e "Estacionamento" tem 1; todas as vagas de recepção usam o mesmo checklist.
  - equipe: nomes de quem serve.
  - avisos: recados fixos que aparecem na aba Avisos.
  - meses: a escala de cada mês. A chave é "AAAA-MM".
    "horario" é o horário em que a equipe deve CHEGAR.
    Sem horário definido? Deixe horario: "" e o site mostra "horário a definir".
    Em cada culto, "equipe" liga a vaga (a chave de "funcoes") à pessoa.
    "obs" é um recado opcional do dia. "semEscala: true" marca um dia sem escala (não conta como furo).
*/
const checklistRecepcao = {
  antes: [
    "Apresentar-se para o Head do Culto e perguntar se tem algo em que pode ajudar",
    "Colocar as bandeiras para a rua",
    "30 min antes de começar o culto, pegar as placas no Base e ir para a porta de entrada (no culto de domingo, 4 pessoas: 2 ficam na porta interna e 2 na porta externa)"
  ],
  durante: [
    "Recepcionar as pessoas com alegria e cordialidade",
    "Após o terceiro louvor, os dois da porta externa podem ir para dentro do salão",
    "Os que ficarem na porta interna: auxiliar na colocação de cadeiras e direcionar as pessoas que chegam para as cadeiras vazias"
  ],
  depois: [
    "Ao fim do culto, guardar as bandeiras"
  ]
};

window.ESCALA = {
  config: {
    igreja: "Sara Itajaí",
    ministerio: "Escala Ministério VIP",
    lideres: [
      // Preencha com os líderes do VIP. WhatsApp só com números: 55 + DDD + número, ex.: "5547999990000"
      { nome: "", whatsapp: "" }
    ],
    exemplo: false,

    // Vagas que precisam ter alguém em todo culto. Se faltar, aparece como furo na área do líder.
    funcoesObrigatorias: ["recepcao1", "recepcao2"],

    // Supabase: cole aqui a Project URL e a chave anon/publishable (Supabase → Project Settings → API).
    // Enquanto estiver vazio, o site funciona sem banco (checklist salvo só no celular, troca pelo WhatsApp).
    supabase: { url: "", anonKey: "" }
  },

  funcoes: {
    recepcao1: { nome: "Recepção", cor: 1, descricao: "Recebe com carinho quem chega à igreja. Servir também é adorar.", checklist: checklistRecepcao },
    recepcao2: { nome: "Recepção", cor: 1, descricao: "Recebe com carinho quem chega à igreja. Servir também é adorar.", checklist: checklistRecepcao },
    recepcao3: { nome: "Recepção", cor: 1, descricao: "Recebe com carinho quem chega à igreja. Servir também é adorar.", checklist: checklistRecepcao },
    recepcao4: { nome: "Recepção", cor: 1, descricao: "Recebe com carinho quem chega à igreja. Servir também é adorar.", checklist: checklistRecepcao },
    estacionamento: {
      nome: "Estacionamento",
      cor: 3,
      descricao: "Organiza a entrada e a saída dos carros e ajuda quem chega a estacionar com segurança.",
      checklist: {
        antes: [],
        durante: [
          "Auxiliar os motoristas ao manobrarem os carros",
          "Cuidar dos carros no estacionamento",
          "Em dias de chuva, auxiliar as famílias com guarda-chuva"
        ],
        depois: []
      }
    }
  },

  equipe: [
    "Alice Arceno", "Ana Claudia", "Ana Paula", "Édson", "Gabriel V", "Gustavo Nunes", "João Arceno",
    "João Victor", "Julia Baptista", "Júnior", "Lary", "Luana", "Lucas da Silva", "Marcos", "Maria Letícia",
    "Mario", "Matheus", "Nathali", "Raissa", "Rafa", "Rick", "Samara", "Samuel", "Sarah", "Thaís da Silva", "Vitor Alves"
  ],

  avisos: [
    "Chegue com antecedência, no horário de chegada que aparece na escala.",
    "Em caso de troca, comunique a equipe e a liderança com antecedência.",
    "Nosso serviço faz a diferença. Juntos por algo maior.",
    "Tudo o que fizerem, façam de todo o coração, como para o Senhor. (Colossenses 3:23)"
  ],

  meses: {
    "2026-12": [
      { data: "2026-12-05", horario: "18:00", culto: "Arena Jovem",            equipe: { recepcao1: "Vitor Alves", recepcao2: "Sarah" } },
      { data: "2026-12-06", horario: "18:00", culto: "Culto da Família",       equipe: { recepcao1: "João Victor", recepcao2: "Nathali", recepcao3: "Ana Paula", recepcao4: "Ana Claudia", estacionamento: "Rafa" } },
      { data: "2026-12-08", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: { recepcao1: "Samuel", recepcao2: "Marcos" } },
      { data: "2026-12-12", horario: "18:00", culto: "Arena Jovem",            equipe: { recepcao1: "João Victor", recepcao2: "Maria Letícia" } },
      { data: "2026-12-13", horario: "18:00", culto: "Culto da Família",       equipe: { recepcao1: "Samara", recepcao2: "Matheus", recepcao3: "Thaís da Silva", recepcao4: "Raissa", estacionamento: "Gustavo Nunes" } },
      { data: "2026-12-15", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: { recepcao1: "Rick", recepcao2: "Matheus" } },
      { data: "2026-12-19", horario: "18:00", culto: "Mega Célula BC",         equipe: {}, semEscala: true, obs: "Sem escala de recepção neste dia." },
      { data: "2026-12-20", horario: "18:00", culto: "Culto da Família",       equipe: { recepcao1: "Nathali", recepcao2: "Alice Arceno", recepcao3: "Júnior", recepcao4: "Samara", estacionamento: "Gabriel V" } },
      { data: "2026-12-22", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: { recepcao1: "Ana Paula", recepcao2: "Ana Claudia" } },
      { data: "2026-12-26", horario: "18:00", culto: "Arena Jovem",            equipe: { recepcao1: "Vitor Alves", recepcao2: "Luana" } },
      { data: "2026-12-27", horario: "18:00", culto: "Culto da Família",       equipe: { recepcao1: "Thaís da Silva", recepcao2: "Lucas da Silva", recepcao3: "João Arceno", recepcao4: "Julia Baptista", estacionamento: "Édson" } },
      { data: "2026-12-29", horario: "18:30", culto: "Culto de Fé & Milagres", equipe: { recepcao1: "Lary", recepcao2: "Lucas da Silva" } },
      { data: "2026-12-31", horario: "09:00", culto: "Culto de Ano Novo",      obs: "O culto começa às 10h.", equipe: { recepcao1: "Nathali", recepcao2: "Maria Letícia", recepcao3: "Gabriel V", recepcao4: "Julia Baptista", estacionamento: "Mario" } }
    ]
  }
};
