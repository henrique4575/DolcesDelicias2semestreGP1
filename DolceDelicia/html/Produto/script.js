const CHAVE = "carrinho_pizzaria";
const PRODUTO_IMAGEM_PADRAO = "../../html/global/imgGlobal/Fatia de pizza.png";

function lerCarrinho() {
    try { return JSON.parse(localStorage.getItem(CHAVE)) || []; }
    catch (erro) { return []; }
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

function atualizarBotoesProdutos() {
    const carrinho = lerCarrinho();
    document.querySelectorAll(".cardP").forEach(function (card) {
        const id = card?.dataset.id || card?.querySelector(".nomeproduto")?.textContent.trim();
        const produto = carrinho.find(item => item.id === id);
        const count = card.querySelector(".product-quantity-value");
        const decrease = card.querySelector('[data-product-action="decrease"]');
        if (count) count.textContent = String(produto ? produto.quantidade : 0);
        if (decrease) decrease.disabled = !produto || produto.quantidade <= 0;
    });
}

window.atualizarBotoesProdutos = atualizarBotoesProdutos;
window.addEventListener("storage", atualizarBotoesProdutos);

document.addEventListener("click", function (evento) {
    const botao = evento.target.closest(".cardP [data-product-action]");
    if (!botao) return;

    const card = botao.closest(".cardP");
    const nome = card.querySelector(".nomeproduto").textContent.trim();
    const imagem = card.querySelector(".imagemprodutos")?.getAttribute("src") || PRODUTO_IMAGEM_PADRAO;
    const preco = Number(card.dataset.preco || card.querySelector(".preco").textContent.replace("R$", "").replace(",", ".").trim());
    const id = card.dataset.id || nome;
    const carrinho = lerCarrinho();
    const index = carrinho.findIndex(item => item.id === id);
    const produto = index >= 0 ? carrinho[index] : null;

    if (botao.dataset.productAction === "increase") {
        if (produto) produto.quantidade++;
        else carrinho.push({ id, nome, preco, imagem, quantidade: 1 });
    } else if (produto) {
        produto.quantidade--;
        if (produto.quantidade <= 0) carrinho.splice(index, 1);
    }

    salvarCarrinho(carrinho);
    atualizarBotoesProdutos();
    if (botao.dataset.productAction === "increase") {
        animar(botao, "animar-botao");
        animar(document.querySelector(".cart-img"), "animar-carrinho");
        const itemAtualizado = carrinho.find(item => item.id === id);
        window.dispatchEvent(new CustomEvent("dolce:produto-adicionado", { detail: { nome, quantidade: itemAtualizado.quantidade } }));
    }
    window.dispatchEvent(new CustomEvent("dolce:carrinho-atualizado"));
});
