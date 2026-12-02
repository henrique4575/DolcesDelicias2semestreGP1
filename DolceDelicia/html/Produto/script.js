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
    document.querySelectorAll(".cardP .adicionar").forEach(function (botao) {
        const card = botao.closest(".cardP");
        const id = card?.dataset.id || card?.querySelector(".nomeproduto")?.textContent.trim();
        const produto = carrinho.find(item => item.id === id);
        const texto = botao.querySelector("strong") || botao;
        texto.textContent = produto ? `Adicionado (${produto.quantidade})` : "+ Adicionar ao carrinho";
    });
}

window.atualizarBotoesProdutos = atualizarBotoesProdutos;
window.addEventListener("storage", atualizarBotoesProdutos);

document.addEventListener("click", function (evento) {
    const botao = evento.target.closest(".cardP .adicionar");
    if (!botao) return;

    const card = botao.closest(".cardP");
    const texto = botao.querySelector("strong") || botao;
    const nome = card.querySelector(".nomeproduto").textContent.trim();
    const imagem = card.querySelector(".imagemprodutos")?.getAttribute("src") || PRODUTO_IMAGEM_PADRAO;
    const preco = Number(card.dataset.preco || card.querySelector(".preco").textContent.replace("R$", "").replace(",", ".").trim());
    const id = card.dataset.id || nome;
    const carrinho = lerCarrinho();
    const produto = carrinho.find(item => item.id === id);

    if (produto) produto.quantidade++;
    else carrinho.push({ id, nome, preco, imagem, quantidade: 1 });

    salvarCarrinho(carrinho);
    const itemAtualizado = carrinho.find(item => item.id === id);
    texto.textContent = `Adicionado (${itemAtualizado.quantidade})`;
    animar(botao, "animar-botao");
    animar(document.querySelector(".cart-img"), "animar-carrinho");
    window.dispatchEvent(new CustomEvent("dolce:carrinho-atualizado"));
    window.dispatchEvent(new CustomEvent("dolce:produto-adicionado", { detail: { nome, quantidade: itemAtualizado.quantidade } }));
});
