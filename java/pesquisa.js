// ============================
// ELEMENTOS
// ============================
const pesquisa = document.getElementById("pesquisa");
const resultadosPesquisa = document.getElementById("resultadosPesquisa");
const painelLateral = document.getElementById("painelLateral");
const conteudo = document.getElementById("conteudo");
const fecharPainel = document.getElementById("fecharPainel");

const tituloPrincipal = document.getElementById("tituloPrincipal");
const imagemPrincipal = document.getElementById("imagemPrincipal");
const nomePerfil = document.getElementById("nomePerfil");
const nickPerfil = document.getElementById("nickPerfil");
const imagemPerfil = document.getElementById("imagemPerfil");

const filtros = document.querySelectorAll(".filtro");

// Elementos do User Chip (Igual ao Explorar)
const userAvatar = document.getElementById('userAvatar');
const userName = document.getElementById('userName');
const userHandle = document.getElementById('userHandle');

// ============================
// ESTADO
// ============================
let filtroAtual = "todos";
let indiceSelecionado = -1;

// ============================
// BANCO DE DADOS
// ============================
const dados = [
    { tipo: "jogos", nome: "Cyberpunk 2077", imagem: "jogoprincipal.jpg" },
    { tipo: "jogos", nome: "Valorant", imagem: "valorant.jpg" },
    { tipo: "jogos", nome: "Warzone", imagem: "warzone.jpg" },
    { tipo: "jogos", nome: "Elden Ring", imagem: "eldenring.jpg" },
    { tipo: "jogos", nome: "Apex Legends", imagem: "apex.jpg" },
    { tipo: "jogos", nome: "The Witcher 3", imagem: "witcher3.jpg" },
    { tipo: "jogadores", nome: "ShadowPlayer", nick: "@shadowplayer", imagem: "usuario1.jpg" },
    { tipo: "jogadores", nome: "CyberWolf", nick: "@cyberwolf", imagem: "usuario2.jpg" },
    { tipo: "jogadores", nome: "PixelHunter", nick: "@pixelhunter", imagem: "usuario3.jpg" },
    { tipo: "jogadores", nome: "RedDragon", nick: "@reddragon", imagem: "usuario4.jpg" },
    { tipo: "comunidades", nome: "Cyberpunk Brasil", imagem: "comunidade1.jpg" },
    { tipo: "comunidades", nome: "Valorant Competitivo", imagem: "comunidade2.jpg" },
    { tipo: "comunidades", nome: "Elden Ring Hub", imagem: "comunidade3.jpg" }
];

const icones = {
    jogos: "🎮",
    jogadores: "👤",
    comunidades: "👥"
};

// ============================
// LÓGICA DE USUÁRIO (IGUAL AO EXPLORAR)
// ============================
function carregarUsuario() {
    const nick = localStorage.getItem('nori_user_logado');
    if (nick) {
        const inicial = nick.charAt(0).toUpperCase();
        userAvatar.textContent = inicial;
        userName.textContent = nick;
        userHandle.textContent = '@' + nick;
    } else {
        // Opcional: redirecionar para login se não houver usuário
        // window.location.href = 'login.html';
    }
}

function irParaPerfil() {
    const nick = localStorage.getItem('nori_user_logado');
    if (nick) {
        window.location.href = 'perfil.html?user=' + nick;
    } else {
        alert("Faça login primeiro!");
    }
}

// Iniciar carregamento do usuário
document.addEventListener("DOMContentLoaded", carregarUsuario);

// ============================
// FUNÇÕES DO PAINEL LATERAL
// ============================
function abrirPainel() {
    painelLateral.classList.add("ativo");
    conteudo.classList.add("com-painel");
}

function fecharPainelLateral() {
    painelLateral.classList.remove("ativo");
    conteudo.classList.remove("com-painel");
    pesquisa.value = "";
    resultadosPesquisa.innerHTML = "";
    indiceSelecionado = -1;
}

fecharPainel.addEventListener("click", fecharPainelLateral);

// ============================
// FILTROS
// ============================
filtros.forEach(botao => {
    botao.addEventListener("click", () => {
        filtros.forEach(f => f.classList.remove("ativo"));
        botao.classList.add("ativo");
        filtroAtual = botao.dataset.filtro;
        pesquisar();
    });
});

// ============================
// PESQUISA EM TEMPO REAL
// ============================
pesquisa.addEventListener("input", pesquisar);

