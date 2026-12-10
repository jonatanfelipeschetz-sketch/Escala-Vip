# Escala Ministério VIP — Sara Itajaí


## Arquivos

- `index.html`: o site (não precisa mexer).
- `escala.js`: a escala do mês e as configurações. É o arquivo que você edita.
- `logo-branca.png`: logo da Sara.
- `supabase.sql`: cria o banco de dados no Supabase (roda uma vez só).


---

## Parte 1: criar o banco no Supabase (uma vez só, uns 10 minutos)

1. Entre em **supabase.com**, crie uma conta gratuita e clique em **New project**.
   - Nome: `escala-vip`
   - Região: **South America (São Paulo)**
   - Crie uma senha do banco e guarde (não vai precisar dela no site).
2. Abra o arquivo `supabase.sql` e troque os dois e-mails de exemplo pelos e-mails reais dos líderes do VIP.
3. No Supabase, vá em **SQL Editor → New query**, cole todo o conteúdo do `supabase.sql` e clique em **Run**. Deve aparecer "Success".
4. Vá em **Authentication → Users → Add user → Create new user** e crie um usuário para cada líder, com os mesmos e-mails do passo 2 e uma senha para cada. Marque **Auto Confirm User**.
5. Vá em **Authentication → Sign In / Providers** (em algumas versões, **Providers → Email**) e desligue **Allow new users to sign up**. Assim ninguém cria conta por conta própria.
   (Mesmo que alguém crie, só os e-mails da tabela de líderes entram na área do líder.)
6. Vá em **Project Settings → API** (ou **API Keys**) e copie:
   - **Project URL** (algo como `https://abcd1234.supabase.co`)
   - a chave **anon public** (ou **publishable**). Não use a chave `service_role`/`secret`.
7. No `escala.js`, cole os dois valores:

```js
supabase: { url: "https://abcd1234.supabase.co", anonKey: "cole-a-chave-aqui" }
```

A chave anon pode ficar no site: quem protege os dados são as regras de acesso criadas pelo `supabase.sql`.

Observação: no plano gratuito, o Supabase pausa projetos que ficam muitos dias sem nenhum acesso. Com a equipe usando toda semana isso não deve acontecer; se acontecer, é só entrar no painel e clicar em **Restore**.

## Parte 2: publicar na Vercel

**Recomendado (mesmo link para sempre, atualiza sozinho):**

1. Crie um repositório no GitHub e envie todos os arquivos desta pasta.
2. Na Vercel: **Add New → Project →** escolha o repositório **→ Deploy**.
3. Para mudar a escala, edite o `escala.js` direto no GitHub (ícone de lápis) e salve. A Vercel publica em menos de um minuto.

**Rápido (para testar):** arraste esta pasta em **vercel.com/drop**. Cada novo envio pode gerar um link diferente.

---

## Como atualizar a escala todo mês

No `escala.js`, em `meses`, crie o mês novo com a chave `"AAAA-MM"`:

```js
"2027-01": [
  { data: "2027-01-03", horario: "18:30", culto: "Culto da Família",
    equipe: { fotografo: "Elisson", storymaker: "Nubia" } }
]
```

- `horario` é o horário de **chegada** da equipe. Sem horário definido, deixe `horario: ""`.
- Pode deixar os meses antigos no arquivo.
- As trocas aprovadas na área do líder aparecem sozinhas no site, por cima do que está no `escala.js`.

## O que cada pessoa vê

- **Minha escala:** a pessoa escolhe o nome e vê só os dias dela, com:
  - **Adicionar à agenda:** abre o Calendário do iPhone ou o app de agenda do Android, com lembrete 2 horas antes.
  - **Pedir troca:** motivo e quem topou cobrir. O pedido vai para a área do líder.

## Área do líder (aprovação de trocas)

Precisa do Supabase ligado (Parte 1 acima).

1. No Supabase, vá em **Authentication → Users → Add user → Create new user**. Crie um usuário (e-mail e senha) para cada líder e marque **Auto Confirm User**. O e-mail precisa ser o mesmo que está no `supabase.sql`.
2. No site, abra a aba **Área do líder** e entre com esse e-mail e senha.
3. Quando alguém toca em **Solicitação de troca** ou **Avisar a liderança**, o pedido aparece aqui. Escolha quem vai cobrir e toque em **Aprovar** ou **Recusar**.
4. Ao aprovar, a troca já vale na escala do site e aparecem dois botões para avisar, pelo WhatsApp, quem pediu a troca e quem vai cobrir.

## Simulação de escala

Na Área do líder, aba **Simulação de escala**: gera uma escala aleatória do mês aberto usando as respostas importadas em **Disponibilidades**.

- Máximo de dias por pessoa (padrão 2), nunca em data indisponível e nunca em dois cultos no mesmo dia.
- Domingo de manhã e à noite seguem as equipes definidas em `equipesDomingo` no `escala.js`.
- Estacionamento só para quem está como "M" em `sexo` no `escala.js`. Confira essa lista.
- **Publicar na escala principal** grava no Supabase e a escala passa a valer no site para todos. **Remover escala publicada** volta ao que está no `escala.js`.
- Precisa rodar o `supabase.sql` atualizado (tabela `escala_publicada`).
