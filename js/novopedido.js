const gradeProdutos = document.getElementById("grade-produtos-pedido");
const campoBusca = document.getElementById("campo-busca");
const botaoLimparBusca = document.getElementById("limpar-busca");

const listaItens = document.getElementById("lista-itens");
const valorTotalEl = document.getElementById("valor-total");
const formularioPedido = document.getElementById("form-pedido");
const campoCliente = document.getElementById("nome-cliente");
const campoMesa = document.getElementById("numero-mesa");
const campoObservacoes = document.getElementById("observacoes");

let carrinho = [];

// 1. Renderiza os produtos disponíveis na grade
function mostrarProdutosDisponiveis(filtro = "") {
    const produtos = obterProdutos();
    gradeProdutos.innerHTML = "";

    const filtrados = produtos.filter((p) =>
        p.nome.toLowerCase().includes(filtro.toLowerCase())
    );

    if (filtrados.length === 0) {
        gradeProdutos.innerHTML = "<p>Nenhum produto encontrado.</p>";
        return;
    }

    filtrados.forEach((produto) => {
        const card = document.createElement("div");
        card.classList.add("produto-card", "card-pedido");

        if (produto.imagem) {
            const imagem = document.createElement("img");
            imagem.src = produto.imagem;
            imagem.alt = produto.nome;
            imagem.classList.add("imagem-produto");
            card.appendChild(imagem);
        }

        const info = document.createElement("div");
        info.classList.add("card-info");

        const nome = document.createElement("h3");
        nome.textContent = produto.nome;

        const preco = document.createElement("p");
        preco.textContent = moeda(Number(produto.preco));

        info.append(nome, preco);

        const botaoAdd = document.createElement("button");
        botaoAdd.textContent = "+";
        botaoAdd.type = "button";
        botaoAdd.classList.add("botao-mais");
        botaoAdd.addEventListener("click", () => adicionarAoPedido(produto));

        card.append(info, botaoAdd);
        gradeProdutos.appendChild(card);
    });
}

// 2. Filtro de busca em tempo real
campoBusca.addEventListener("input", (e) => {
    mostrarProdutosDisponiveis(e.target.value);
});

botaoLimparBusca.addEventListener("click", () => {
    campoBusca.value = "";
    mostrarProdutosDisponiveis();
});

// 3. Adiciona ou incrementa item no resumo do pedido
function adicionarAoPedido(produto) {
    const itemExistente = carrinho.find(
        (item) => String(item.id) === String(produto.id)
    );

    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        carrinho.push({
            id: produto.id,
            nome: produto.nome,
            preco: Number(produto.preco),
            quantidade: 1
        });
    }

    atualizarResumoPedido();
}

// 4. Remove item do resumo do pedido
function removerDoPedido(id) {
    carrinho = carrinho.filter((item) => String(item.id) !== String(id));
    atualizarResumoPedido();
}

// 5. Atualiza a lista lateral e o valor total
function atualizarResumoPedido() {
    listaItens.innerHTML = "";

    if (carrinho.length === 0) {
        listaItens.innerHTML = '<p class="aviso-vazio">Nenhum item adicionado.</p>';
        valorTotalEl.textContent = moeda(0);
        return;
    }

    let total = 0;

    carrinho.forEach((item) => {
        const subtotal = item.preco * item.quantidade;
        total += subtotal;

        const linha = document.createElement("div");
        linha.classList.add("item-selecionado");

        const textoItem = document.createElement("span");
        textoItem.textContent = `${item.quantidade}x ${item.nome}`;

        const precoItem = document.createElement("span");
        precoItem.textContent = moeda(subtotal);

        const botaoRemover = document.createElement("button");
        botaoRemover.textContent = "🗑️";
        botaoRemover.type = "button";
        botaoRemover.classList.add("botao-remover-item");
        botaoRemover.addEventListener("click", () => removerDoPedido(item.id));

        linha.append(textoItem, precoItem, botaoRemover);
        listaItens.appendChild(linha);
    });

    valorTotalEl.textContent = moeda(total);
}

// 6. Finaliza e salva o pedido
formularioPedido.addEventListener("submit", (evento) => {
    evento.preventDefault();

    if (carrinho.length === 0) {
        alert("Adicione pelo menos um produto ao pedido.");
        return;
    }

    const totalPedido = carrinho.reduce(
        (soma, item) => soma + item.preco * item.quantidade,
        0
    );

    const novoPedido = {
        id: Date.now(),
        cliente: campoCliente.value.trim(),
        mesa: campoMesa.value.trim(),
        itens: carrinho,
        observacoes: campoObservacoes.value.trim(),
        total: totalPedido,
        status: "Pendente",
        data: new Date().toISOString()
    };

    // Salva no localStorage (ajuste a chave se já usar uma função global)
    const pedidosSalvos = JSON.parse(localStorage.getItem("pedidos")) || [];
    pedidosSalvos.push(novoPedido);
    localStorage.setItem("pedidos", JSON.stringify(pedidosSalvos));

    alert("Pedido enviado com sucesso!");

    // Limpa a tela para o próximo pedido
    carrinho = [];
    formularioPedido.reset();
    atualizarResumoPedido();
});

// Inicializa a grade
mostrarProdutosDisponiveis();
