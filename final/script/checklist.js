import { iniciarNavegacao } from "./main.js";

iniciarNavegacao();

const CHAVE_CHECKLIST = "aerodrone_checklist_v1";
const CHAVE_MISSOES = "aerodrone_missoes_v1";

const checkboxes = document.querySelectorAll(".item-verificacao");
const textoProgresso = document.querySelector("#texto-progresso");
const barraProgresso = document.querySelector("#barra-progresso");
const btnLimparChecklist = document.querySelector("#btn-limpar-checklist");
const listaMissoes = document.querySelector("#lista-missoes");
const btnLimparMissoes = document.querySelector("#btn-limpar-missoes");
const campoData = document.querySelector("#data");

if (campoData && !campoData.value) {
    campoData.value = new Date().toISOString().split("T")[0];
}

function atualizarProgresso() {
    const total = checkboxes.length;
    const marcados = Array.from(checkboxes).filter((chk) => chk.checked).length;
    const percentual = total > 0 ? Math.round((marcados / total) * 100) : 0;

    if (textoProgresso) {
        textoProgresso.textContent = `${marcados} de ${total} itens verificados (${percentual}%)`;
    }

    if (barraProgresso) {
        barraProgresso.style.width = `${percentual}%`;
    }
}

function salvarChecklist() {
    const estado = {};
    checkboxes.forEach((chk) => {
        estado[chk.id] = chk.checked;
    });
    localStorage.setItem(CHAVE_CHECKLIST, JSON.stringify(estado));
}

function carregarChecklist() {
    const salvo = localStorage.getItem(CHAVE_CHECKLIST);
    if (!salvo) {
        atualizarProgresso();
        return;
    }

    try {
        const estado = JSON.parse(salvo);
        checkboxes.forEach((chk) => {
            chk.checked = Boolean(estado[chk.id]);
        });
    } catch (erro) {
        localStorage.removeItem(CHAVE_CHECKLIST);
    }

    atualizarProgresso();
}

function renderizarMissoes() {
    if (!listaMissoes) {
        return;
    }

    let missoes = [];
    try {
        missoes = JSON.parse(localStorage.getItem(CHAVE_MISSOES)) || [];
    } catch (erro) {
        missoes = [];
    }

    if (missoes.length === 0) {
        listaMissoes.innerHTML = "<p>Nenhuma missão registrada neste dispositivo até o momento.</p>";
        return;
    }

    listaMissoes.innerHTML = missoes.map((missao) => `
        <article class="norma-card">
            <div>
                <div style="margin-bottom: 0.5rem;">
                    <span class="orgao-tag">SARPAS</span>
                    <span class="codigo-tag">${missao.sarpas}</span>
                </div>
                <h3>${missao.aeronave}</h3>
                <ul class="norma-meta" style="margin-top: 0.5rem;">
                    <li><strong>Piloto:</strong> ${missao.piloto}</li>
                    <li><strong>Local:</strong> ${missao.local}</li>
                    <li><strong>Altitude Máxima:</strong> ${missao.altitude} m</li>
                    <li><strong>Data:</strong> ${missao.data}</li>
                    <li><strong>ARO:</strong> ${missao.observacoes || "Sem observações adicionais."}</li>
                </ul>
            </div>
        </article>
    `).join("");
}

checkboxes.forEach((chk) => {
    chk.addEventListener("change", () => {
        salvarChecklist();
        atualizarProgresso();
    });
});

if (btnLimparChecklist) {
    btnLimparChecklist.addEventListener("click", () => {
        checkboxes.forEach((chk) => {
            chk.checked = false;
        });
        localStorage.removeItem(CHAVE_CHECKLIST);
        atualizarProgresso();
    });
}

if (btnLimparMissoes) {
    btnLimparMissoes.addEventListener("click", () => {
        localStorage.removeItem(CHAVE_MISSOES);
        renderizarMissoes();
    });
}

carregarChecklist();
renderizarMissoes();