const CHAVE = "carrinho_pizzaria";
const area = document.querySelector(".carrinho-conteudo .design");
const totalTexto = document.getElementById("valorfinal");
const linkWhatsapp = document.getElementById("whatsapp-order");

function lerCarrinho() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE)) || [];
    } catch (erro) {
        return [];
    }
}

function salvarCarrinho(carrinho) {
    localStorage.setItem(CHAVE, JSON.stringify(carrinho));
}

function formatar(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function atualizarWhatsapp(carrinho, total) {
    if (carrinho.length === 0) {
        linkWhatsapp.removeAttribute("href");
        linkWhatsapp.setAttribute("aria-disabled", "true");
        return;
    }

    let mensagem = "Olá, bom dia, tudo bem?\nGostaria de pedir:\n";
    carrinho.forEach(function (produto) {
        mensagem += `- ${produto.quantidade}x ${produto.nome}\n`;
    });
    mensagem += `\nValor final: ${formatar(total)} certo?`;

    linkWhatsapp.href = "https://wa.me/554598064748?text=" + encodeURIComponent(mensagem);
    linkWhatsapp.removeAttribute("aria-disabled");
}

function mostrarCarrinho() {
    const carrinho = lerCarrinho();
    let total = 0;
    let html = "";

    if (carrinho.length === 0) {
        html = "<p>Seu carrinho está vazio. Escolha uma delícia na página de produtos!</p>";
    }

    carrinho.forEach(function (produto, posicao) {
        const subtotal = produto.preco * produto.quantidade;
        total += subtotal;

        html += `
            <div class="cardP">
                <img class="imagemprodutos" src="${produto.imagem}" alt="${produto.nome}">
                <h1 class="nomeproduto">${produto.nome}</h1>
                <div class="preco"><strong>${formatar(subtotal)}</strong></div>
                <div class="adicionar">
                <button data-acao="diminuir" data-posicao="${posicao}">−</button>                    <strong>Quantidade: ${produto.quantidade}</strong>
                    <button data-acao="aumentar" data-posicao="${posicao}">+</button>
                </div>
                <button class="adicionar" data-acao="remover" data-posicao="${posicao}">Remover</button>
            </div>
        `;
    });

    area.innerHTML = html;
    totalTexto.textContent = formatar(total);
    atualizarWhatsapp(carrinho, total);
}

area.addEventListener("click", function (evento) {
    const botao = evento.target.closest("button");
    if (!botao) return;

    const carrinho = lerCarrinho();
    const posicao = Number(botao.dataset.posicao);
    const acao = botao.dataset.acao;

    if (acao === "aumentar") {
        carrinho[posicao].quantidade++;
    } else if (acao === "diminuir" && carrinho[posicao].quantidade > 1) {
        carrinho[posicao].quantidade--;
    } else if (acao === "remover") {
        carrinho.splice(posicao, 1);
    }

    salvarCarrinho(carrinho);
    mostrarCarrinho();
});

mostrarCarrinho();