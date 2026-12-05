import { iniciarNavegacao } from "./main.js";

iniciarNavegacao();

const CHAVE_MISSOES = "aerodrone_missoes_v1";
const resumoMissao = document.querySelector("#resumo-missao");

function escaparHtml(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

function processarConfirmacao() {
    if (!resumoMissao) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const piloto = params.get("piloto")?.trim();
    const aeronave = params.get("aeronave")?.trim();
    const sarpas = params.get("sarpas")?.trim();
    const local = params.get("local")?.trim();
    const altitude = params.get("altitude")?.trim();
    const data = params.get("data")?.trim();
    const observacoes = params.get("observacoes")?.trim() || "Nenhuma observação registrada.";

    if (!piloto || !aeronave || !sarpas || !local || !altitude || !data) {
        resumoMissao.innerHTML = "<p>Nenhum plano de missão válido foi enviado. Preencha o formulário na página de Checklist e Missões.</p>";
        return;
    }

    const novaMissao = {
        id: `${sarpas}-${data}-${piloto}`,
        piloto,
        aeronave,
        sarpas,
        local,
        altitude,
        data,
        observacoes
    };

    let historico = [];
    try {
        historico = JSON.parse(localStorage.getItem(CHAVE_MISSOES)) || [];
    } catch (erro) {
        historico = [];
    }

    const jaExiste = historico.some((item) => item.id === novaMissao.id);
    if (!jaExiste) {
        historico.unshift(novaMissao);
        localStorage.setItem(CHAVE_MISSOES, JSON.stringify(historico));
    }

    resumoMissao.innerHTML = `
        <div class="norma-card">
            <div>
                <div style="margin-bottom: 0.5rem;">
                    <span class="orgao-tag">PROTOCOLO SARPAS</span>
                    <span class="codigo-tag">${escaparHtml(sarpas)}</span>
                </div>
                <h3>${escaparHtml(aeronave)}</h3>
                <ul class="norma-meta" style="margin-top: 0.65rem; font-size: 0.95rem; color: var(--cor-texto);">
                    <li><strong>Piloto em Comando:</strong> ${escaparHtml(piloto)}</li>
                    <li><strong>Local da Operação:</strong> ${escaparHtml(local)}</li>
                    <li><strong>Altitude Máxima Autorizada:</strong> ${escaparHtml(altitude)} metros</li>
                    <li><strong>Data Prevista do Voo:</strong> ${escaparHtml(data)}</li>
                    <li><strong>Avaliação de Risco Operacional (ARO):</strong> ${escaparHtml(observacoes)}</li>
                </ul>
            </div>
        </div>
    `;
}

processarConfirmacao();