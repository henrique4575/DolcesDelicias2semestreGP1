(function () {
    "use strict";

    const projectId = "nz1ne818";
    const dataset = "production1";
    const apiVersion = "2025-02-19";
    const apiBase = (window.DOLCE_API_URL || "").replace(/\/$/, "");
    const sessionKey = "dolce_admin_session";
    const main = document.querySelector(".main-content");
    const query = '*[_type == "produto" && ativo != false] | order(unidade asc, nome asc){_id,nome,preco,unidade,descricao,imagemUrl: coalesce(imagem.asset->url, imagemUrl),imagemAssetId: imagem.asset._ref}';
    const queryUrl = `https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${encodeURIComponent(dataset)}?query=${encodeURIComponent(query)}`;
    const adminQuery = '*[_type == "produto"] | order(unidade asc, nome asc){_id,nome,preco,unidade,descricao,imagemUrl: coalesce(imagem.asset->url, imagemUrl),imagemAssetId: imagem.asset._ref}';
    const adminQueryUrl = `https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${encodeURIComponent(dataset)}?query=${encodeURIComponent(adminQuery)}`;
    const defaultImage = "../../html/global/imgGlobal/Fatia de pizza.png";

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function formatPrice(value) {
        return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    function productCard(product) {
        const card = el("article", "cardP");
        card.dataset.id = product._id;
        card.dataset.preco = String(product.preco || 0);
        const image = el("img", "imagemprodutos");
        image.src = product.imagemUrl || defaultImage;
        image.alt = product.nome;
        image.loading = "lazy";
        image.onerror = function () { this.onerror = null; this.src = defaultImage; };
        const name = el("h2", "nomeproduto", product.nome);
        const price = el("div", "preco");
        price.append(el("strong", "", formatPrice(product.preco)));
        const quantity = el("div", "product-quantity");
        const decrease = el("button", "quantity-stepper", "−");
        decrease.type = "button";
        decrease.dataset.productAction = "decrease";
        decrease.setAttribute("aria-label", `Diminuir quantidade de ${product.nome}`);
        const count = el("span", "product-quantity-value", "0");
        count.setAttribute("aria-live", "polite");
        const increase = el("button", "quantity-stepper", "+");
        increase.type = "button";
        increase.dataset.productAction = "increase";
        increase.setAttribute("aria-label", `Adicionar uma unidade de ${product.nome} ao carrinho`);
        quantity.append(decrease, count, increase);
        card.append(image, name);
        if (product.descricao) card.append(el("p", "descricao-produto", product.descricao));
        card.append(price, quantity);
        return card;
    }

    function renderProducts(products) {
        main.replaceChildren();
        if (!products.length) {
            main.append(el("p", "mensagem-produtos", "Ainda não há produtos cadastrados. Entre como administrador para adicionar o primeiro."));
            return;
        }
        const groups = new Map();
        products.forEach(product => {
            const location = product.unidade || "Matriz";
            if (!groups.has(location)) groups.set(location, []);
            groups.get(location).push(product);
        });
        groups.forEach((items, location) => {
            main.append(el("h1", "titulo", location));
            const grid = el("div", "design");
            items.forEach(item => grid.append(productCard(item)));
            main.append(grid);
        });
        window.atualizarBotoesProdutos?.();
        const lastGrid = main.querySelector(".design:last-child");
        if (lastGrid) lastGrid.classList.add("designfotter");
    }

    async function loadProducts() {
        try {
            const response = await fetch(queryUrl, { cache: "no-store" });
            if (!response.ok) throw new Error("Não foi possível ler o catálogo do Sanity.");
            const data = await response.json();
            renderProducts(data.result || []);
        } catch (error) {
            main.replaceChildren(el("p", "mensagem-produtos", "Não foi possível carregar os produtos agora. Confira se o dataset production1 está público e tente novamente."));
            console.error(error);
        }
    }

    function getSession() {
        try { return sessionStorage.getItem(sessionKey) || ""; }
        catch { return ""; }
    }

    function setSession(token) {
        try { if (token) sessionStorage.setItem(sessionKey, token); else sessionStorage.removeItem(sessionKey); }
        catch { /* sessão permanece só nesta página */ }
    }

    function fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
            reader.onerror = () => reject(new Error("Não foi possível ler o arquivo de imagem."));
            reader.readAsDataURL(file);
        });
    }

    async function api(path, options) {
        if (!apiBase) throw new Error("A API segura ainda não foi hospedada e configurada.");
        const headers = Object.assign({ "Content-Type": "application/json" }, options?.headers || {});
        if (getSession()) headers.Authorization = `Bearer ${getSession()}`;
        const response = await fetch(`${apiBase}${path}`, Object.assign({}, options, { headers }));
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Não foi possível concluir a operação.");
        return data;
    }

    function closeDialog(dialog) {
        dialog.remove();
        document.removeEventListener("keydown", onEscape);
        function onEscape() {}
    }

    function showAdmin() {
        const old = document.querySelector(".admin-overlay");
        if (old) old.remove();
        const overlay = el("div", "admin-overlay");
        const panel = el("section", "admin-panel");
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-modal", "true");
        panel.setAttribute("aria-labelledby", "admin-title");
        const header = el("div", "admin-header");
        const title = el("h2", "", "Administração de produtos");
        title.id = "admin-title";
        const close = el("button", "admin-close", "×");
        close.type = "button";
        close.setAttribute("aria-label", "Fechar painel");
        close.addEventListener("click", () => overlay.remove());
        header.append(title, close);
        panel.append(header);
        overlay.append(panel);
        overlay.addEventListener("click", event => { if (event.target === overlay) overlay.remove(); });
        document.addEventListener("keydown", function onEscape(event) {
            if (event.key === "Escape") {
                overlay.remove();
                document.removeEventListener("keydown", onEscape);
            }
        });
        document.body.append(overlay);

        if (!getSession()) renderLogin(panel);
        else renderAdminList(panel);
    }

    function showMessage(container, text, isError) {
        let message = container.querySelector(".admin-message");
        if (!message) {
            message = el("p", "admin-message");
            container.prepend(message);
        }
        message.textContent = text;
        message.classList.toggle("is-error", Boolean(isError));
    }

    function renderLogin(panel) {
        const form = el("form", "admin-form");
        form.append(el("p", "", "Entre com a senha de administrador para gerenciar os produtos."));
        const label = el("label", "", "Senha de administrador");
        const input = el("input", "");
        input.type = "password";
        input.name = "password";
        input.autocomplete = "current-password";
        input.required = true;
        label.append(input);
        const submit = el("button", "admin-primary", "Entrar");
        submit.type = "submit";
        form.append(label, submit);
        form.addEventListener("submit", async event => {
            event.preventDefault();
            submit.disabled = true;
            try {
                const result = await api("/api/login", { method: "POST", body: JSON.stringify({ password: input.value }) });
                setSession(result.token);
                renderAdminList(panel);
            } catch (error) { showMessage(form, error.message, true); }
            finally { submit.disabled = false; }
        });
        panel.append(form);
        input.focus();
    }

    async function renderAdminList(panel) {
        panel.querySelectorAll(".admin-content, .admin-form").forEach(node => node.remove());
        const content = el("div", "admin-content");
        const actions = el("div", "admin-toolbar");
        const add = el("button", "admin-primary", "+ Novo produto");
        add.type = "button";
        add.addEventListener("click", () => renderProductForm(panel));
        const logout = el("button", "admin-secondary", "Sair");
        logout.type = "button";
        logout.addEventListener("click", async () => {
            const logoutRequest = api("/api/logout", { method: "POST" }).catch(() => {});
            setSession("");
            panel.closest(".admin-overlay")?.remove();
            await logoutRequest;
        });
        actions.append(add, logout);
        content.append(actions, el("p", "admin-status", "Carregando produtos…"));
        panel.append(content);
        try {
            const response = await fetch(adminQueryUrl, { cache: "no-store" });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                const apiError = typeof data.error === "string"
                    ? data.error
                    : data.error?.description || data.error?.message || data.message;
                throw new Error(apiError || `Não foi possível atualizar a lista no Sanity (HTTP ${response.status}).`);
            }
            if (data.error) throw new Error(typeof data.error === "string" ? data.error : data.error.description || data.error.message || "O Sanity não conseguiu carregar os produtos.");
            const products = data.result || [];
            content.querySelector(".admin-status").remove();
            if (!products.length) content.append(el("p", "admin-status", "Ainda não há produtos cadastrados."));
            products.forEach(product => {
                const row = el("div", "admin-product-row");
                const details = el("div", "admin-product-details");
                details.append(el("strong", "", product.nome), el("span", "", `${product.unidade || "Matriz"} · ${formatPrice(product.preco)}`));
                const edit = el("button", "admin-secondary", "Editar");
                edit.type = "button";
                edit.addEventListener("click", () => renderProductForm(panel, product));
                const remove = el("button", "admin-danger", "Excluir");
                remove.type = "button";
                remove.addEventListener("click", async () => {
                    if (!window.confirm(`Excluir “${product.nome}”?`)) return;
                    try {
                        await api(`/api/products/${encodeURIComponent(product._id)}`, { method: "DELETE" });
                        renderAdminList(panel);
                        loadProducts();
                    } catch (error) { showMessage(content, error.message, true); }
                });
                row.append(details, edit, remove);
                content.append(row);
            });
        } catch (error) {
            content.querySelector(".admin-status")?.remove();
            showMessage(content, error.message, true);
        }
    }

    function renderProductForm(panel, product) {
        panel.querySelector(".admin-content")?.remove();
        panel.querySelector(".admin-form")?.remove();
        const form = el("form", "admin-form");
        const heading = el("h3", "", product ? "Editar produto" : "Novo produto");
        form.append(heading);
        const fields = [
            ["nome", "Nome do produto", "text", product?.nome || ""],
            ["preco", "Preço (R$)", "number", product?.preco ?? ""],
            ["descricao", "Descrição (opcional)", "text", product?.descricao || ""]
        ];
        fields.forEach(([name, labelText, type, value]) => {
            const label = el("label", "", labelText);
            const input = el("input", "");
            input.name = name;
            input.type = type;
            input.value = value;
            if (name === "preco") { input.min = "0"; input.step = "0.01"; }
            if (name === "nome" || name === "preco") input.required = true;
            label.append(input);
            form.append(label);
        });
        const imageLabel = el("label", "", "Foto do produto (JPG ou PNG, até 5 MB)");
        const imageInput = el("input", "");
        imageInput.type = "file";
        imageInput.name = "imagemArquivo";
        imageInput.accept = "image/jpeg,image/png,.jpg,.jpeg,.png";
        const imagePreview = el("img", "admin-image-preview");
        imagePreview.alt = product?.nome ? `Imagem atual de ${product.nome}` : "Prévia da imagem escolhida";
        imagePreview.hidden = !product?.imagemUrl;
        if (product?.imagemUrl) imagePreview.src = product.imagemUrl;
        const removeImage = el("button", "admin-secondary admin-remove-image", "Remover imagem");
        removeImage.type = "button";
        removeImage.hidden = !product?.imagemUrl;
        const clearImage = el("input", "");
        clearImage.type = "hidden";
        clearImage.name = "removerImagem";
        clearImage.value = "false";
        removeImage.addEventListener("click", () => {
            imageInput.value = "";
            imagePreview.removeAttribute("src");
            imagePreview.hidden = true;
            removeImage.hidden = true;
            imageAssetId.value = "";
            legacyImageUrl.value = "";
            clearImage.value = "true";
        });
        imageInput.addEventListener("change", () => {
            const file = imageInput.files?.[0];
            if (!file) return;
            imagePreview.src = URL.createObjectURL(file);
            imagePreview.hidden = false;
            removeImage.hidden = false;
            clearImage.value = "false";
        });
        imageLabel.append(imageInput);
        const imageAssetId = el("input", "");
        imageAssetId.type = "hidden";
        imageAssetId.name = "imagemAssetId";
        imageAssetId.value = product?.imagemAssetId || "";
        const legacyImageUrl = el("input", "");
        legacyImageUrl.type = "hidden";
        legacyImageUrl.name = "imagemUrl";
        legacyImageUrl.value = product?.imagemAssetId ? "" : (product?.imagemUrl || "");
        form.append(imageLabel, imagePreview, removeImage, clearImage, imageAssetId, legacyImageUrl);
        const locationLabel = el("label", "", "Unidade");
        const select = el("select", "");
        select.name = "unidade";
        ["Matriz", "Biopark", "Funet", "Colégio Semei", "Integral"].forEach(value => {
            const option = el("option", "", value);
            option.value = value;
            option.selected = value === (product?.unidade || "Matriz");
            select.append(option);
        });
        locationLabel.append(select);
        form.append(locationLabel);
        const buttons = el("div", "admin-toolbar");
        const save = el("button", "admin-primary", "Salvar produto");
        save.type = "submit";
        const cancel = el("button", "admin-secondary", "Cancelar");
        cancel.type = "button";
        cancel.addEventListener("click", () => renderAdminList(panel));
        buttons.append(save, cancel);
        form.append(buttons);
        form.addEventListener("submit", async event => {
            event.preventDefault();
            save.disabled = true;
            const formData = new FormData(form);
            const imageFile = formData.get("imagemArquivo");
            formData.delete("imagemArquivo");
            const body = Object.fromEntries(formData.entries());
            body.preco = Number(body.preco);
            try {
                if (imageFile instanceof File && imageFile.size > 0) {
                    if (imageFile.size > 5 * 1024 * 1024) throw new Error("A imagem deve ter no máximo 5 MB.");
                    if (!["image/jpeg", "image/png"].includes(imageFile.type)) throw new Error("Escolha uma imagem JPG ou PNG.");
                    const upload = await api("/api/assets/images", {
                        method: "POST",
                        body: JSON.stringify({ filename: imageFile.name, mimeType: imageFile.type, base64: await fileToBase64(imageFile) })
                    });
                    body.imagemAssetId = upload.assetId;
                    body.imagemUrl = "";
                    body.removerImagem = false;
                }
                await api(product ? `/api/products/${encodeURIComponent(product._id)}` : "/api/products", {
                    method: product ? "PATCH" : "POST", body: JSON.stringify(body)
                });
                await loadProducts();
                renderAdminList(panel);
            } catch (error) { showMessage(form, error.message, true); }
            finally { save.disabled = false; }
        });
        panel.append(form);
        form.querySelector("input")?.focus();
    }

    document.querySelectorAll(".btn-login").forEach(button => button.addEventListener("click", showAdmin));
    if (new URLSearchParams(location.search).get("admin") === "1") showAdmin();
    loadProducts();
})();
