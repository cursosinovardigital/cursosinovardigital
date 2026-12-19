# Site da agência INOVAR.

Página única em `index.html` (CSS e JS embutidos, sem build). Publicado pelo GitHub Pages em:
https://cursosinovardigital.github.io/cursosinovardigital/agencia/

## O que dá para trocar sem mexer no layout

- **Vídeos:** na seção "Feito em casa", preencha `data-yt` de cada cartão com o ID do YouTube (11 caracteres). Sem ID, a capa abre o link de `data-href`, se houver.
- **WhatsApp:** variável `WA` no script (hoje 5511919912900). As mensagens prontas ficam nos atributos `data-wa`.

## Robô Ino (assistente)

- Voa pela tela conforme a rolagem, muda de cena (adereço e fala) em cada seção, segue o cursor com os olhos, pisca e dorme depois de 30 s parado.
- Puxa conversa quando percebe dúvida: parado 8 s em Preços ou Dúvidas, rolando para cima e para baixo várias vezes, parado em cima de um preço, abrindo uma pergunta do FAQ, ou indo fechar a aba (computador).
- Ao tocar nele, abre o balão com perguntas prontas e um campo livre. As respostas vêm da lista `KB` no script. Pergunta de preço ou de contratação, ou qualquer coisa fora da base, mostra o botão do WhatsApp com a pergunta já escrita.
- Para usar banco de dados: crie a função `ino-chat` no Supabase e coloque a URL dela em `INO_API`. Se a API falhar ou estiver vazia, o robô usa a lista `KB` da página.
