const globalScriptUrl = document.currentScript && document.currentScript.src;

document.addEventListener("DOMContentLoaded", function () {
    const currentPage = (document.body.dataset.page || "inicio").trim().toLowerCase();
    const normalizeText = function (value) {
        return value
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "")
            .trim();
    };

    document.querySelectorAll(".nav-link, .drawer-link").forEach(function (link) {
        const pageName = link.dataset.page || link.textContent || "";
        const isCurrentPage = normalizeText(pageName) === normalizeText(currentPage);

        if (isCurrentPage) {
            link.classList.add("active");
        } else {
            link.classList.remove("active");
        }
    });

    const hamburger = document.getElementById("hamburger");
    const drawer = document.getElementById("drawer");
    const overlay = document.getElementById("overlay");
    const drawerClose = document.getElementById("drawerClose");
    const drawerLinks = document.querySelectorAll(".drawer-link");

    function atualizarIndicadorCarrinho() {
        let quantidade = 0;
        try {
            const produtos = JSON.parse(localStorage.getItem("carrinho_pizzaria")) || [];
            quantidade = produtos.reduce(function (total, produto) {
                return total + Math.max(0, Number(produto.quantidade) || 0);
            }, 0);
        } catch (erro) { quantidade = 0; }

        document.querySelectorAll(".cart-icon").forEach(function (link) {
            let indicador = link.querySelector(".cart-count");
            if (!indicador) {
                indicador = document.createElement("span");
                indicador.className = "cart-count";
                link.appendChild(indicador);
            }
            indicador.textContent = quantidade > 99 ? "99+" : String(quantidade);
            indicador.hidden = quantidade === 0;
            link.setAttribute("aria-label", quantidade === 1 ? "Carrinho, 1 item" : "Carrinho, " + quantidade + " itens");
        });
    }

    function mostrarAvisoCarrinho(evento) {
        let aviso = document.querySelector(".cart-toast");
        if (!aviso) {
            aviso = document.createElement("div");
            aviso.className = "cart-toast";
            aviso.setAttribute("role", "status");
            aviso.setAttribute("aria-live", "polite");
            document.body.appendChild(aviso);
        }
        aviso.textContent = (evento.detail && evento.detail.nome ? evento.detail.nome + " adicionado ao carrinho" : "Item adicionado ao carrinho") + ".";
        aviso.classList.add("is-visible");
        window.clearTimeout(mostrarAvisoCarrinho.timer);
        mostrarAvisoCarrinho.timer = window.setTimeout(function () {
            aviso.classList.remove("is-visible");
        }, 2600);
    }

    atualizarIndicadorCarrinho();
    window.addEventListener("dolce:carrinho-atualizado", atualizarIndicadorCarrinho);
    window.addEventListener("storage", atualizarIndicadorCarrinho);
    window.addEventListener("dolce:produto-adicionado", mostrarAvisoCarrinho);

    if (currentPage !== "produtos" && globalScriptUrl) {
        const adminPage = new URL("../../Produto/index.html?admin=1", globalScriptUrl).href;
        document.querySelectorAll(".btn-login").forEach(function (button) {
            button.addEventListener("click", function () {
                window.location.href = adminPage;
            });
        });
    }

    function abrirMenu() {
        if (!drawer || !overlay || !hamburger) return;
        drawer.classList.add("open");
        overlay.classList.add("active");
        hamburger.classList.add("active");
        hamburger.setAttribute("aria-expanded", "true");
        drawer.setAttribute("aria-hidden", "false");
    }

    function fecharMenu() {
        if (!drawer || !overlay || !hamburger) return;
        drawer.classList.remove("open");
        overlay.classList.remove("active");
        hamburger.classList.remove("active");
        hamburger.setAttribute("aria-expanded", "false");
        drawer.setAttribute("aria-hidden", "true");
    }

    if (hamburger) {
        hamburger.addEventListener("click", abrirMenu);
    }

    if (drawerClose) {
        drawerClose.addEventListener("click", fecharMenu);
    }

    if (overlay) {
        overlay.addEventListener("click", fecharMenu);
    }

    drawerLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            fecharMenu();
        });
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            fecharMenu();
        }
    });
});
