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
    texto.textContent = "Adicionado";
    animar(botao, "animar-botao");
    animar(document.querySelector(".cart-img"), "animar-carrinho");
});
