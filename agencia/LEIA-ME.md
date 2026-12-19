# Site da agência INOVAR.

Página única em `index.html` (CSS e JS embutidos, sem build). Publicado pelo GitHub Pages em:
https://cursosinovardigital.github.io/cursosinovardigital/agencia/

## O que dá para trocar sem mexer no layout

- **Vídeos:** cada cartão da seção "Feito em casa" usa o ID do YouTube em `data-yt`. A abertura do Endurance/Shackleton foi tirada até sair no YouTube; para voltar, copie um cartão, troque o título e o ID.
- **WhatsApp:** variável `WA` no script (hoje 5511919912900). As mensagens prontas ficam nos atributos `data-wa`.

## Robô Ino (assistente)

- Voa pela tela conforme a rolagem, muda de cena (adereço e fala) em cada seção, segue o cursor com os olhos, pisca e dorme depois de 30 s parado.
- Puxa conversa quando percebe dúvida: parado 8 s em Preços ou Dúvidas, rolando para cima e para baixo várias vezes, parado em cima de um preço, abrindo uma pergunta do FAQ, ou indo fechar a aba (computador).
- Ao tocar nele, abre o balão com perguntas prontas e um campo livre. As respostas vêm da lista `KB` no script. Pergunta de preço ou de contratação, ou qualquer coisa fora da base, mostra o botão do WhatsApp com a pergunta já escrita.
- Banco de dados: as respostas vêm da tabela `ino_kb` do Supabase (projeto cursosinovardigital) pela função `ino-chat`, e cada pergunta fica salva em `ino_perguntas`. Para mudar uma resposta, edite a tabela. Se a função falhar, o robô usa a lista `KB` da página.
- IA (opcional, grátis): coloque o segredo `GEMINI_API_KEY` (chave do Google AI Studio) em Edge Functions > Secrets no painel do Supabase. Com ele, o Gemini responde perguntas livres usando só as respostas da tabela.
