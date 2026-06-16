document.addEventListener("DOMContentLoaded", () => {
    carregarPerfil();
    renderizarPosts();
});

function getTargetUser() {
    const urlParams = new URLSearchParams(window.location.search);
    const userFromUrl = urlParams.get('user');
    return userFromUrl || localStorage.getItem('nori_user_logado');
}

function carregarPerfil() {
    const loggedUser = localStorage.getItem('nori_user_logado');
    const targetUser = getTargetUser();

    if (!loggedUser) {
        window.location.href = 'login.html';
        return;
    }

    // Topo (Sempre mostra quem está logando)
    const inicial = loggedUser.charAt(0).toUpperCase();
    const topoAvatar = document.getElementById('topoUserAvatar');
    const topoNome = document.getElementById('topoUserName');
    const topoHandle = document.getElementById('topoUserHandle');

    const todosPerfis = JSON.parse(localStorage.getItem('nori_perfis') || '{}');
    const meuPerfilLogado = todosPerfis[loggedUser];

    if (meuPerfilLogado && meuPerfilLogado.foto) {
        topoAvatar.innerHTML = `<img src="${meuPerfilLogado.foto}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
    } else {
        topoAvatar.textContent = inicial;
    }
    topoNome.textContent = loggedUser;
    topoHandle.textContent = '@' + loggedUser;

    // Perfil do Usuário Visitado
    const perfilVisitado = todosPerfis[targetUser] || {
        bio: "Sua bio aparecerá aqui...",
        foto: "usuario1.jpg",
        banner: "banner_padrao.jpg",
        jogos: []
    };

    document.getElementById('perfilNome').textContent = targetUser;
    document.getElementById('perfilNick').textContent = '@' + targetUser.toLowerCase();
    document.getElementById('perfilBio').textContent = perfilVisitado.bio;
    document.getElementById('infoSobre').textContent = perfilVisitado.bio;
    document.getElementById('perfilFoto').src = perfilVisitado.foto;
    document.getElementById('perfilBanner').src = perfilVisitado.banner;

    // Jogos do Visitado
    const listaJogos = document.getElementById('listaJogos');
    if (perfilVisitado.jogos && perfilVisitado.jogos.length > 0) {
        listaJogos.innerHTML = perfilVisitado.jogos.map(j => 
            `<li class="item-jogo-perfil"><img src="${j.img}" class="img-jogo-perfil"><span class="nome-jogo-perfil">${j.nome.toUpperCase()}</span></li>`
        ).join('');
    } else {
        listaJogos.innerHTML = '<li style="color:#666">Nenhum jogo.</li>';
    }

    // LÓGICA DOS BOTÕES
    const acoesDiv = document.getElementById('acoesPerfil');
    acoesDiv.innerHTML = "";

    if (targetUser === loggedUser) {
        // Botão Editar (Somente meu perfil)
        acoesDiv.innerHTML = `<button class="btn-perfil-acao btn-editar" onclick="window.location.href='editar-perfil.html'">Editar Perfil</button>`;
    } else {
        // Botões Seguir e Chat (Perfil de outros)
        const seguindoLista = JSON.parse(localStorage.getItem('nori_seguindo') || '{}');
        const meusSeguidos = seguindoLista[loggedUser] || [];
        const estouSeguindo = meusSeguidos.includes(targetUser);

        const btnSeguir = document.createElement('button');
        btnSeguir.className = estouSeguindo ? "btn-perfil-acao btn-seguindo" : "btn-perfil-acao btn-seguir";
        btnSeguir.textContent = estouSeguindo ? "Seguindo" : "Seguir";
        btnSeguir.onclick = () => toggleSeguir(targetUser);

        const btnChat = document.createElement('button');
        btnChat.className = "btn-perfil-acao btn-chat";
        btnChat.textContent = "Chat";
        btnChat.onclick = () => alert("Abrindo chat com " + targetUser + "...");

        acoesDiv.appendChild(btnSeguir);
        acoesDiv.appendChild(btnChat);
    }

    atualizarContadores(targetUser);
}

function toggleSeguir(nick) {
    const loggedUser = localStorage.getItem('nori_user_logado');
    let seguindo = JSON.parse(localStorage.getItem('nori_seguindo') || '{}');
    if (!seguindo[loggedUser]) seguindo[loggedUser] = [];

    if (seguindo[loggedUser].includes(nick)) {
        seguindo[loggedUser] = seguindo[loggedUser].filter(u => u !== nick);
        alert("Você deixou de seguir " + nick);
    } else {
        seguindo[loggedUser].push(nick);
        alert("Agora você segue " + nick);
    }
    localStorage.setItem('nori_seguindo', JSON.stringify(seguindo));
    carregarPerfil();
}

function atualizarContadores(nick) {
    const loggedUser = localStorage.getItem('nori_user_logado');
    const seguindoLista = JSON.parse(localStorage.getItem('nori_seguindo') || '{}');
    let seguidores = 0;
    for (let u in seguindoLista) { if (seguindoLista[u].includes(nick)) seguidores++; }
    const seguindoCount = seguindoLista[nick] ? seguindoLista[nick].length : 0;
    const posts = JSON.parse(localStorage.getItem('nori_posts') || '[]');
    const meusPosts = posts.filter(p => p.autor === nick).length;

    document.getElementById('contSeguidores').textContent = seguidores;
    document.getElementById('contSeguindo').textContent = seguindoCount;
    document.getElementById('contPosts').textContent = meusPosts;
}

function renderizarPosts() {
    const targetUser = getTargetUser();
    const container = document.getElementById('meusPostsContainer');
    const todosPosts = JSON.parse(localStorage.getItem('nori_posts') || '[]');
    const posts = todosPosts.filter(p => p.autor === targetUser);

    if (posts.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:40px; color:#666;"><p>Nenhuma publicação.</p></div>`;
        return;
    }
    container.innerHTML = posts.map(p => {
        const inicial = p.autor.charAt(0).toUpperCase();
        return `<article class="post"><div class="post-header"><div class="avatar">${inicial}</div><div class="info"><div class="usuario">${p.autor}</div></div></div>${p.imagem ? `<img src="${p.imagem}" class="imagem-post">` : ''}<div class="texto-post">${escapeHtml(p.texto)}</div></article>`;
    }).join('');
}

function escapeHtml(t) {
    const d = document.createElement('div');
    d.textContent = t;
    return d.innerHTML;
}
// Substitua a função do botão de chat dentro de carregarPerfil():

btnChat.onclick = () => {
    // Salva quem eu quero conversar e vai para a página de chat
    localStorage.setItem('nori_chat_destinatario', targetUser);
    window.location.href = 'chat.html';
};
