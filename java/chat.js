document.addEventListener("DOMContentLoaded", () => {
    carregarUsuarioTopo();
    carregarContatos();
    configurarEventos();
});

let chatAtivo = null;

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
    topoNome.textContent = nick;
    topoHandle.textContent = '@' + nick;
}

function carregarContatos() {
    const meuNick = localStorage.getItem('nori_user_logado');
    const todosAmigos = JSON.parse(localStorage.getItem('nori_amigos') || '{}');
    const meusAmigos = todosAmigos[meuNick] || [];
    const todosPerfis = JSON.parse(localStorage.getItem('nori_perfis') || '{}');

    const lista = document.getElementById('listaContatos');
    lista.innerHTML = "";

    if (meusAmigos.length === 0) {
        lista.innerHTML = `<p style="padding:20px; color:#666; text-align:center;">Nenhum amigo encontrado.</p>`;
        return;
    }

    meusAmigos.forEach(amigoNick => {
        const perfil = todosPerfis[amigoNick] || { foto: "usuario1.jpg" };
        const item = document.createElement('div');
        item.className = 'contato-item';
        item.innerHTML = `
            <img src="${perfil.foto}" class="contato-avatar">
            <div class="contato-info">
                <div class="contato-nome">${amigoNick}</div>
                <div class="contato-status">Online</div>
            </div>
        `;
        item.onclick = () => abrirConversa(amigoNick);
        lista.appendChild(item);
    });
}

function abrirConversa(nick) {
    chatAtivo = nick;
    document.getElementById('welcomeScreen').style.display = 'none';
    document.getElementById('chatInterface').style.display = 'flex';
    
    const todosPerfis = JSON.parse(localStorage.getItem('nori_perfis') || '{}');
    const perfil = todosPerfis[nick] || { foto: "usuario1.jpg" };
    document.getElementById('chatUserName').textContent = nick;
    document.getElementById('chatUserAvatar').src = perfil.foto;

    renderizarMensagens();
}

function renderizarMensagens() {
    const meuNick = localStorage.getItem('nori_user_logado');
    const container = document.getElementById('chatMessages');
    container.innerHTML = "";

    const chatKey = [meuNick, chatAtivo].sort().join('_');
    const todasAsConversas = JSON.parse(localStorage.getItem('nori_chats') || '{}');
    const mensagens = todasAsConversas[chatKey] || [];

    const todosPerfis = JSON.parse(localStorage.getItem('nori_perfis') || '{}');
    const meuPerfil = todosPerfis[meuNick] || { foto: "usuario1.jpg" };
    const perfilAmigo = todosPerfis[chatAtivo] || { foto: "usuario1.jpg" };

    mensagens.forEach(msg => {
        const div = document.createElement('div');
        div.className = `msg ${msg.sender === meuNick ? 'sent' : 'received'}`;
        
        // Pega a foto de quem mandou
        const fotoSender = msg.sender === meuNick ? meuPerfil.foto : perfilAmigo.foto;
        const inicialSender = msg.sender.charAt(0).toUpperCase();
        
        const data = new Date(msg.time);
        const horario = `${String(data.getHours()).padStart(2, '0')}:${String(data.getMinutes()).padStart(2, '0')}`;

        let conteudo = '';
        if (msg.type === 'text') {
            conteudo = `<div class="msg-texto">${escapeHtml(msg.content)}</div>`;
        } else if (msg.type === 'image') {
            conteudo = `<img src="${msg.content}" class="msg-img">`;
        }

        const avatarHTML = msg.sender === meuNick ? '' : `<img src="${fotoSender}" class="msg-avatar" onerror="this.outerHTML='<div class=\\'msg-avatar\\'>${inicialSender}</div>'">`;

        div.innerHTML = `
            ${avatarHTML}
            <div class="msg-content">
                <div class="msg-header">
                    <span class="msg-autor">${escapeHtml(msg.sender)}</span>
                    <span class="msg-horario">Hoje às ${horario}</span>
                </div>
                ${conteudo}
            </div>
        `;
        container.appendChild(div);
    });
    container.scrollTop = container.scrollHeight;
}

function enviarMensagem() {
    const texto = document.getElementById('mensagemTexto').value.trim();
    const meuNick = localStorage.getItem('nori_user_logado');
    if (!texto) return;

    const chatKey = [meuNick, chatAtivo].sort().join('_');
    let todasAsConversas = JSON.parse(localStorage.getItem('nori_chats') || '{}');
    if (!todasAsConversas[chatKey]) todasAsConversas[chatKey] = [];

    todasAsConversas[chatKey].push({ sender: meuNick, content: texto, type: 'text', time: Date.now() });
    localStorage.setItem('nori_chats', JSON.stringify(todasAsConversas));

    document.getElementById('mensagemTexto').value = "";
    renderizarMensagens();
}

function enviarFoto(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        const meuNick = localStorage.getItem('nori_user_logado');
        const chatKey = [meuNick, chatAtivo].sort().join('_');
        let todasAsConversas = JSON.parse(localStorage.getItem('nori_chats') || '{}');
        if (!todasAsConversas[chatKey]) todasAsConversas[chatKey] = [];

        todasAsConversas[chatKey].push({ 
            sender: meuNick, 
            content: ev.target.result, 
            type: 'image', 
            time: Date.now() 
        });
        localStorage.setItem('nori_chats', JSON.stringify(todasAsConversas));
        renderizarMensagens();
    };
    reader.readAsDataURL(file);
}

function configurarEventos() {
    // Enviar com Enter
    document.getElementById('mensagemTexto').onkeypress = (e) => {
        if (e.key === 'Enter') enviarMensagem();
    };
    
    // Botão + (Anexar foto)
    const inputArquivo = document.getElementById('inputArquivo');
    const btnAnexar = document.getElementById('btnAnexar');
    
    // Quando o usuário escolhe um arquivo
    inputArquivo.onchange = (e) => {
        if (e.target.files[0]) {
            enviarFoto(e.target.files[0]);
        }
        e.target.value = ""; // Limpa para poder enviar a mesma foto de novo
    };
    
    // Quando clica no +, simula o clique no input invisível
    btnAnexar.onclick = () => {
        inputArquivo.click();
    };
}

function escapeHtml(t) {
    const d = document.createElement('div');
    d.textContent = t;
    return d.innerHTML;
}
// Adicione esta função dentro do DOMContentLoaded:

const destinatario = localStorage.getItem('nori_chat_destinatario');
if (destinatario) {
    abrirConversa(destinatario);
    localStorage.removeItem('nori_chat_destinatario');
}
