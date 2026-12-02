const CHAVE = "carrinho_pizzaria";
const area = document.querySelector(".lista-carrinho");
const totalTexto = document.getElementById("valorfinal");
const linkWhatsapp = document.getElementById("whatsapp-order");

function lerCarrinho() {
    try {
        const carrinho = JSON.parse(localStorage.getItem(CHAVE));
        return Array.isArray(carrinho) ? carrinho : [];
    } catch (erro) { return []; }
}

function salvarCarrinho(carrinho) {
    localStorage.setItem(CHAVE, JSON.stringify(carrinho));
    window.dispatchEvent(new CustomEvent("dolce:carrinho-atualizado"));
}

function formatar(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function elemento(tag, classe, texto) {
    const node = document.createElement(tag);
    if (classe) node.className = classe;
    if (texto !== undefined) node.textContent = texto;
    return node;
}

function criarItem(produto, posicao) {
    const card = elemento("article", "cart-line");
    card.dataset.posicao = String(posicao);

    const imagem = elemento("img", "cart-line-image");
    imagem.src = produto.imagem || "../../html/global/imgGlobal/Fatia de pizza.png";
    imagem.alt = produto.nome || "Produto";
    imagem.loading = "lazy";
    imagem.onerror = function () {
        this.onerror = null;
        this.src = "../../html/global/imgGlobal/Fatia de pizza.png";
    };

    const info = elemento("div", "cart-line-info");
    info.append(elemento("h2", "cart-line-name", produto.nome || "Produto"));
    info.append(elemento("p", "cart-line-unit", formatar(produto.preco) + " por unidade"));
    info.append(elemento("p", "cart-line-subtotal", "Subtotal: " + formatar(produto.preco * produto.quantidade)));

    const actions = elemento("div", "cart-line-actions");
    const quantity = elemento("div", "quantity-control");
    const minus = elemento("button", "", "−");
    minus.type = "button";
    minus.dataset.acao = "diminuir";
    minus.setAttribute("aria-label", "Diminuir quantidade");
    minus.disabled = produto.quantidade <= 1;
    const count = elemento("span", "quantity-value", String(produto.quantidade));
    count.setAttribute("aria-live", "polite");
    const plus = elemento("button", "", "+");
    plus.type = "button";
    plus.dataset.acao = "aumentar";
    plus.setAttribute("aria-label", "Aumentar quantidade");
    quantity.append(minus, count, plus);

    const remove = elemento("button", "remove-item", "Remover");
    remove.type = "button";
    remove.dataset.acao = "remover";
    actions.append(quantity, remove);
    card.append(imagem, info, actions);
    return card;
}

function atualizarWhatsapp(carrinho, total) {
    if (!carrinho.length) {
        linkWhatsapp.removeAttribute("href");
        linkWhatsapp.setAttribute("aria-disabled", "true");
        linkWhatsapp.setAttribute("tabindex", "-1");
        return;
    }

    let mensagem = "Olá, bom dia! Gostaria de pedir:\n";
    carrinho.forEach(function (produto) {
        mensagem += `- ${produto.quantidade}x ${produto.nome}\n`;
    });
    mensagem += `\nValor final: ${formatar(total)}.`;

    linkWhatsapp.href = "https://wa.me/5545998064748?text=" + encodeURIComponent(mensagem);
    linkWhatsapp.removeAttribute("aria-disabled");
    linkWhatsapp.removeAttribute("tabindex");
}

function mostrarCarrinho() {
    if (!area || !totalTexto || !linkWhatsapp) return;
    const carrinho = lerCarrinho();
    let total = 0;
    area.replaceChildren();

    if (!carrinho.length) {
        area.append(elemento("p", "empty-cart", "Seu carrinho está vazio. Escolha uma delícia na página de produtos!"));
    }

    carrinho.forEach(function (produto, posicao) {
        produto.quantidade = Math.max(1, Number(produto.quantidade) || 1);
        produto.preco = Math.max(0, Number(produto.preco) || 0);
        total += produto.preco * produto.quantidade;
        area.append(criarItem(produto, posicao));
    });

    totalTexto.textContent = formatar(total);
    atualizarWhatsapp(carrinho, total);
}

area?.addEventListener("click", function (evento) {
    const botao = evento.target.closest("button[data-acao]");
    if (!botao) return;
    const card = botao.closest(".cart-line");
    const posicao = Number(card?.dataset.posicao);
    const carrinho = lerCarrinho();
    if (!Number.isInteger(posicao) || !carrinho[posicao]) return;

    if (botao.dataset.acao === "aumentar") carrinho[posicao].quantidade++;
    else if (botao.dataset.acao === "diminuir" && carrinho[posicao].quantidade > 1) carrinho[posicao].quantidade--;
    else if (botao.dataset.acao === "remover") carrinho.splice(posicao, 1);

    salvarCarrinho(carrinho);
    mostrarCarrinho();
});

window.addEventListener("storage", mostrarCarrinho);
mostrarCarrinho();