function pesquisar() {
    const texto = pesquisa.value.toLowerCase().trim();
    resultadosPesquisa.innerHTML = "";
    indiceSelecionado = -1;

    if (texto === "") {
        fecharPainelLateral();
        return;
    }

    abrirPainel();

    const encontrados = dados.filter(item => {
        const bateNome = item.nome.toLowerCase().includes(texto);
        const bateFiltro = filtroAtual === "todos" || item.tipo === filtroAtual;
        return bateNome && bateFiltro;
    });

    if (encontrados.length === 0) {
        resultadosPesquisa.innerHTML = `<div class="resultado-vazio">🔍 Nenhum resultado encontrado</div>`;
        return;
    }

    encontrados.forEach((item, index) => {
        const div = document.createElement("div");
        div.classList.add("resultado-item");
        div.dataset.index = index;

        const emoji = icones[item.tipo] || "📌";
        const tipoLabel = item.tipo.charAt(0).toUpperCase() + item.tipo.slice(1, -1);

        div.innerHTML = `
            <span class="resultado-emoji">${emoji}</span>
            <span class="resultado-texto">${item.nome}</span>
            <span class="resultado-tipo">${tipoLabel}</span>
        `;

        div.addEventListener("click", () => selecionar(item));
        resultadosPesquisa.appendChild(div);
    });
}

// ============================
// NAVEGAÇÃO POR TECLADO
// ============================
pesquisa.addEventListener("keydown", (e) => {
    const itens = resultadosPesquisa.querySelectorAll(".resultado-item");
    if (itens.length === 0) return;

    if (e.key === "ArrowDown") {
        e.preventDefault();
        indiceSelecionado = (indiceSelecionado + 1) % itens.length;
        atualizarSelecao(itens);
    } else if (e.key === "ArrowUp") {
        e.preventDefault();
        indiceSelecionado = (indiceSelecionado - 1 + itens.length) % itens.length;
        atualizarSelecao(itens);
    } else if (e.key === "Enter") {
        e.preventDefault();
        if (indiceSelecionado >= 0) {
            itens[indiceSelecionado].click();
        } else if (itens[0]) {
            itens[0].click();
        }
    } else if (e.key === "Escape") {
        fecharPainelLateral();
    }
});

function atualizarSelecao(itens) {
    itens.forEach((item, i) => {
        if (i === indiceSelecionado) {
            item.style.background = "linear-gradient(90deg, #6a1b9a 0%, #4a1a7a 100%)";
            item.style.paddingLeft = "20px";
        } else {
            item.style.background = "";
            item.style.paddingLeft = "";
        }
    });
}

// ============================
// SELECIONAR RESULTADO
// ============================
function selecionar(item) {
    if (item.tipo === "jogos" || item.tipo === "comunidades") {
        imagemPrincipal.src = item.imagem;
        imagemPrincipal.onerror = () => { imagemPrincipal.src = "jogoprincipal.jpg"; };
        tituloPrincipal.textContent = item.nome;
    }

    if (item.tipo === "jogadores") {
        imagemPerfil.src = item.imagem;
        imagemPerfil.onerror = () => { imagemPerfil.src = "usuario1.jpg"; };
        nomePerfil.textContent = item.nome;
        nickPerfil.textContent = item.nick;
    }

    fecharPainelLateral();
}
function carregarUsuario() {
    const nick = localStorage.getItem('nori_user_logado');
    if (!nick) {
        window.location.href = 'login.html';
        return;
    }

    // 1. Pega as informações básicas
    const inicial = nick.charAt(0).toUpperCase();
    const userAvatar = document.getElementById('userAvatar') || document.getElementById('topoUserAvatar');
    const userName = document.getElementById('userName') || document.getElementById('topoUserName');
    const userHandle = document.getElementById('userHandle') || document.getElementById('topoUserHandle');

    // 2. Busca no banco de dados se o usuário tem foto de perfil
    const todosPerfis = JSON.parse(localStorage.getItem('nori_perfis') || '{}');
    const meuPerfil = todosPerfis[nick];

    // 3. Lógica da Foto: Se tiver foto, coloca a imagem. Se não, coloca a letra.
    if (meuPerfil && meuPerfil.foto) {
        // Criamos uma tag de imagem para colocar dentro da bolinha do avatar
        userAvatar.innerHTML = `<img src="${meuPerfil.foto}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
    } else {
        // Se não tiver foto, mantém a letra inicial
        userAvatar.textContent = inicial;
    }

    // 4. Preenche o nome e o @
    if (userName) userName.textContent = nick;
    if (userHandle) userHandle.textContent = '@' + nick;
}
