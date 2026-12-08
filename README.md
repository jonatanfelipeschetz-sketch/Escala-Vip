# Escala Ministério VIP — Sara Itajaí

Site do Ministério VIP: calendário visual, lista da escala, minha escala, checklists, pedidos de troca e área do líder (líderes do VIP).

## Arquivos

- `index.html`: o site (não precisa mexer).
- `escala.js`: a escala do mês e as configurações. É o arquivo que você edita.
- `logo-branca.png`: logo da Sara.
- `supabase.sql`: cria o banco de dados no Supabase (roda uma vez só).

O site funciona mesmo sem o Supabase: o checklist fica salvo só no celular de cada pessoa e o pedido de troca vai pelo WhatsApp. Com o Supabase ligado, tudo fica salvo no banco e a área do líder passa a funcionar.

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

- **Calendário / Lista:** escala do mês. Tocando no nome, abre o checklist daquela função.
- **Minha escala:** a pessoa escolhe o nome e vê só os dias dela, com:
  - **Abrir checklist**
  - **Adicionar à agenda:** abre o Calendário do iPhone ou o app de agenda do Android, com lembrete 2 horas antes.
  - **Pedir troca:** motivo e quem topou cobrir. O pedido vai para a área do líder.

## Área do líder

Aba **Área do líder**, com login (e-mail e senha criados no passo 4). Mostra o mês selecionado no topo:

- **Furos de escala:** cultos futuros sem alguém numa função obrigatória e trocas pedidas que ainda não têm substituto.
  As funções obrigatórias ficam em `funcoesObrigatorias` no `escala.js` (hoje: recepção 1 e recepção 2).
- **Trocas pendentes:** escolher quem cobre e aprovar, ou recusar.
- **Checklists:** a partir do dia do culto, quem completou, quem fez só uma parte e quem não marcou.
- **Trocas resolvidas:** histórico do mês, com quem aprovou.
