/* =========================================================
   CONFIGURAÇÕES — ALTERE AQUI
   ========================================================= */
const CONFIG = {
  // Seu número no formato internacional, SEM + e SEM espaços
  // Ex: Brasil 11 99999-8888 → "5511999998888"
  whatsapp: "5583996173133",

  // E-mail para fallback
  email: "pedidos@lancheexpress.com.br",

  // Nome do estabelecimento
  nomeLoja: "Spider Lanches",
};

/* =========================================================
   CARDÁPIO — EDITE OS PRODUTOS AQUI
   ========================================================= */
const PRODUTOS = [
  { id: 1, nome: "X-Burger", desc: "Pão, carne, queijo, alface e tomate", preco: 18.00, categoria: "lanches" },
  { id: 2, nome: "X-Bacon", desc: "Pão, carne, queijo, bacon e molho", preco: 22.00, categoria: "lanches" },
  { id: 3, nome: "X-Tudo", desc: "Tudo que tem direito!", preco: 28.00, categoria: "lanches" },
  { id: 4, nome: "Hot Dog", desc: "Pão, salsicha, milho e batata palha", preco: 12.00, categoria: "lanches" },
  { id: 5, nome: "Batata Frita", desc: "Porção individual", preco: 10.00, categoria: "porcoes" },
  { id: 6, nome: "Refrigerante Lata", desc: "350ml gelado", preco: 6.00, categoria: "bebidas" },
  { id: 7, nome: "Combo X-Burger + Batata + Refri", desc: "O clássico completo", preco: 29.90, categoria: "combos" },
  { id: 8, nome: "Combo X-Bacon + Batata + Refri", desc: "Com bacon extra", preco: 34.90, categoria: "combos" }
];

/* =========================================================
   ESTADO
   ========================================================= */
const carrinho = {}; // { id: quantidade }

/* =========================================================
   RENDERIZAR CARDÁPIO
   ========================================================= */
const listaProdutos = document.getElementById("lista-produtos");
let categoriaAtual = "todos";

function renderizarCardapio() {
  listaProdutos.innerHTML = "";

  PRODUTOS.forEach((p) => {
    // Se não for "todos" e a categoria não bater, pula
    if (categoriaAtual !== "todos" && p.categoria !== categoriaAtual) return;

    // Garante que o carrinho tenha o item inicializado
    if (carrinho[p.id] === undefined) carrinho[p.id] = 0;

    const div = document.createElement("div");
    div.className = "produto";
    div.innerHTML = `
      <div class="produto-info">
        <strong>${p.nome}</strong>
        <span>${p.desc} — R$ ${p.preco.toFixed(2).replace(".", ",")}</span>
      </div>
      <div class="produto-controle">
        <button data-id="${p.id}" data-op="menos" ${carrinho[p.id] === 0 ? "disabled" : ""}>−</button>
        <span id="qtd-${p.id}">${carrinho[p.id]}</span>
        <button data-id="${p.id}" data-op="mais">+</button>
      </div>
    `;
    listaProdutos.appendChild(div);
  });
}

// Chama a renderização inicial
renderizarCardapio();

// Evento dos botões de categoria
document.querySelectorAll(".cat-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    // Remove "ativo" de todos
    document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("ativo"));
    // Adiciona "ativo" no clicado
    btn.classList.add("ativo");
    // Atualiza categoria e re-renderiza
    categoriaAtual = btn.dataset.categoria;
    renderizarCardapio();
  });
});
/* =========================================================
   CONTROLE DE QUANTIDADE
   ========================================================= */
listaProdutos.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const op = btn.dataset.op;

  if (op === "mais") carrinho[id]++;
  if (op === "menos" && carrinho[id] > 0) carrinho[id]--;

  atualizarUI();
});

/* =========================================================
   ATUALIZAR CARRINHO E TOTAL
   ========================================================= */
const elCarrinho = document.getElementById("carrinho");
const elTotal = document.getElementById("total");
const elVazio = document.getElementById("carrinho-vazio");

