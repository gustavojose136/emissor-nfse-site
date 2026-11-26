// Emissor NFS-e: animações da página e dados do download.
//  - A nota da abertura se monta e recebe o selo de autorizada (uma vez ao abrir; "Emitir outra" repete).
//  - A conversa do plano Cloud toca quando a seção aparece na tela (uma vez).
//  - versao.json (gerado por tools/atualizar-download.ps1) atualiza links, versão, tamanho e SHA-256 do instalador.
//  - Com "reduzir movimento" ligado no sistema, tudo já aparece no estado final.

const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const espera = (ms) => new Promise((ok) => setTimeout(ok, reduzir ? 0 : ms));
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

// ------------------------------------------------------------------ a nota que se monta

const nota = document.querySelector("[data-nota]");
const valor = document.querySelector("[data-valor]");
const numero = document.querySelector("[data-numero]");
const chave = document.querySelector("[data-chave]");
const repetir = document.querySelector("[data-repetir]");
let emissoes = 0;

function contarValor(ate, duracao) {
  if (reduzir) { valor.textContent = moeda.format(ate); return Promise.resolve(); }
  return new Promise((ok) => {
    const inicio = performance.now();
    const passo = (agora) => {
      const t = Math.min(1, (agora - inicio) / duracao);
      const suave = 1 - Math.pow(1 - t, 4);
      valor.textContent = moeda.format(ate * suave);
      if (t < 1) requestAnimationFrame(passo); else ok();
    };
    requestAnimationFrame(passo);
  });
}

async function emitir() {
  const n = 148 + emissoes;
  emissoes += 1;
  repetir.hidden = true;
  numero.textContent = n;
  chave.textContent = `Chave 4216 2062 0261 1260 0014 8000 0000 ${String(n).padStart(4, "0")}`;
  valor.textContent = moeda.format(0);
  nota.dataset.estado = "vazia";
  await espera(1100);
  nota.dataset.estado = "preenchendo";
  await espera(950);
  await contarValor(1850, 1100);
  await espera(250);
  nota.dataset.estado = "autorizada";
  await espera(1400);
  repetir.hidden = false;
}

if (nota) {
  // Começa quando a nota aparece (no celular ela fica abaixo da dobra; no computador, já ao abrir).
  if (reduzir || !("IntersectionObserver" in window)) {
    emitir();
  } else {
    const observador = new IntersectionObserver((entradas) => {
      if (entradas.some((e) => e.isIntersecting)) {
        observador.disconnect();
        emitir();
      }
    }, { threshold: 0.35 });
    observador.observe(nota);
  }
  repetir.addEventListener("click", emitir);

  // Reflexo e inclinação acompanham o ponteiro (só com mouse e sem "reduzir movimento").
  if (!reduzir && window.matchMedia("(pointer: fine)").matches) {
    nota.addEventListener("pointermove", (e) => {
      const r = nota.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      nota.style.setProperty("--px", `${x * 100}%`);
      nota.style.setProperty("--py", `${y * 100}%`);
      nota.style.setProperty("--ry", `${(x - 0.5) * 7}deg`);
      nota.style.setProperty("--rx", `${(0.5 - y) * 6}deg`);
    });
    nota.addEventListener("pointerleave", () => {
      nota.style.setProperty("--ry", "0deg");
      nota.style.setProperty("--rx", "0deg");
    });
  }
}

// ------------------------------------------------------------------ o sistema por dentro (telas reais)

const abas = [...document.querySelectorAll(".tour-item")];
const janela = document.querySelector(".janela");
const resumoMovel = document.querySelector("[data-resumo-movel]");

function mostrarTela(aba, focar = false) {
  const nome = aba.dataset.tela;
  abas.forEach((a) => {
    const ativa = a === aba;
    a.setAttribute("aria-selected", String(ativa));
    a.tabIndex = ativa ? 0 : -1;
  });
  janela.querySelectorAll("[data-tela-img]").forEach((img) => { img.hidden = img.dataset.telaImg !== nome; });
  janela.dataset.telaAtual = nome;
  janela.setAttribute("aria-labelledby", aba.id);
  if (resumoMovel) resumoMovel.textContent = aba.querySelector(".tour-resumo").textContent;
  if (focar) aba.focus();
}

