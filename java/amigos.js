document.addEventListener("DOMContentLoaded", () => {
    carregarUsuarioTopo();
    renderizarAmigos();
    configurarBusca();
});

function carregarUsuarioTopo() {
    const nick = localStorage.getItem('nori_user_logado');
    if (!nick) { window.location.href = 'login.html'; return; }

    const inicial = nick.charAt(0).toUpperCase();
    const topoAvatar = document.getElementById('topoUserAvatar');
    const topoNome = document.getElementById('topoUserName');
    const topoHandle = document.getElementById('topoUserHandle');

    const todosPerfis = JSON.parse(localStorage.getItem('nori_perfis') || '{}');
    const meuPerfil = todosPerfis[nick];

    if (meuPerfil && meuPerfil.foto) {
        topoAvatar.innerHTML = `<img src="${meuPerfil.foto}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
    } else {
        topoAvatar.textContent = inicial;
    }

    if (topoNome) topoNome.textContent = nick;
    if (topoHandle) topoHandle.textContent = '@' + nick;
}

function irParaPerfil(nick) {
    window.location.href = 'perfil.html?user=' + nick;
}

function getAmigos() {
    const nick = localStorage.getItem('nori_user_logado');
    const todosAmigos = JSON.parse(localStorage.getItem('nori_amigos') || '{}');
    return todosAmigos[nick] || [];
}

function salvarAmigo(usuarioParaAdicionar) {
    const meuNick = localStorage.getItem('nori_user_logado');
    let todosAmigos = JSON.parse(localStorage.getItem('nori_amigos') || '{}');
    if (!todosAmigos[meuNick]) todosAmigos[meuNick] = [];
    if (!todosAmigos[meuNick].includes(usuarioParaAdicionar)) {
        todosAmigos[meuNick].push(usuarioParaAdicionar);
        localStorage.setItem('nori_amigos', JSON.stringify(todosAmigos));
        renderizarAmigos();
    }
}

function removerAmigo(usuarioParaRemover) {
    const meuNick = localStorage.getItem('nori_user_logado');
    let todosAmigos = JSON.parse(localStorage.getItem('nori_amigos') || '{}');
    if (todosAmigos[meuNick]) {
        todosAmigos[meuNick] = todosAmigos[meuNick].filter(user => user !== usuarioParaRemover);
        localStorage.setItem('nori_amigos', JSON.stringify(todosAmigos));
        renderizarAmigos();
    }
}

function renderizarAmigos() {
    const meuNick = localStorage.getItem('nori_user_logado');
    const todosUsuarios = JSON.parse(localStorage.getItem('nori_usuarios') || '{}');
    const meusAmigos = getAmigos();
    const todosPerfis = JSON.parse(localStorage.getItem('nori_perfis') || '{}');

    const listaMeusAmigos = document.getElementById('listaMeusAmigos');
    document.getElementById('contAmigos').textContent = `(${meusAmigos.length})`;
    listaMeusAmigos.innerHTML = "";
    
    meusAmigos.forEach(amigoNick => {
        const perfil = todosPerfis[amigoNick] || { foto: "usuario1.jpg" };
        listaMeusAmigos.innerHTML += `
            <div class="user-card">
                <div class="user-info-flex" onclick="irParaPerfil('${amigoNick}')">
                    <img src="${perfil.foto}" class="avatar-mini">
                    <div class="user-details">
                        <strong>${amigoNick}</strong>
                        <span>@${amigoNick.toLowerCase()}</span>
                    </div>
                </div>
                <div class="btn-group">
                    <button class="btn-amigo btn-ver-perfil" onclick="irParaPerfil('${amigoNick}')">Perfil</button>
                    <button class="btn-amigo btn-remove" onclick="removerAmigo('${amigoNick}')">Remover</button>
                </div>
            </div>
        `;
    });

    const listaTodosUsuarios = document.getElementById('listaTodosUsuarios');
    listaTodosUsuarios.innerHTML = "";
    Object.keys(todosUsuarios).forEach(userNick => {
        if (userNick === meuNick || meusAmigos.includes(userNick)) return;
        const perfil = todosPerfis[userNick] || { foto: "usuario1.jpg" };
        listaTodosUsuarios.innerHTML += `
            <div class="user-card">
                <div class="user-info-flex" onclick="irParaPerfil('${userNick}')">
                    <img src="${perfil.foto}" class="avatar-mini">
                    <div class="user-details">
                        <strong>${userNick}</strong>
                        <span>@${userNick.toLowerCase()}</span>
                    </div>
                </div>
                <div class="btn-group">
                    <button class="btn-amigo btn-ver-perfil" onclick="irParaPerfil('${userNick}')">Perfil</button>
                    <button class="btn-amigo btn-add" onclick="salvarAmigo('${userNick}')">Adicionar</button>
                </div>
            </div>
        `;
    });
}

function configurarBusca() {
    const input = document.getElementById('searchAmigos');
    input.addEventListener('input', () => {
        const termo = input.value.toLowerCase();
        const cards = document.querySelectorAll('.user-card');
        cards.forEach(card => {
            const nome = card.querySelector('strong').textContent.toLowerCase();
            card.style.display = nome.includes(termo) ? 'flex' : 'none';
        });
    });
}
// Adicione isto dentro do loop meusAmigos.forEach(amigoNick => { ... }):

listaMeusAmigos.innerHTML += `
    <div class="user-card">
        <div class="user-info-flex" onclick="irParaPerfil('${amigoNick}')">
            <img src="${perfil.foto}" class="avatar-mini">
            <div class="user-details">
                <strong>${amigoNick}</strong>
                <span>@${amigoNick.toLowerCase()}</span>
            </div>
        </div>
        <div class="btn-group">
            <button class="btn-amigo btn-ver-perfil" onclick="irParaPerfil('${amigoNick}')">Perfil</button>
            <button class="btn-amigo btn-chat-icon" onclick="irParaChat('${amigoNick}')" title="Conversar">💬</button>
            <button class="btn-amigo btn-remove" onclick="removerAmigo('${amigoNick}')">Remover</button>
        </div>
    </div>
`;
