let navegacaoIniciada = false;

export function iniciarNavegacao() {
    if (navegacaoIniciada) {
        return;
    }
    navegacaoIniciada = true;

    const botaoMenu = document.querySelector("#btn-menu");
    const listaMenu = document.querySelector("#menu-lista");

    if (botaoMenu && listaMenu) {
        botaoMenu.addEventListener("click", () => {
            const aberto = listaMenu.classList.toggle("aberto");
            botaoMenu.setAttribute("aria-expanded", String(aberto));
            botaoMenu.textContent = aberto ? "✕" : "☰";
        });
    }

    const paginaAtual = window.location.pathname.split("/").pop() || "index.html";
    const links = document.querySelectorAll(".menu-lista a");

    links.forEach((link) => {
        const destino = link.getAttribute("href");
        if (destino === paginaAtual) {
            link.classList.add("ativo");
            link.setAttribute("aria-current", "page");
        }
    });

    const anoElemento = document.querySelector("#ano-atual");
    if (anoElemento) {
        anoElemento.textContent = String(new Date().getFullYear());
    }
}

iniciarNavegacao();