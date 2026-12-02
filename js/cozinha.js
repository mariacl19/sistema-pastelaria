const CHAVE_PEDIDOS = "pedidos";

// Ordem dos status: cada botão principal leva o pedido para o próximo.
const PROXIMO_STATUS = {
    "Pendente": "Em Preparo",
    "Em Preparo": "Pronto",
    "Pronto": "Entregue"
};

// Texto do botão principal para cada status.
const TEXTO_BOTAO = {
    "Pendente": "▶ Iniciar Preparo",
    "Em Preparo": "✔ Marcar como Pronto",
    "Pronto": "✔ Marcar como Entregue"
};

const listaPedidos = document.getElementById("lista-pedidos");
const detalhePedido = document.getElementById("detalhe-pedido");
const filtroStatus = document.getElementById("filtro");

// Guarda o número do pedido que está aberto no painel da direita.
let pedidoAberto = null;


// ========================================
// PEDIDOS DE EXEMPLO
// (usados só na primeira vez, quando ainda
// não existe nenhum pedido salvo)
// ========================================

function horarioDeHoje(hora, minuto) {
    const data = new Date();
    data.setHours(hora, minuto, 0, 0);
    return data.toISOString();
}

const pedidosIniciais = [
    {
        id: 1, numero: 1, cliente: "João", mesa: "2", status: "Entregue",
        observacoes: "", data: horarioDeHoje(14, 30),
        itens: [
            { id: "2", nome: "Pastel de queijo", preco: 10, quantidade: 1 },
            { id: "4", nome: "Refrigerante lata", preco: 6, quantidade: 1 }
        ]
    },
    {
        id: 2, numero: 2, cliente: "Ana", mesa: "4", status: "Pronto",
        observacoes: "Bem passado", data: horarioDeHoje(14, 34),
        itens: [
            { id: "3", nome: "Pastel de frango", preco: 12, quantidade: 1 },
            { id: "4", nome: "Refrigerante lata", preco: 6, quantidade: 1 }
        ]
    },
    {
        id: 3, numero: 3, cliente: "Carlos", mesa: "3", status: "Em Preparo",
        observacoes: "Sem cebola", data: horarioDeHoje(14, 36),
        itens: [
            { id: "1", nome: "Pastel de carne", preco: 10, quantidade: 2 },
            { id: "4", nome: "Refrigerante lata", preco: 6, quantidade: 1 }
        ]
    },
    {
        id: 4, numero: 4, cliente: "Beatriz", mesa: "1", status: "Pendente",
        observacoes: "", data: horarioDeHoje(14, 40),
        itens: [
            { id: "2", nome: "Pastel de queijo", preco: 10, quantidade: 2 }
        ]
    }
];


// ========================================
// BUSCAR E SALVAR PEDIDOS
// ========================================

function obterPedidos() {
    const dados = localStorage.getItem(CHAVE_PEDIDOS);

    // Primeira vez: salva os pedidos de exemplo.
    if (dados === null) {
        gravarPedidos(pedidosIniciais);
        return pedidosIniciais;
    }

    let pedidos = [];
    try {
        pedidos = JSON.parse(dados);
        if (!Array.isArray(pedidos)) {
            pedidos = [];
        }
    } catch (erro) {
        console.error("Erro ao carregar pedidos:", erro);
        return [];
    }

    // Pedidos que vieram do Novo Pedido ainda não têm número curto.
    // Damos um número em sequência (1, 2, 3...) e salvamos.
    let maiorNumero = 0;
    for (let i = 0; i < pedidos.length; i++) {
        if (pedidos[i].numero > maiorNumero) {
            maiorNumero = pedidos[i].numero;
        }
    }

    let mudou = false;
    for (let i = 0; i < pedidos.length; i++) {
        if (!pedidos[i].numero) {
            maiorNumero++;
            pedidos[i].numero = maiorNumero;
            mudou = true;
        }
    }

    if (mudou) {
        gravarPedidos(pedidos);
    }

    return pedidos;
}

