import { iniciarNavegacao } from "./main.js";

iniciarNavegacao();

const containerNormas = document.querySelector("#lista-normas");
const contadorNormas = document.querySelector("#contador-normas");
const botoesFiltro = document.querySelectorAll(".btn-filtro");
const modalNorma = document.querySelector("#modal-norma");
const modalOrgao = document.querySelector("#modal-orgao");
const modalCodigo = document.querySelector("#modal-codigo");
const modalTitulo = document.querySelector("#modal-titulo");
const modalCategoria = document.querySelector("#modal-categoria");
const modalPeso = document.querySelector("#modal-peso");
const modalDetalhes = document.querySelector("#modal-detalhes");
const modalPenalidade = document.querySelector("#modal-penalidade");
const btnFecharModal = document.querySelector("#btn-fechar-modal");

let todasNormas = [];

function abrirDetalhesNorma(norma) {
    if (!modalNorma) {
        return;
    }

    if (modalOrgao) {
        modalOrgao.textContent = norma.orgao;
    }
    if (modalCodigo) {
        modalCodigo.textContent = norma.codigo;
    }
    if (modalTitulo) {
        modalTitulo.textContent = norma.titulo;
    }
    if (modalCategoria) {
        modalCategoria.textContent = norma.categoria;
    }
    if (modalPeso) {
        modalPeso.textContent = norma.nivelRisco;
    }
    if (modalDetalhes) {
        modalDetalhes.textContent = norma.resumo;
    }
    if (modalPenalidade) {
        modalPenalidade.textContent = norma.penalidade;
    }

    if (typeof modalNorma.showModal === "function") {
        modalNorma.showModal();
    }
}

function renderizarNormas(lista) {
    if (!containerNormas) {
        return;
    }

    if (contadorNormas) {
        contadorNormas.textContent = `Exibindo ${lista.length} de ${todasNormas.length} diretrizes regulatórias`;
    }

    if (lista.length === 0) {
        containerNormas.innerHTML = "<p>Nenhuma norma encontrada para o filtro selecionado.</p>";
        return;
    }

    containerNormas.innerHTML = lista.map((norma) => `
        <article class="norma-card">
            <div>
                <div style="margin-bottom: 0.5rem;">
                    <span class="orgao-tag">${norma.orgao}</span>
                    <span class="codigo-tag">${norma.codigo}</span>
                </div>
                <h3>${norma.titulo}</h3>
                <ul class="norma-meta" style="margin-top: 0.5rem;">
                    <li><strong>Categoria:</strong> ${norma.categoria}</li>
                    <li><strong>Aplicação:</strong> ${norma.nivelRisco}</li>
                    <li><strong>Exigência:</strong> ${norma.requisito}</li>
                </ul>
            </div>
            <button type="button" class="btn btn-secundario btn-detalhes" data-id="${norma.id}">Ver Detalhes da Norma</button>
        </article>
    `).join("");

    const botoesDetalhes = containerNormas.querySelectorAll(".btn-detalhes");
    botoesDetalhes.forEach((btn) => {
        btn.addEventListener("click", () => {
            const idNorma = Number(btn.dataset.id);
            const encontrada = todasNormas.find((item) => item.id === idNorma);
            if (encontrada) {
                abrirDetalhesNorma(encontrada);
            }
        });
    });
}

async function carregarNormas() {
    try {
        const resposta = await fetch("data/normas.json");
        if (!resposta.ok) {
            throw new Error("Erro ao carregar normas.json");
        }

        todasNormas = await resposta.json();
        renderizarNormas(todasNormas);
    } catch (erro) {
        if (containerNormas) {
            containerNormas.innerHTML = "<p>Não foi possível carregar as normas regulatórias no momento.</p>";
        }
    }
}

botoesFiltro.forEach((botao) => {
    botao.addEventListener("click", () => {
        botoesFiltro.forEach((b) => b.classList.remove("ativo"));
        botao.classList.add("ativo");

        const filtro = botao.dataset.orgao;
        if (filtro === "TODOS") {
            renderizarNormas(todasNormas);
        } else {
            const filtradas = todasNormas.filter((norma) => norma.orgao === filtro);
            renderizarNormas(filtradas);
        }
    });
});

if (btnFecharModal && modalNorma) {
    btnFecharModal.addEventListener("click", () => {
        modalNorma.close();
    });
}

if (modalNorma) {
    modalNorma.addEventListener("click", (evento) => {
        const rect = modalNorma.getBoundingClientRect();
        const clicouFora =
            evento.clientX < rect.left ||
            evento.clientX > rect.right ||
            evento.clientY < rect.top ||
            evento.clientY > rect.bottom;

        if (clicouFora) {
            modalNorma.close();
        }
    });
}

carregarNormas();