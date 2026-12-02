const PHONE = "5511957641012";

function waLink(product) {
  const text = product
    ? `Olá, Brito Criações! Vim pelo catálogo de Natal e quero pedir: ${product}. A personalização é: `
    : "Olá, Brito Criações! Vim pelo catálogo de Natal e quero fazer um pedido.";
  return `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
}

function shareLink() {
  const text = `Natal da Brito Criações. Canecas, camisetas, garrafas e bolas personalizadas. Veja o catálogo e peça pelo WhatsApp: ${location.href}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

const labels = {
  todos: "peças neste Natal",
  canecas: "canecas",
  camisetas: "camisetas",
  garrafas: "garrafas",
  bolas: "bolas de Natal",
  kits: "kits"
};

function applyFilter(filter) {
  const cards = document.querySelectorAll(".card");
  let total = 0;
  cards.forEach((card) => {
    const show = filter === "todos" || card.dataset.cat === filter;
    card.hidden = !show;
    if (show) total += 1;
  });
  document.querySelectorAll(".chip").forEach((chip) => {
    const on = chip.dataset.filter === filter;
    chip.classList.toggle("on", on);
    chip.setAttribute("aria-pressed", String(on));
  });
  const count = document.querySelector("#contagem");
  if (count) count.textContent = `${total} ${labels[filter] || "peças"}`;
}

function openFrom(card) {
  const modal = document.querySelector("#produto");
  const art = modal.querySelector(".modal-art");
  art.innerHTML = "";
  art.dataset.cat = card.dataset.cat;
  art.append(card.querySelector(".piece").cloneNode(true));

  modal.querySelector(".eyebrow").textContent = card.querySelector(".eyebrow").textContent;
  modal.querySelector("h3").textContent = card.querySelector("h3").textContent;
  modal.querySelector(".desc").textContent = card.querySelector(".more").textContent;

  const list = modal.querySelector(".opts");
  list.innerHTML = "";
  card.querySelectorAll(".opts li").forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item.textContent;
    list.append(li);
  });

  const order = modal.querySelector(".js-order");
  order.href = waLink(card.dataset.product);
  modal.showModal();
  document.body.classList.add("lock");
}

function toast(message) {
  const el = document.querySelector("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}

function startCountdown() {
  const natal = new Date("2026-12-25T00:00:00-03:00").getTime();
  const parts = {
    d: document.querySelector("#dias"),
    h: document.querySelector("#horas"),
    m: document.querySelector("#minutos"),
    s: document.querySelector("#segundos")
  };
  const label = document.querySelector("#count-label");

  function tick() {
    const diff = natal - Date.now();
    if (diff <= 0) {
      parts.d.textContent = "0";
      parts.h.textContent = "0";
      parts.m.textContent = "0";
      parts.s.textContent = "0";
      label.textContent = "Feliz Natal. Ainda dá para pedir uma peça para começar o ano.";
      return;
    }
    const total = Math.floor(diff / 1000);
    parts.d.textContent = Math.floor(total / 86400);
    parts.h.textContent = String(Math.floor((total % 86400) / 3600)).padStart(2, "0");
    parts.m.textContent = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
    parts.s.textContent = String(total % 60).padStart(2, "0");
  }

  tick();
  setInterval(tick, 1000);
}

function startSnow() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sky = document.querySelector(".snow");
  if (!sky) return;
  const cores = ["#ffe14d", "#ffffff", "#00b4dc", "#e10673"];
  const total = window.innerWidth < 720 ? 14 : 28;
  for (let i = 0; i < total; i += 1) {
    const flake = document.createElement("span");
    flake.className = "flake";
    const size = 4 + Math.random() * 7;
    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.background = cores[i % cores.length];
    flake.style.opacity = String(0.45 + Math.random() * 0.5);
    flake.style.animationDuration = `${8 + Math.random() * 10}s`;
    flake.style.animationDelay = `${-Math.random() * 12}s`;
    sky.append(flake);
  }
}

document.querySelectorAll(".js-wa").forEach((link) => {
  link.href = waLink(link.dataset.product || "");
});

const share = document.querySelector("#compartilhar");
if (share) share.href = shareLink();

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => applyFilter(chip.dataset.filter));
});

document.querySelector("#catalogo-grid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-open]");
  if (!button) return;
  openFrom(button.closest(".card"));
});

document.querySelectorAll("[data-jump]").forEach((link) => {
  link.addEventListener("click", () => {
    applyFilter("todos");
    const card = document.querySelector(link.getAttribute("href"));
    if (!card) return;
    card.classList.remove("pulse");
    window.requestAnimationFrame(() => card.classList.add("pulse"));
  });
});

const modal = document.querySelector("#produto");
modal.addEventListener("click", (event) => {
  if (event.target === modal) modal.close();
});
modal.addEventListener("close", () => document.body.classList.remove("lock"));
document.querySelector(".modal-x").addEventListener("click", () => modal.close());

const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
});
nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
  });
});

document.querySelector("#copiar").addEventListener("click", async () => {
  const url = location.href;
  try {
    await navigator.clipboard.writeText(url);
    toast("Link do catálogo copiado");
  } catch {
    toast("Copie o endereço do navegador para compartilhar");
  }
});

applyFilter("todos");
startCountdown();
startSnow();