function gravarPedidos(pedidos) {
    localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify(pedidos));
}

function buscarPedido(pedidos, numero) {
    for (let i = 0; i < pedidos.length; i++) {
        if (pedidos[i].numero == numero) {
            return pedidos[i];
        }
    }
    return null;
}


// ========================================
// FUNÇÕES DE AJUDA
// ========================================

// Evita que um texto digitado (ex: "<b>") quebre o HTML da página.
function escaparHtml(texto) {
    return String(texto)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// 7 vira "#007"
function formatarNumero(numero) {
    return "#" + String(numero).padStart(3, "0");
}

// Pega só a hora do pedido, ex: "14:36"
function formatarHorario(pedido) {
    if (!pedido.data) {
        return "";
    }
    return new Date(pedido.data).toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function calcularTotal(pedido) {
    let total = 0;
    for (let i = 0; i < pedido.itens.length; i++) {
        total += Number(pedido.itens[i].preco) * pedido.itens[i].quantidade;
    }
    return total;
}

// "Em Preparo" vira "status-em-preparo" para usar como classe no CSS
function classeStatus(status) {
    return "status-" + status.toLowerCase().replace(/ /g, "-");
}

function etiquetaStatus(status) {
    return '<span class="status ' + classeStatus(status) + '">' + escaparHtml(status) + '</span>';
}


// ========================================
// MOSTRAR A LISTA DE PEDIDOS
// ========================================

function mostrarPedidos() {
    const filtro = filtroStatus.value;
    const pedidos = obterPedidos();

    // Mais recentes primeiro
    pedidos.sort(function (a, b) {
        return b.numero - a.numero;
    });

    let html = "";

    for (let i = 0; i < pedidos.length; i++) {
        const p = pedidos[i];

        // Se tiver filtro e o status for diferente, pula
        if (filtro != "Todos" && p.status != filtro) {
            continue;
        }

        // Monta o texto dos itens
        let textoItens = "";
        for (let j = 0; j < p.itens.length; j++) {
            textoItens += p.itens[j].quantidade + "x " + escaparHtml(p.itens[j].nome) + "<br>";
        }

        let classeSelecionado = "";
        if (p.numero == pedidoAberto) {
            classeSelecionado = " selecionado";
        }

        html +=
            '<div class="pedido-card' + classeSelecionado + '" onclick="abrirPedido(' + p.numero + ')">' +
                '<div class="pedido-info">' +
                    '<strong>' + formatarNumero(p.numero) + '</strong>' +
                    'Mesa ' + escaparHtml(p.mesa) + '<br>' +
                    formatarHorario(p) +
                '</div>' +
                '<div class="pedido-itens">' + textoItens + '</div>' +
                etiquetaStatus(p.status) +
            '</div>';
    }

    if (html == "") {
        html = '<p class="lista-vazia">Nenhum pedido encontrado.</p>';
    }

    listaPedidos.innerHTML = html;
}


// ========================================
// MOSTRAR OS DETALHES DE UM PEDIDO
// ========================================

function abrirPedido(numero) {
    const p = buscarPedido(obterPedidos(), numero);

    // Se o pedido não existe mais (foi cancelado)
    if (p == null) {
        pedidoAberto = null;
        detalhePedido.innerHTML = '<p class="detalhe-vazio">Clique em um pedido para ver os detalhes.</p>';
        mostrarPedidos();
        return;
    }

    pedidoAberto = numero;

    // Monta os itens
    let htmlItens = "";
    for (let i = 0; i < p.itens.length; i++) {
        htmlItens +=
            '<div class="detalhe-item">' +
                '<span>' + p.itens[i].quantidade + 'x ' + escaparHtml(p.itens[i].nome) + '</span>' +
                '<span>' + moeda(Number(p.itens[i].preco) * p.itens[i].quantidade) + '</span>' +
            '</div>';
    }

    // Observação
    let obs = "Nenhuma";
    if (p.observacoes) {
        obs = escaparHtml(p.observacoes);
    }

    // Cliente (só aparece se foi preenchido)
    let cliente = "";
    if (p.cliente) {
        cliente = escaparHtml(p.cliente) + " • ";
    }

    // O botão principal muda conforme o status (pedido entregue não tem)
    let botaoPrincipal = "";
    if (PROXIMO_STATUS[p.status]) {
        botaoPrincipal =
            '<button type="button" class="botao-principal" onclick="avancarStatus()">' +
                TEXTO_BOTAO[p.status] +
            '</button>';
    }

    detalhePedido.innerHTML =
        '<div class="detalhe-topo">' +
            '<div>' +
                '<h2>Pedido ' + formatarNumero(p.numero) + '</h2>' +
                '<small>' + cliente + 'Mesa ' + escaparHtml(p.mesa) + ' • ' + formatarHorario(p) + '</small>' +
            '</div>' +
            etiquetaStatus(p.status) +
        '</div>' +
        '<div class="detalhe-corpo">' +
            '<span class="detalhe-titulo">Itens do Pedido</span>' +
            '<div class="detalhe-itens">' + htmlItens + '</div>' +
            '<div class="detalhe-total">' +
                '<span>Total:</span>' +
                '<strong>' + moeda(calcularTotal(p)) + '</strong>' +
            '</div>' +
            '<div class="detalhe-obs"><b>Observações:</b><br>' + obs + '</div>' +
            '<div class="detalhe-botoes">' +
                botaoPrincipal +
                '<div class="detalhe-botoes-linha">' +
                    '<button type="button" class="botao-secundario" onclick="solicitarAlteracao()">✏ Alterar Obs.</button>' +
                    '<button type="button" class="botao-perigo" onclick="cancelarPedido()">🗑 Cancelar</button>' +
                '</div>' +
            '</div>' +
        '</div>';

    mostrarPedidos();
}


// ========================================
// BOTÕES DO DETALHE
// ========================================

function avancarStatus() {
    const pedidos = obterPedidos();
    const p = buscarPedido(pedidos, pedidoAberto);
    if (p == null) return;

    p.status = PROXIMO_STATUS[p.status];
    gravarPedidos(pedidos);
    abrirPedido(p.numero);
}

function cancelarPedido() {
    const confirmar = confirm("Deseja cancelar o pedido " + formatarNumero(pedidoAberto) + "?");
    if (!confirmar) return;

    // Cria uma nova lista sem o pedido cancelado
    const pedidos = obterPedidos();
    const novaLista = [];
    for (let i = 0; i < pedidos.length; i++) {
        if (pedidos[i].numero != pedidoAberto) {
            novaLista.push(pedidos[i]);
        }
    }
    gravarPedidos(novaLista);
    abrirPedido(pedidoAberto);
}

function solicitarAlteracao() {
    const pedidos = obterPedidos();
    const p = buscarPedido(pedidos, pedidoAberto);
    if (p == null) return;

    const texto = prompt("Digite a nova observação:", p.observacoes || "");
    if (texto != null) {
        p.observacoes = texto.trim();
        gravarPedidos(pedidos);
        abrirPedido(p.numero);
    }
}


// ========================================
// QUANDO A PÁGINA ABRE
// ========================================

filtroStatus.addEventListener("change", mostrarPedidos);

// Se um pedido novo for enviado em outra aba (tela Novo Pedido),
// a lista da cozinha se atualiza sozinha.
window.addEventListener("storage", function (evento) {
    if (evento.key == CHAVE_PEDIDOS) {
        if (pedidoAberto != null) {
            abrirPedido(pedidoAberto);
        } else {
            mostrarPedidos();
        }
    }
});

mostrarPedidos();
