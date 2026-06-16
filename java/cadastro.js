document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formCadastro");
    const nick = document.getElementById("nick");
    const email = document.getElementById("email");
    const dia = document.getElementById("dia");
    const mes = document.getElementById("mes");
    const ano = document.getElementById("ano");
    const senha = document.getElementById("senha");
    const confirmarSenha = document.getElementById("confirmarSenha");
    
    const customAlert = document.getElementById("customAlert");
    const modalMessage = document.getElementById("modalMessage");
    const closeModalBtn = document.getElementById("closeModalBtn");
    
    let redirecionarAoFechar = false;

    // Pular automaticamente para o próximo campo
    dia.addEventListener("input", () => {
        if (dia.value.length >= 2) mes.focus();
    });
    mes.addEventListener("input", () => {
        if (mes.value.length >= 2) ano.focus();
    });

    function mostrarAviso(texto, sucesso = false) {
        modalMessage.innerHTML = texto;
        customAlert.classList.add("active");
        redirecionarAoFechar = sucesso;
    }

    function fecharModal() {
        customAlert.classList.remove("active");
        if (redirecionarAoFechar) {
            window.location.href = "explorar.html";
        }
    }

    closeModalBtn.addEventListener("click", fecharModal);

    // Fechar ao clicar fora
    customAlert.addEventListener("click", (e) => {
        if (e.target === customAlert) fecharModal();
    });

    // Validação do Formulário
    form.addEventListener("submit", (e) => {
        e.preventDefault(); 

        const diaVal = parseInt(dia.value);
        const mesVal = parseInt(mes.value);
        const anoVal = parseInt(ano.value);

        // Validação do nick
        if (nick.value.trim().length < 3) {
            mostrarAviso("⚠️ Nome de usuário inválido!<br>Deve ter pelo menos 3 caracteres.");
            nick.focus();
            return;
        }

        // Validação do email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.value)) {
            mostrarAviso("⚠️ E-mail inválido!<br>Digite um e-mail válido.");
            email.focus();
            return;
        }

        // Validação da data
        if (isNaN(diaVal) || isNaN(mesVal) || isNaN(anoVal) || 
            diaVal < 1 || diaVal > 31 || 
            mesVal < 1 || mesVal > 12 || 
            anoVal < 1900 || anoVal > 2024) {
            mostrarAviso("⚠️ Data de nascimento inválida!<br>Preencha dia, mês e ano corretamente.");
            dia.focus();
            return;
        }

        // Validar se a data existe
        const dataNasc = new Date(anoVal, mesVal - 1, diaVal);
        if (dataNasc.getDate() !== diaVal || dataNasc.getMonth() !== mesVal - 1) {
            mostrarAviso("⚠️ Data de nascimento inválida!<br>Esta data não existe.");
            dia.focus();
            return;
        }

        // Não pode ser no futuro
        const hoje = new Date();
        if (dataNasc > hoje) {
            mostrarAviso("⚠️ Data de nascimento no futuro!<br>Digite uma data válida.");
            return;
        }

        // 🚫 VALIDAÇÃO DE IDADE (16+ ANOS)
        let idade = hoje.getFullYear() - dataNasc.getFullYear();
        const mesAtual = hoje.getMonth();
        const diaAtual = hoje.getDate();

        if (mesAtual < (mesVal - 1) || (mesAtual === (mesVal - 1) && diaAtual < diaVal)) {
            idade--;
        }

        if (idade < 16) {
            mostrarAviso("🚫 Cadastro negado!<br>Você precisa ter pelo menos <strong>16 anos</strong> para se cadastrar no NORI.<br><br>Idade calculada: <strong>" + idade + " anos</strong>.");
            return;
        }

        // Validação da senha
        if (senha.value.length < 4) {
            mostrarAviso("⚠️ Senha muito curta!<br>Deve ter pelo menos 4 caracteres.");
            senha.focus();
            return;
        }

        // Confirmação de senha
        if (senha.value !== confirmarSenha.value) {
            mostrarAviso("⚠️ As senhas não coincidem!<br>Digite a mesma senha nos dois campos.");
            confirmarSenha.focus();
            return;
        }

        // Salvar no localStorage
        const usuarios = JSON.parse(localStorage.getItem('nori_usuarios') || '{}');
        
        if (usuarios[nick.value.trim()]) {
            mostrarAviso("⚠️ Este nome de usuário já existe!<br>Escolha outro.");
            nick.focus();
            return;
        }

        usuarios[nick.value.trim()] = {
            senha: senha.value,
            email: email.value,
            nascimento: { dia: diaVal, mes: mesVal, ano: anoVal },
            criadoEm: Date.now()
        };

        localStorage.setItem('nori_usuarios', JSON.stringify(usuarios));
        localStorage.setItem('nori_user_logado', nick.value.trim());

        mostrarAviso("✨ Cadastro realizado com sucesso!<br>Bem-vindo à NORI, <strong>" + nick.value.trim() + "</strong>!", true);
    });
});
