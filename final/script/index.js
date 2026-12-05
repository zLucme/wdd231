import { iniciarNavegacao } from "./main.js";

iniciarNavegacao();

const CHAVE_ULTIMO_LOCAL = "aerodrone_ultimo_local_v1";

const statusLocalizacao = document.querySelector("#status-localizacao");
const valorLocal = document.querySelector("#valor-local");
const valorVento = document.querySelector("#valor-vento");
const valorRajada = document.querySelector("#valor-rajada");
const valorTemp = document.querySelector("#valor-temp");
const badgeSeguranca = document.querySelector("#badge-seguranca");
const btnLocalizar = document.querySelector("#btn-localizar");
const formCoordenadas = document.querySelector("#form-coordenadas");
const inputLat = document.querySelector("#input-lat");
const inputLon = document.querySelector("#input-lon");
const mapaFrame = document.querySelector("#mapa-frame");

function avaliarCondicoesVoo(vento, rajada) {
    if (vento > 35 || rajada > 45) {
        return {
            classe: "status-perigo",
            rotulo: "Voo Não Recomendado — Vento Forte"
        };
    }

    if (vento > 20 || rajada > 28) {
        return {
            classe: "status-alerta",
            rotulo: "Atenção — Vento Moderado (Manter VLOS)"
        };
    }

    return {
        classe: "status-seguro",
        rotulo: "Condições Favoráveis para Voo"
    };
}

function atualizarMapa(lat, lon) {
    if (!mapaFrame) {
        return;
    }

    const delta = 0.015;
    const bbox = `${(lon - delta).toFixed(4)},${(lat - delta).toFixed(4)},${(lon + delta).toFixed(4)},${(lat + delta).toFixed(4)}`;
    const marcador = `${lat.toFixed(4)},${lon.toFixed(4)}`;

    mapaFrame.src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${marcador}`;
}

async function obterNomeCidade(lat, lon) {
    try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=12`;
        const resposta = await fetch(url, {
            headers: {
                "Accept-Language": "pt-BR"
            }
        });
        if (!resposta.ok) {
            return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        }
        const dados = await resposta.json();
        const addr = dados.address || {};
        const cidade = addr.city || addr.town || addr.village || addr.municipality || "";
        const estado = addr.state || "";
        if (cidade && estado) {
            return `${cidade} - ${estado}`;
        }
        return cidade || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    } catch (erro) {
        return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    }
}

async function carregarTelemetria(lat, lon, nomeInformado = "") {
    if (inputLat) {
        inputLat.value = lat.toFixed(4);
    }
    if (inputLon) {
        inputLon.value = lon.toFixed(4);
    }

    atualizarMapa(lat, lon);

    if (statusLocalizacao) {
        statusLocalizacao.textContent = "Atualizando telemetria meteorológica...";
    }

    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,wind_gusts_10m&wind_speed_unit=kmh`;
        const [respostaClima, nomeResolvido] = await Promise.all([
            fetch(url),
            nomeInformado ? Promise.resolve(nomeInformado) : obterNomeCidade(lat, lon)
        ]);

        if (!respostaClima.ok) {
            throw new Error("Falha ao obter dados climáticos.");
        }

        const dados = await respostaClima.json();
        const atual = dados.current;
        const temperatura = Number(atual.temperature_2m);
        const vento = Number(atual.wind_speed_10m);
        const rajada = Number(atual.wind_gusts_10m);

        if (valorLocal) {
            valorLocal.textContent = nomeResolvido;
        }
        if (valorVento) {
            valorVento.textContent = `${vento.toFixed(1)} km/h`;
        }
        if (valorRajada) {
            valorRajada.textContent = `${rajada.toFixed(1)} km/h`;
        }
        if (valorTemp) {
            valorTemp.textContent = `${temperatura.toFixed(1)} °C`;
        }
        if (statusLocalizacao) {
            statusLocalizacao.textContent = `Coordenadas ativas: ${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        }

        const analise = avaliarCondicoesVoo(vento, rajada);
        if (badgeSeguranca) {
            badgeSeguranca.className = `status-badge ${analise.classe}`;
            badgeSeguranca.textContent = analise.rotulo;
        }

        localStorage.setItem(CHAVE_ULTIMO_LOCAL, JSON.stringify({ lat, lon, nome: nomeResolvido }));
    } catch (erro) {
        if (statusLocalizacao) {
            statusLocalizacao.textContent = "Não foi possível consultar a API climática no momento.";
        }
        if (badgeSeguranca) {
            badgeSeguranca.className = "status-badge status-alerta";
            badgeSeguranca.textContent = "Telemetria Indisponível";
        }
    }
}

if (formCoordenadas) {
    formCoordenadas.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const lat = Number(inputLat?.value);
        const lon = Number(inputLon?.value);

        if (Number.isNaN(lat) || Number.isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
            if (statusLocalizacao) {
                statusLocalizacao.textContent = "Informe valores válidos de latitude (-90 a 90) e longitude (-180 a 180).";
            }
            return;
        }

        carregarTelemetria(lat, lon);
    });
}

if (btnLocalizar) {
    btnLocalizar.addEventListener("click", () => {
        if (!navigator.geolocation) {
            if (statusLocalizacao) {
                statusLocalizacao.textContent = "Geolocalização não suportada neste navegador.";
            }
            return;
        }

        if (statusLocalizacao) {
            statusLocalizacao.textContent = "Solicitando posição GPS ao dispositivo...";
        }

        navigator.geolocation.getCurrentPosition(
            (posicao) => {
                carregarTelemetria(posicao.coords.latitude, posicao.coords.longitude);
            },
            () => {
                if (statusLocalizacao) {
                    statusLocalizacao.textContent = "Permissão de GPS negada. Utilize os campos de latitude e longitude.";
                }
            }
        );
    });
}

const salvo = localStorage.getItem(CHAVE_ULTIMO_LOCAL);
if (salvo) {
    try {
        const dadosSalvos = JSON.parse(salvo);
        carregarTelemetria(Number(dadosSalvos.lat), Number(dadosSalvos.lon), dadosSalvos.nome);
    } catch (erro) {
        carregarTelemetria(-22.9708, -46.9958, "Valinhos - São Paulo");
    }
} else {
    carregarTelemetria(-22.9708, -46.9958, "Valinhos - São Paulo");
}