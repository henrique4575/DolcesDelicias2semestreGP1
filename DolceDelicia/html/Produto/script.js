const CHAVE = "carrinho_pizzaria";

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

function animar(elemento, classe) {
    if (!elemento) return;

    elemento.classList.remove(classe);
    void elemento.offsetWidth;
    elemento.classList.add(classe);

    elemento.addEventListener("animationend", function () {
        elemento.classList.remove(classe);
    }, { once: true });
}

const cards = document.querySelectorAll(".main-content .cardP");

cards.forEach(function (card) {
    const botao = card.querySelector(".adicionar");
    const texto = botao.querySelector("strong") || botao;

    const nome = card.querySelector(".nomeproduto").textContent.trim();
    const imagem = card.querySelector(".imagemprodutos").getAttribute("src");
    const textoPreco = card.querySelector(".preco").textContent;

    // "R$ 12.50" -> 12.5
    const preco = Number(textoPreco.replace("R$", ""));

    const id = nome;

    if (lerCarrinho().some(function (item) { return item.id === id; })) {
        texto.textContent = "Adicionado";
    }

    botao.addEventListener("click", function () {
        const carrinho = lerCarrinho();
        const produto = carrinho.find(function (item) { return item.id === id; });

        if (produto) {
            produto.quantidade++;
        } else {
            carrinho.push({ id: id, nome: nome, preco: preco, imagem: imagem, quantidade: 1 });
        }

        salvarCarrinho(carrinho);
        texto.textContent = "Adicionado";

        animar(botao, "animar-botao");
        animar(document.querySelector(".cart-img"), "animar-carrinho");
    });
});