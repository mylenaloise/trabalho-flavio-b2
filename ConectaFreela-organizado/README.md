# ConectaFreela — versão organizada

## Estrutura
- `index.html`: estrutura da página.
- `style.css`: estilos e regras de responsividade.
- `app.js`: funcionalidades que estavam dentro do HTML.
- `api/[...path].js`: API Node.js executada como função serverless na Vercel.
- `schema.sql`: estrutura inicial do banco PostgreSQL no Neon.

## Executar localmente
1. Instale Node.js.
2. Abra um terminal nesta pasta e execute `npm install`.
3. Instale/execute a Vercel CLI com `npx vercel dev` (ou `npm run dev`).
4. Crie um arquivo `.env` com `DATABASE_URL=sua_string_de_conexao_do_neon` e `SESSION_SECRET=uma_chave_longa_aleatoria_com_pelo_menos_32_caracteres`.
5. Abra o endereço local informado pela Vercel.

## Publicar
1. Envie esta pasta para um repositório GitHub.
2. Importe o repositório em https://vercel.com/.
3. No painel do projeto da Vercel, configure `DATABASE_URL` com a connection string do Neon e `SESSION_SECRET` com uma chave aleatória forte (mínimo recomendado: 32 caracteres).
4. No Neon, abra o SQL Editor e execute o conteúdo de `schema.sql`.
5. Faça um novo deploy. O indicador no canto inferior mostra se a API e o banco responderam.

## Importante — o que já está e o que falta
Nesta etapa, cadastro e login já usam rotas reais da API e persistem usuários no Neon. As senhas são armazenadas com hash bcrypt e a sessão é mantida em cookie HttpOnly assinado. O restante do sistema (perfis completos, solicitações, mensagens, contratações, avaliações, notificações e financeiro) ainda usa o armazenamento local de demonstração e será migrado em etapas seguintes. A recuperação de senha ainda não está integrada. Pagamentos continuam simulados; não há cobrança real configurada.
