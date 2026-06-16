// =================================
// INICIALIZAÇÃO
// =================================
document.addEventListener("DOMContentLoaded", () => {
    carregarUsuario();
    renderizarPosts();
    configurarEventos();
});

// =================================
// USUÁRIO LOGADO E FOTOS
// =================================
function getUsuarioLogado() {
    return localStorage.getItem('nori_user_logado');
}

function carregarUsuario() {
    const nick = getUsuarioLogado();
    if (!nick) {
        window.location.href = 'login.html';
        return;
    }

    const inicial = nick.charAt(0).toUpperCase();
    
    // Elementos do Topo
    const topoAvatar = document.getElementById('userAvatar');
    const topoNome = document.getElementById('userName');
    const topoHandle = document.getElementById('userHandle');
    
    // Elementos da área de Novo Post
    const novoPostAvatar = document.getElementById('newPostAvatar');
    const novoPostUser = document.getElementById('newPostUser');

    // Busca a foto no banco de dados de perfis
    const todosPerfis = JSON.parse(localStorage.getItem('nori_perfis') || '{}');
    const meuPerfil = todosPerfis[nick];

    // Lógica para exibir a foto ou a letra inicial
    const conteudoAvatar = (meuPerfil && meuPerfil.foto) 
        ? `<img src="${meuPerfil.foto}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">` 
        : inicial;

    // Aplica ao Topo
    if (topoAvatar) topoAvatar.innerHTML = conteudoAvatar;
    if (topoNome) topoNome.textContent = nick;
    if (topoHandle) topoHandle.textContent = '@' + nick;

    // Aplica à área de Novo Post
    if (novoPostAvatar) novoPostAvatar.innerHTML = conteudoAvatar;
    if (novoPostUser) novoPostUser.textContent = '@' + nick;
}

// =================================
// IR PARA PERFIL
// =================================
function irParaPerfil() {
    const nick = getUsuarioLogado();
    if (nick) {
        window.location.href = 'perfil.html?user=' + nick;
    }
}

// =================================
// SISTEMA DE POSTS
// =================================
function getPosts() {
    return JSON.parse(localStorage.getItem('nori_posts') || '[]');
}

function salvarPosts(posts) {
    localStorage.setItem('nori_posts', JSON.stringify(posts));
}

let imagemAtual = "";

function previewImagem(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        imagemAtual = ev.target.result;
        const preview = document.getElementById('previewPost');
        preview.src = imagemAtual;
        preview.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

function publicarPost() {
    const texto = document.getElementById('campoTexto').value.trim();
    const nick = getUsuarioLogado();
    
    if (!nick) return alert('Faça login primeiro!');
    if (!texto && !imagemAtual) return alert('Escreva algo ou adicione uma imagem!');

    const posts = getPosts();
    posts.unshift({
        id: Date.now(),
        autor: nick,
        texto: texto,
        imagem: imagemAtual || '',
        timestamp: Date.now(),
        likes: [],
        comentarios: []
    });
    
    salvarPosts(posts);
    
    document.getElementById('campoTexto').value = '';
    document.getElementById('imagemPost').value = '';
    const preview = document.getElementById('previewPost');
    preview.style.display = 'none';
    preview.src = '';
    imagemAtual = '';
    
    renderizarPosts();
}

function renderizarPosts() {
    const container = document.getElementById('postsContainer');
    const posts = getPosts();
    const userLogado = getUsuarioLogado();
    const todosPerfis = JSON.parse(localStorage.getItem('nori_perfis') || '{}');
    
    if (posts.length === 0) {
        container.innerHTML = `
            <div style="text-align:center; padding:40px; color:#666;">
                <p style="font-size:1.1rem;">📭 Nenhum post ainda.</p>
                <p style="font-size:0.9rem; margin-top:10px;">Seja o primeiro a postar!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = posts.map(post => {
        const autorNick = post.autor;
        const perfilAutor = todosPerfis[autorNick];
        
        // LÓGICA DA FOTO DO AUTOR DO POST
        const avatarConteudo = (perfilAutor && perfilAutor.foto)
            ? `<img src="${perfilAutor.foto}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`
            : autorNick.charAt(0).toUpperCase();

        const liked = post.likes.includes(userLogado);
        const podeDeletar = post.autor === userLogado;
        const tempo = tempoRelativo(post.timestamp);
        
        let html = '';
        html += '<article class="post" data-id="' + post.id + '">';
        html += '<div class="post-header">';
        html += '<div class="avatar">' + avatarConteudo + '</div>';
        html += '<div class="info">';
        html += '<div class="usuario">' + escapeHtml(post.autor) + '</div>';
        html += '<div class="nick">@' + escapeHtml(post.autor) + ' · ' + tempo + '</div>';
        html += '</div>';
        if (podeDeletar) {
            html += '<button class="delete-post" onclick="deletarPost(' + post.id + ')">🗑️</button>';
        }
        html += '</div>';
        
        if (post.imagem) {
            html += '<img src="' + post.imagem + '" class="imagem-post" alt="Post" onerror="this.style.display=\'none\'">';
        }
        
        html += '<div class="acoes">';
        html += '<button class="btn-like ' + (liked ? 'curtido' : '') + '" onclick="toggleLike(' + post.id + ')">';
        html += (liked ? '❤️' : '🤍') + ' ' + post.likes.length;
        html += '</button>';
        html += '<button class="btn-comentar" onclick="focarComentario(' + post.id + ')">';
        html += '💬 ' + post.comentarios.length;
        html += '</button>';
        html += '<button class="btn-compartilhar" onclick="compartilharPost()">↪ Compartilhar</button>';
        html += '</div>';
        
        if (post.texto) {
            html += '<div class="texto-post">' + escapeHtml(post.texto) + '</div>';
        }
        
        html += '<div class="comentarios-area">';
        html += '<div class="lista-comentarios">';
        post.comentarios.forEach(c => {
            html += '<div><strong>@' + escapeHtml(c.autor) + ':</strong> ' + escapeHtml(c.texto) + '</div>';
        });
        html += '</div>';
        html += '<div class="novo-comentario">';
        html += '<input type="text" class="input-comentario" id="input-' + post.id + '" placeholder="Escreva um comentário..." onkeypress="if(event.key===\'Enter\') comentar(' + post.id + ')">';
        html += '<button class="enviar-comentario" onclick="comentar(' + post.id + ')">Enviar</button>';
        html += '</div>';
        html += '</div>';
        html += '</article>';
        
        return html;
    }).join('');
}

