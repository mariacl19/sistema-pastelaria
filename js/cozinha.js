// ===== LISTA DE PEDIDOS (dados de exemplo) =====
let pedidos = [
    {
        numero: 15, mesa: 3, horario: "14:36", status: "Em Preparo", obs: "Sem cebola",
        itens: [
            { nome: "Pastel de Queijo", preco: 12, qtd: 2 },
            { nome: "Caldo de Cana", preco: 7, qtd: 1 }
        ]
    },
    {
        numero: 14, mesa: 1, horario: "14:34", status: "Pronto", obs: "",
        itens: [
            { nome: "Pastel de Carne", preco: 12, qtd: 1 },
            { nome: "Refrigerante", preco: 6, qtd: 1 }
        ]
    },
    {
        numero: 13, mesa: 5, horario: "14:32", status: "Entregue", obs: "",
        itens: [
            { nome: "Pastel Misto", preco: 12, qtd: 2 },
            { nome: "Água", preco: 4, qtd: 1 }
        ]
    },
    {
        numero: 12, mesa: 2, horario: "14:30", status: "Entregue", obs: "",
        itens: [
            { nome: "Pastel de Queijo", preco: 12, qtd: 1 },
            { nome: "Suco de Laranja", preco: 8, qtd: 1 }
        ]
    },
    {
        numero: 11, mesa: 4, horario: "14:28", status: "Pronto", obs: "Bem passado",
        itens: [
            { nome: "Pastel de Frango", preco: 12, qtd: 1 },
            { nome: "Refrigerante", preco: 6, qtd: 1 }
        ]
    }
];

// guarda o numero do pedido que esta aberto
let pedidoAberto = null;


// ===== TROCAR DE TELA =====
function mostrarTela(nome) {
    // esconde todas as telas
    let telas = document.querySelectorAll(".tela");
    for (let i = 0; i < telas.length; i++) {
        telas[i].style.display = "none";
    }

    // tira o destaque de todos os botoes do menu
    let botoes = document.querySelectorAll(".item-menu");
    for (let i = 0; i < botoes.length; i++) {
        botoes[i].classList.remove("ativo");
    }

    // mostra a tela escolhida e destaca o botao
    document.getElementById("tela-" + nome).style.display = "block";
    document.getElementById("btn-" + nome).classList.add("ativo");

    if (nome == "inicio") {
        atualizarInicio();
    }
}


// ===== FUNCOES DE AJUDA =====
function formatarPreco(valor) {
    return "R$ " + valor.toFixed(2).replace(".", ",");
}

function calcularTotal(pedido) {
    let total = 0;
    for (let i = 0; i < pedido.itens.length; i++) {
        total = total + pedido.itens[i].preco * pedido.itens[i].qtd;
    }
    return total;
}

function buscarPedido(numero) {
    for (let i = 0; i < pedidos.length; i++) {
        if (pedidos[i].numero == numero) {
            return pedidos[i];
        }
    }
    return null;
}

// "Em Preparo" vira "Em-Preparo" para usar como classe no CSS
function classeStatus(status) {
    return status.replace(" ", "-");
}


// ===== MOSTRAR A LISTA DE PEDIDOS =====
function mostrarPedidos() {
    let filtro = document.getElementById("filtro").value;
    let lista = document.getElementById("lista-pedidos");
    lista.innerHTML = "";

    for (let i = 0; i < pedidos.length; i++) {
        let p = pedidos[i];

        // se tiver filtro e o status for diferente, pula
        if (filtro != "Todos" && p.status != filtro) {
            continue;
        }

        // monta o texto dos itens
        let textoItens = "";
        for (let j = 0; j < p.itens.length; j++) {
            textoItens += p.itens[j].nome + " (" + p.itens[j].qtd + "x)<br>";
        }

        let selecionado = "";
        if (p.numero == pedidoAberto) {
            selecionado = "selecionado";
        }

        lista.innerHTML +=
            '<div class="pedido ' + selecionado + '" onclick="abrirPedido(' + p.numero + ')">' +
                '<div><b>#0' + p.numero + '</b><br>Mesa ' + p.mesa + '<br>' + p.horario + '</div>' +
                '<div>' + textoItens + '</div>' +
                '<span class="status ' + classeStatus(p.status) + '">' + p.status + '</span>' +
            '</div>';
    }

    if (lista.innerHTML == "") {
        lista.innerHTML = "<p>Nenhum pedido encontrado.</p>";
    }
}


