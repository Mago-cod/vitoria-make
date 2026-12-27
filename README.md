# Vitória Make — Loja de Maquiagem

Loja virtual em HTML, CSS e JavaScript puro, sem backend.
O cliente monta o carrinho e o pedido é enviado pronto para o WhatsApp da loja,
onde o frete e o pagamento são combinados.

## Como personalizar
Edite apenas **`js/config.js`**:
- `LOJA.whatsapp`: número que recebe os pedidos (somente números, com 55 + DDD).
- `LOJA.instagram`: usuário sem @. Ao preencher, aparecem o botão e a faixa do Instagram.
- `LOJA.modoDemo`: troque para `false` quando os produtos reais estiverem cadastrados.
- `LOJA.pagamentos` e `LOJA.permiteRetirada`: opções do checkout.
- `PRODUTOS`: nome, marca, preço, preço antigo (promoção), cores/tons, foto e estoque.

Os produtos, preços e fotos incluídos são **demonstrativos**. As imagens foram
geradas por IA, não mostram os produtos reais e devem ser trocadas por fotos reais.

## Estrutura
```
index.html
README.md
css/style.css
js/config.js   <- dados da loja e produtos
js/main.js     <- carrinho, checkout e animações
img/           <- fotos
```

## Publicação
Envie todo o conteúdo desta pasta, mantendo a estrutura, para o GitHub Pages ou para o Cloudflare Pages.
O `index.html` precisa ficar na raiz.
