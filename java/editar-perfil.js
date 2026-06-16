// ============================================================
// BANCO DE DADOS DE IMAGENS LOCAIS (ARQUIVOS DO SEU PC)
// ============================================================
const GAME_DB = {
    "roblox": "roblox.png",
    "minecraft": "mine.png",
    "fortnite": "fortnite.png",
    "free fire": "ff.png",
    "pubg mobile": "pag.png",
    "league of legends": "lol.png",
    "valorant": "valorant.png",
    "honor of kings": "hon.png",
    "genshin impact": "guen.png",
    "counter-strike 2": "cs.png" // Verifique se o arquivo do CS2 chama cs2.png
};

// Lista de jogos iniciais para as sugestões (Exatamente como no GAME_DB)
const JOGOS_INICIAIS = [
    "Roblox", "Minecraft", "Fortnite", "Free Fire", 
    "PUBG Mobile", "League of Legends", "VALORANT", 
    "Honor of Kings", "Genshin Impact", "Counter-Strike 2"
];

let meusJogos = [];
let jogoFavorito = null;

document.addEventListener("DOMContentLoaded", () => {
    carregarDados();
    renderizarSugestoes();
    configurarEventos();
});

function carregarDados() {
    const nick = localStorage.getItem('nori_user_logado');
    if (!nick) window.location.href = 'login.html';

    // Topo
    document.getElementById('topoUserAvatar').textContent = nick.charAt(0).toUpperCase();
    document.getElementById('topoUserName').textContent = nick;
    document.getElementById('topoUserHandle').textContent = '@' + nick;

    // Dados do Perfil
    const todosPerfis = JSON.parse(localStorage.getItem('nori_perfis') || '{}');
    const meuPerfil = todosPerfis[nick] || { bio: "", foto: "usuario1.jpg", banner: "banner_padrao.jpg", jogos: [], favorito: null };

    document.getElementById('editBio').value = meuPerfil.bio;
    document.getElementById('previewFoto').src = meuPerfil.foto;
    document.getElementById('previewBanner').src = meuPerfil.banner;

    meusJogos = meuPerfil.jogos || [];
    jogoFavorito = meuPerfil.favorito || null;

    renderizarJogos();
    atualizarSlotFavorito();
}

// Renderiza os quadradinhos de sugestões com as imagens locais
function renderizarSugestoes() {
    const grid = document.getElementById('sugestoesGrid');
    grid.innerHTML = "";

    JOGOS_INICIAIS.forEach(nome => {
        const nomeLow = nome.toLowerCase();
        const img = GAME_DB[nomeLow] || "https://cdn-icons-png.flaticon.com/512/686/686587.png";

        const item = document.createElement('div');
        item.className = 'sugestao-item';
        item.innerHTML = `<img src="${img}" title="${nome}">`;
        
        item.onclick = () => adicionarJogo(nome, img);
        grid.appendChild(item);
    });
}

function adicionarJogo(nome, img) {
    const nomeLow = nome.toLowerCase();
    if (!meusJogos.find(j => j.nome === nomeLow)) {
        meusJogos.push({ nome: nomeLow, img: img });
        renderizarJogos();
    }
}

function configurarEventos() {
    // Preview de foto de perfil
    document.getElementById('inputFoto').onchange = function() {
        const reader = new FileReader();
        reader.onload = (e) => document.getElementById('previewFoto').src = e.target.result;
        reader.readAsDataURL(this.files[0]);
    };

    // Preview de banner
    document.getElementById('inputBanner').onchange = function() {
        const reader = new FileReader();
        reader.onload = (e) => document.getElementById('previewBanner').src = e.target.result;
        reader.readAsDataURL(this.files[0]);
    };

    // Adicionar jogo via texto (caso não esteja na lista)
    document.getElementById('btnAdicionarJogo').onclick = () => {
        const input = document.getElementById('searchJogo');
        const nome = input.value.trim();
        if (!nome) return;

        const nomeLow = nome.toLowerCase();
        const img = GAME_DB[nomeLow] || "https://cdn-icons-png.flaticon.com/512/686/686587.png";
        adicionarJogo(nomeLow, img);
        input.value = "";
    };

    // Salvar tudo no localStorage
    document.getElementById('formEditar').onsubmit = (e) => {
        e.preventDefault();
        const nick = localStorage.getItem('nori_user_logado');
        const todosPerfis = JSON.parse(localStorage.getItem('nori_perfis') || '{}');

        todosPerfis[nick] = {
            foto: document.getElementById('previewFoto').src,
            banner: document.getElementById('previewBanner').src,
            bio: document.getElementById('editBio').value,
            jogos: meusJogos,
            favorito: jogoFavorito
        };

        localStorage.setItem('nori_perfis', JSON.stringify(todosPerfis));
        alert("Perfil salvo com sucesso! 🚀");
        window.location.href = 'perfil.html';
    };
}

function renderizarJogos() {
    const grid = document.getElementById('jogosGrid');
    grid.innerHTML = "";

    meusJogos.forEach((jogo, index) => {
        const card = document.createElement('div');
        card.className = `jogo-card ${jogoFavorito?.nome === jogo.nome ? 'is-favorite' : ''}`;
        card.innerHTML = `
            <img src="${jogo.img}" title="${jogo.nome}">
            <button class="btn-remove-jogo" onclick="removerJogo(${index})">✕</button>
        `;
        card.onclick = () => {
            jogoFavorito = jogo;
            atualizarSlotFavorito();
            renderizarJogos();
        };
        grid.appendChild(card);
    });
}

function atualizarSlotFavorito() {
    const slot = document.getElementById('slotFavorito');
    if (jogoFavorito) {
        slot.innerHTML = `<img src="${jogoFavorito.img}"> <strong style="text-transform: uppercase">${jogoFavorito.nome}</strong>`;
    } else {
        slot.innerHTML = "Clique em um jogo da grade para favoritar";
    }
}

function removerJogo(index) {
    if (jogoFavorito && meusJogos[index].nome === jogoFavorito.nome) {
        jogoFavorito = null;
        atualizarSlotFavorito();
    }
    meusJogos.splice(index, 1);
    renderizarJogos();
}