// =================================
// AÇÕES DOS POSTS
// =================================
function toggleLike(id) {
    const user = getUsuarioLogado();
    if (!user) return;
    const posts = getPosts();
    const post = posts.find(p => p.id === id);
    if (!post) return;
    
    const idx = post.likes.indexOf(user);
    if (idx === -1) post.likes.push(user);
    else post.likes.splice(idx, 1);
    
    salvarPosts(posts);
    renderizarPosts();
}

function deletarPost(id) {
    const user = getUsuarioLogado();
    const posts = getPosts();
    const post = posts.find(p => p.id === id);
    if (!post || post.autor !== user) return alert('Sem permissão!');
    if (!confirm('Deletar este post?')) return;
    
    salvarPosts(posts.filter(p => p.id !== id));
    renderizarPosts();
}

function comentar(id) {
    const user = getUsuarioLogado();
    if (!user) return;
    const input = document.getElementById('input-' + id);
    const texto = input.value.trim();
    if (!texto) return;
    
    const posts = getPosts();
    const post = posts.find(p => p.id === id);
    if (!post) return;
    
    post.comentarios.push({ autor: user, texto: texto, timestamp: Date.now() });
    salvarPosts(posts);
    renderizarPosts();
}

function focarComentario(id) {
    const inp = document.getElementById('input-' + id);
    if (inp) inp.focus();
}

function compartilharPost() {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(location.href);
        alert('Link copiado!');
    } else {
        alert('Copie o link: ' + location.href);
    }
}

// =================================
// UTILITÁRIOS
// =================================
function tempoRelativo(ts) {
    const diff = Date.now() - ts;
    const s = Math.floor(diff / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    const d = Math.floor(h / 24);
    
    if (s < 60) return 'agora';
    if (m < 60) return 'há ' + m + ' min';
    if (h < 24) return 'há ' + h + 'h';
    if (d < 7) return 'há ' + d + 'd';
    return new Date(ts).toLocaleDateString('pt-BR');
}

function escapeHtml(t) {
    const d = document.createElement('div');
    d.textContent = t;
    return d.innerHTML;
}

// =================================
// CONFIGURAR EVENTOS
// =================================
function configurarEventos() {
    const inputImg = document.getElementById('imagemPost');
    if (inputImg) inputImg.addEventListener('change', previewImagem);
    
    const btnPub = document.querySelector('.btn-publicar');
    if (btnPub) btnPub.addEventListener('click', publicarPost);
    
    const inputPesq = document.getElementById('pesquisa');
    if (inputPesq) inputPesq.addEventListener('keyup', (e) => {
        const valor = e.target.value.toLowerCase();
        const posts = document.querySelectorAll('.post');
        posts.forEach(post => {
            const texto = post.innerText.toLowerCase();
            post.style.display = texto.includes(valor) ? 'block' : 'none';
        });
    });
}
