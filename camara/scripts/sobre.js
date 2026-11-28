import { locaisMonteMor } from "../dados/locais.mjs";

document.addEventListener("DOMContentLoaded", () => {
  const anoSpan = document.getElementById("ano-copyright");
  const modificacaoSpan = document.getElementById("ultima-modificacao");
  const btnHamburguer = document.getElementById("btn-hamburguer");
  const listaMenu = document.getElementById("lista-menu");
  const btnModoEscuro = document.getElementById("modo-escuro");

  if (anoSpan) {
    anoSpan.textContent = String(new Date().getFullYear());
  }

  if (modificacaoSpan) {
    modificacaoSpan.textContent = document.lastModified;
  }

  if (btnHamburguer && listaMenu) {
    btnHamburguer.addEventListener("click", () => {
      const aberto = listaMenu.classList.toggle("aberto");
      btnHamburguer.setAttribute("aria-expanded", String(aberto));
    });
  }

  if (btnModoEscuro) {
    btnModoEscuro.addEventListener("click", () => {
      document.body.classList.toggle("dark-mode");
    });
  }

  function exibirMensagemVisita() {
    const mensagemEl = document.getElementById("mensagem-visita");
    if (!mensagemEl) return;

    const chaveStorage = "ultimaVisitaMonteMor";
    const agora = Date.now();
    const ultimaVisita = window.localStorage.getItem(chaveStorage);
    const msPorDia = 1000 * 60 * 60 * 24;

    if (!ultimaVisita) {
      mensagemEl.textContent = "Boas-vindas! Entre em contato conosco caso tenha alguma dúvida.";
    } else {
      const diferencaMs = agora - Number(ultimaVisita);
      if (diferencaMs < msPorDia) {
        mensagemEl.textContent = "Já voltou? Que legal!";
      } else {
        const dias = Math.floor(diferencaMs / msPorDia);
        const unidade = dias === 1 ? "dia" : "dias";
        mensagemEl.textContent = `Seu último acesso foi há ${dias} ${unidade}.`;
      }
    }

    window.localStorage.setItem(chaveStorage, String(agora));
  }

  function renderizarLocais() {
    const galeria = document.getElementById("galeria-locais");
    const modal = document.getElementById("modal-local");
    const modalTitulo = document.getElementById("titulo-modal-local");
    const modalEndereco = document.getElementById("modal-local-endereco");
    const modalDescricao = document.getElementById("modal-local-descricao");
    const modalDetalhes = document.getElementById("modal-local-detalhes");
    const btnFecharModal = document.getElementById("btn-fechar-modal-local");

    if (!galeria) return;

    let ultimoBotaoFocado = null;
    const fragmento = document.createDocumentFragment();

    locaisMonteMor.forEach((local, indice) => {
      const cartao = document.createElement("article");
      cartao.className = "cartao-local";
      cartao.style.gridArea = local.id;

      const titulo = document.createElement("h2");
      titulo.textContent = local.nome;

      const figura = document.createElement("figure");
      const imagem = document.createElement("img");
      imagem.src = `imagens/${local.imagem}`;
      imagem.alt = `${local.nome} em Monte Mor`;
      imagem.width = 300;
      imagem.height = 200;
      if (indice >= 2) {
        imagem.loading = "lazy";
      }
      imagem.decoding = "async";
      figura.appendChild(imagem);

      const endereco = document.createElement("address");
      endereco.textContent = local.endereco;

      const descricao = document.createElement("p");
      descricao.textContent = local.descricao;

      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "botao-modal";
      botao.textContent = "Saiba mais";
      botao.setAttribute("aria-haspopup", "dialog");

      botao.addEventListener("click", () => {
        if (modal && typeof modal.showModal === "function") {
          ultimoBotaoFocado = botao;
          if (modalTitulo) modalTitulo.textContent = local.nome;
          if (modalEndereco) modalEndereco.textContent = local.endereco;
          if (modalDescricao) modalDescricao.textContent = local.descricao;
          if (modalDetalhes) modalDetalhes.textContent = local.detalhes;
          modal.showModal();
        }
      });

      cartao.append(titulo, figura, endereco, descricao, botao);
      fragmento.appendChild(cartao);
    });

    galeria.replaceChildren(fragmento);

    if (btnFecharModal && modal) {
      btnFecharModal.addEventListener("click", () => modal.close());

      modal.addEventListener("click", (evento) => {
        const rect = modal.getBoundingClientRect();
        const fora =
          evento.clientX < rect.left ||
          evento.clientX > rect.right ||
          evento.clientY < rect.top ||
          evento.clientY > rect.bottom;
        if (fora) modal.close();
      });

      modal.addEventListener("close", () => {
        if (ultimoBotaoFocado && typeof ultimoBotaoFocado.focus === "function") {
          ultimoBotaoFocado.focus();
          ultimoBotaoFocado = null;
        }
      });
    }
  }

  exibirMensagemVisita();
  renderizarLocais();
});