if (janela && abas.length) {
  abas.forEach((aba) => aba.addEventListener("click", () => mostrarTela(aba)));
  // Setas do teclado andam entre as tarefas, como numa lista de abas.
  document.querySelector(".tour-lista").addEventListener("keydown", (e) => {
    const i = abas.indexOf(document.activeElement);
    if (i < 0) return;
    const passo = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (passo) { e.preventDefault(); mostrarTela(abas[(i + passo + abas.length) % abas.length], true); }
    if (e.key === "Home") { e.preventDefault(); mostrarTela(abas[0], true); }
    if (e.key === "End") { e.preventDefault(); mostrarTela(abas[abas.length - 1], true); }
  });
  mostrarTela(abas[0]);

  // Clique na tela: abre em tamanho grande.
  const ampliada = document.querySelector("[data-ampliada]");
  document.querySelector("[data-ampliar]").addEventListener("click", () => {
    const atual = janela.querySelector("[data-tela-img]:not([hidden])");
    const img = ampliada.querySelector("img");
    img.src = atual.src;
    img.alt = atual.alt;
    ampliada.showModal();
  });
  ampliada.querySelector("[data-fechar]").addEventListener("click", () => ampliada.close());
  ampliada.addEventListener("click", (e) => { if (e.target === ampliada) ampliada.close(); });
}

// ------------------------------------------------------------------ conversa do plano Cloud

const conversa = document.querySelector("[data-conversa]");
const digitando = document.querySelector("[data-digitando]");
const status = document.querySelector("[data-status]");

async function tocarConversa() {
  const mensagens = [...conversa.querySelectorAll(".msg")];
  for (const msg of mensagens) {
    if (msg.classList.contains("bot")) {
      digitando.classList.add("ativo");
      status.textContent = "digitando…";
      await espera(msg.classList.contains("msg-ok") ? 1500 : 900);
      digitando.classList.remove("ativo");
      status.textContent = "online";
    } else {
      await espera(700);
    }
    msg.classList.add("visivel");
  }
}

if (conversa) {
  if (reduzir || !("IntersectionObserver" in window)) {
    conversa.querySelectorAll(".msg").forEach((m) => m.classList.add("visivel"));
  } else {
    const observador = new IntersectionObserver((entradas) => {
      if (entradas.some((e) => e.isIntersecting)) {
        observador.disconnect();
        tocarConversa();
      }
    }, { threshold: 0.45 });
    observador.observe(conversa);
  }
}

// ------------------------------------------------------------------ dados do instalador

function formatarTamanho(bytes) {
  return `${Math.round(bytes / 1024 / 1024)} MB`;
}

fetch("versao.json", { cache: "no-store" })
  .then((r) => (r.ok ? r.json() : null))
  .then((v) => {
    if (!v) return;
    document.querySelectorAll("[data-download]").forEach((a) => { a.href = v.arquivo; });
    document.querySelectorAll("[data-versao-texto]").forEach((el) => { el.textContent = `Versão ${v.versao}`; });
    document.querySelectorAll("[data-tamanho-texto]").forEach((el) => { el.textContent = formatarTamanho(v.bytes); });
    const rodape = document.querySelector("[data-versao-rodape]");
    // "2026-11-26" sem horário seria lido como UTC (e viraria o dia anterior no Brasil): monta a data à mão.
    const [ano, mes, dia] = String(v.data).split("-");
    if (rodape) rodape.textContent = `Versão ${v.versao} para Windows, de ${dia}/${mes}/${ano}`;
    const verificacao = document.querySelector("[data-verificacao]");
    if (verificacao && v.sha256) {
      verificacao.querySelector("[data-sha]").textContent = v.sha256;
      verificacao.hidden = false;
    }
  })
  .catch(() => { /* sem versao.json: ficam os valores escritos na página */ });