function atualizarUI() {
  // Quantidades no cardápio + botões -/+
  PRODUTOS.forEach((p) => {
    document.getElementById(`qtd-${p.id}`).textContent = carrinho[p.id];
    const btns = listaProdutos.querySelectorAll(`button[data-id="${p.id}"]`);
    btns.forEach((b) => {
      if (b.dataset.op === "menos") b.disabled = carrinho[p.id] === 0;
    });
  });

  // Carrinho
  elCarrinho.innerHTML = "";
  let total = 0;
  let temItem = false;

  PRODUTOS.forEach((p) => {
    const qtd = carrinho[p.id];
    if (qtd > 0) {
      temItem = true;
      const subtotal = qtd * p.preco;
      total += subtotal;

      const li = document.createElement("li");
      li.innerHTML = `
        <span>${qtd}x ${p.nome}</span>
        <strong>R$ ${subtotal.toFixed(2).replace(".", ",")}</strong>
      `;
      elCarrinho.appendChild(li);
    }
  });

  elVazio.style.display = temItem ? "none" : "block";
  elTotal.textContent = `R$ ${total.toFixed(2).replace(".", ",")}`;

  // Habilita/desabilita envio
  document.getElementById("btn-enviar").disabled = !temItem;
  document.getElementById("btn-email").disabled = !temItem;
}

/* =========================================================
   ENDEREÇO DINÂMICO (entrega x retirada)
   ========================================================= */
document.querySelectorAll('input[name="tipo"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    const endereco = document.getElementById("campo-endereco");
    endereco.style.display =
      document.querySelector('input[name="tipo"]:checked').value === "Entrega"
        ? "block"
        : "none";
  });
});

/* =========================================================
   TROCO (só se pagamento = dinheiro)
   ========================================================= */
document.getElementById("pagamento").addEventListener("change", (e) => {
  const campo = document.getElementById("campo-troco");
  campo.style.display = e.target.value === "Dinheiro" ? "block" : "none";
});

/* =========================================================
   MONTAR COMANDA (texto)
   ========================================================= */
function montarComanda() {
  const tipo = document.querySelector('input[name="tipo"]:checked').value;
  const pagamento = document.getElementById("pagamento").value;
  const troco = document.getElementById("troco").value.trim();
  const obs = document.getElementById("observacao").value.trim();
  const endereco = document.getElementById("endereco").value.trim();
  const nome = document.getElementById("nome").value.trim();

  let linhas = [];
  linhas.push(`*🍔 NOVO PEDIDO — ${CONFIG.nomeLoja}*`);
  linhas.push("");
  if (nome) linhas.push(`*Cliente:* ${nome}`);
  linhas.push("");

  linhas.push("*📋 ITENS:*");
  let total = 0;
  PRODUTOS.forEach((p) => {
    const qtd = carrinho[p.id];
    if (qtd > 0) {
      const sub = qtd * p.preco;
      total += sub;
      linhas.push(`• ${qtd}x ${p.nome} — R$ ${sub.toFixed(2).replace(".", ",")}`);
    }
  });

  linhas.push("");
  linhas.push(`*💰 TOTAL: R$ ${total.toFixed(2).replace(".", ",")}*`);
  linhas.push("");
  linhas.push(`*🛵 Tipo:* ${tipo}`);
  if (tipo === "Entrega" && endereco) {
    linhas.push(`*📍 Endereço:* ${endereco}`);
  }
  linhas.push(`*💳 Pagamento:* ${pagamento}`);
  if (pagamento === "Dinheiro" && troco) {
    linhas.push(`*💵 Troco para:* ${troco}`);
  }
  if (obs) {
    linhas.push("");
    linhas.push(`*📝 Observações:* ${obs}`);
  }

  return linhas.join("\n");
}

/* =========================================================
   VALIDAÇÕES
   ========================================================= */
function validar() {
  const tipo = document.querySelector('input[name="tipo"]:checked').value;
  const endereco = document.getElementById("endereco").value.trim();
  const nome = document.getElementById("nome").value.trim();

  if (!nome) {
    alert("Por favor, informe seu nome.");
    return false;
  }

  if (tipo === "Entrega" && !endereco) {
    alert("Por favor, informe o endereço de entrega.");
    return false;
  }

  return true;
}

/* =========================================================
   ENVIAR PELO WHATSAPP
   ========================================================= */
document.getElementById("btn-enviar").addEventListener("click", () => {
  if (!validar()) return;

  const texto = montarComanda();
  const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
  window.open(url, "_blank");
});

/* =========================================================
   ENVIAR POR E-MAIL (fallback)
   ========================================================= */
document.getElementById("btn-email").addEventListener("click", () => {
  if (!validar()) return;

  const texto = montarComanda().replace(/\*/g, ""); // remove * (markdown)
  const assunto = encodeURIComponent(`Pedido - ${CONFIG.nomeLoja}`);
  const corpo = encodeURIComponent(texto);

  window.location.href = `mailto:${CONFIG.email}?subject=${assunto}&body=${corpo}`;
});

/* Inicial */
atualizarUI();