// ===== MOSTRAR OS DETALHES DE UM PEDIDO =====
function abrirPedido(numero) {
    pedidoAberto = numero;
    let p = buscarPedido(numero);
    let detalhe = document.getElementById("detalhe-pedido");

    // se o pedido nao existe mais (foi cancelado)
    if (p == null) {
        detalhe.innerHTML = '<p class="vazio">Clique em um pedido para ver os detalhes.</p>';
        mostrarPedidos();
        return;
    }

    // monta os itens
    let htmlItens = "";
    for (let i = 0; i < p.itens.length; i++) {
        htmlItens +=
            '<div class="item">' +
                '<span>🥟 ' + p.itens[i].nome + '</span>' +
                '<span>' + formatarPreco(p.itens[i].preco) + ' <b>' + p.itens[i].qtd + 'x</b></span>' +
            '</div>';
    }

    // observacao
    let obs = p.obs;
    if (obs == "") {
        obs = "Nenhuma";
    }

    // o botao principal muda conforme o status
    let botaoPrincipal = "";
    if (p.status == "Em Preparo") {
        botaoPrincipal = '<button class="btn-principal" onclick="mudarStatus(\'Pronto\')">✔ Marcar como Pronto</button>';
    } else if (p.status == "Pronto") {
        botaoPrincipal = '<button class="btn-principal" onclick="mudarStatus(\'Entregue\')">✔ Marcar como Entregue</button>';
    }

    detalhe.innerHTML =
        '<div class="detalhe-topo">' +
            '<div><h2>Pedido #0' + p.numero + '</h2><small>Mesa ' + p.mesa + ' • ' + p.horario + '</small></div>' +
            '<span class="status ' + classeStatus(p.status) + '">' + p.status + '</span>' +
        '</div>' +
        '<div class="detalhe-corpo">' +
            '<b>Itens do Pedido</b>' +
            htmlItens +
            '<div class="total">Total: <span>' + formatarPreco(calcularTotal(p)) + '</span></div>' +
            '<div class="obs"><b>Observações:</b><br>' + obs + '</div>' +
            '<div class="botoes">' +
                '<button onclick="cancelarPedido()">🗑 Cancelar Pedido</button>' +
                '<button onclick="solicitarAlteracao()">✏ Solicitar Alteração</button>' +
                botaoPrincipal +
            '</div>' +
        '</div>';

    mostrarPedidos();
}


// ===== BOTOES DO DETALHE =====
function mudarStatus(novoStatus) {
    let p = buscarPedido(pedidoAberto);
    p.status = novoStatus;
    abrirPedido(p.numero);
}

function cancelarPedido() {
    let confirmar = confirm("Deseja cancelar o pedido #0" + pedidoAberto + "?");
    if (confirmar) {
        // cria uma nova lista sem o pedido cancelado
        let novaLista = [];
        for (let i = 0; i < pedidos.length; i++) {
            if (pedidos[i].numero != pedidoAberto) {
                novaLista.push(pedidos[i]);
            }
        }
        pedidos = novaLista;
        abrirPedido(pedidoAberto);
    }
}

function solicitarAlteracao() {
    let p = buscarPedido(pedidoAberto);
    let texto = prompt("Digite a nova observação:", p.obs);
    if (texto != null) {
        p.obs = texto;
        abrirPedido(p.numero);
    }
}


// ===== TELA INICIO =====
function atualizarInicio() {
    let preparo = 0;
    let pronto = 0;
    let entregue = 0;

    for (let i = 0; i < pedidos.length; i++) {
        if (pedidos[i].status == "Em Preparo") preparo++;
        if (pedidos[i].status == "Pronto") pronto++;
        if (pedidos[i].status == "Entregue") entregue++;
    }

    document.getElementById("total-preparo").innerText = preparo;
    document.getElementById("total-pronto").innerText = pronto;
    document.getElementById("total-entregue").innerText = entregue;
}

function sair() {
    alert("Até logo, Marli!");
}


// ===== QUANDO A PAGINA ABRE =====
mostrarTela("cozinha");
mostrarPedidos();
