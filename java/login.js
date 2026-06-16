document.addEventListener("DOMContentLoaded", () => {
    const btnEntrar = document.querySelector(".btn-entrar");
    const emailInput = document.getElementById("email");
    const senhaInput = document.getElementById("senha");
    
    // Elementos do Modal
    const modal = document.getElementById("customAlert");
    const modalMessage = document.getElementById("modalMessage");
    const closeBtn = document.getElementById("closeModalBtn");

    // Função para abrir o modal com a mensagem
    const mostrarAviso = (mensagem) => {
        modalMessage.innerText = mensagem;
        modal.classList.add("active");
    };

    // Lógica ao clicar no botão
    btnEntrar.addEventListener("click", (event) => {
        // Validação de campos vazios
        if (emailInput.value.trim() === "" || senhaInput.value.trim() === "") {
            event.preventDefault(); // Impede o redirecionamento
            mostrarAviso("⚠️ Por favor, preencha todos os campos.");
            return;
        }

        // Validação simples de e-mail
        if (!emailInput.value.includes("@")) {
            event.preventDefault(); // Impede o redirecionamento
            mostrarAviso("❌ E-mail inválido! Verifique o formato.");
            return;
        }

        // Se passar, o link funciona e vai para explorar.html
        console.log("Login validado com sucesso!");
    });

    // Fecha o modal ao clicar no botão "OK"
    closeBtn.addEventListener("click", () => {
        modal.classList.remove("active");
    });
});
