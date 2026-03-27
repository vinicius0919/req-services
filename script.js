const servicos = ["Limpeza", "Manutenção", "Instalação"];
const fornecedores = ["Fornecedor A", "Fornecedor B"];

let pedidos = JSON.parse(localStorage.getItem("pedidos")) || [];

function salvarNoStorage() {
  localStorage.setItem("pedidos", JSON.stringify(pedidos));
}

function show(id) {
  document.querySelectorAll(".card").forEach((c) => c.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
  renderAprovador();
  renderConsulta();
}

function addItem() {
  const div = document.createElement("div");
  div.className = "form-item"; // ✅ CORRETO

  div.innerHTML = `
    <select class="servico">
      ${servicos.map((s) => `<option>${s}</option>`).join("")}
    </select>

    <select class="fornecedor">
      ${fornecedores.map((f) => `<option>${f}</option>`).join("")}
    </select>

    <input type="number" class="qtd" placeholder="Qtd" />
    <input type="number" class="valor" placeholder="R$" />
    <input type="text" class="total" disabled />

    <textarea class="just" placeholder="Justificativa"></textarea>

    <button class="confirmar">✔</button>
  `;

  function calcTotal() {
    const qtd = parseFloat(div.querySelector(".qtd").value);
    const valor = parseFloat(div.querySelector(".valor").value);

    div.querySelector(".total").value =
      qtd && valor ? (qtd * valor).toFixed(2) : "";
  }

  div.querySelector(".qtd").addEventListener("input", calcTotal);
  div.querySelector(".valor").addEventListener("input", calcTotal);

  div.querySelector(".confirmar").addEventListener("click", () => {
    const qtd = parseFloat(div.querySelector(".qtd").value);
    const valor = parseFloat(div.querySelector(".valor").value);

    if (!qtd || !valor) {
      alert("Preencha quantidade e valor");
      return;
    }

    const total = (qtd * valor).toFixed(2);
    div.querySelector(".total").value = total;

    div.querySelectorAll("input, select, textarea").forEach((el) => {
      el.disabled = true;
    });

    div.classList.add("confirmado");

    calcularTotalGeral();
  });

  document.getElementById("itens").appendChild(div);
}
function calcularTotalGeral() {
  const totais = [
    ...document.querySelectorAll(".form-item.confirmado .total"),
  ].map((i) => parseFloat(i.value) || 0);

  const soma = totais.reduce((a, b) => a + b, 0);

  document.getElementById("totalGeral").innerText =
    "Total: R$ " + soma.toFixed(2);
}

function salvarPedido() {
  const itens = [
    ...document.querySelectorAll("#itens .form-item.confirmado"),
  ].map((i) => ({
    servico: i.querySelector(".servico").value,
    fornecedor: i.querySelector(".fornecedor").value,
    qtd: i.querySelector(".qtd").value,
    valor: i.querySelector(".valor").value,
    total: i.querySelector(".total").value,
    justificativa: i.querySelector(".just").value,
  }));

  if (itens.length === 0) {
    alert("Adicione pelo menos um item confirmado!");
    return;
  }

  pedidos.push({
    id: Date.now(),
    data: new Date().toISOString(),
    itens,
    justGeral: document.getElementById("justGeral").value,
    status: "PENDENTE",
    retorno: "",
  });

  salvarNoStorage();

  alert("Pedido enviado!");

  document.getElementById("itens").innerHTML = "";
  document.getElementById("justGeral").value = "";

  calcularTotalGeral(); // reseta total
  addItem();
}

function renderAprovador() {
  const div = document.getElementById("listaAprovador");
  div.innerHTML = "";

  pedidos
    .filter((p) => p.status === "PENDENTE")
    .forEach((p) => {
      const el = document.createElement("div");
      el.className = "item";

      el.innerHTML = `
<div class="aprov-card pendente">

  <div class="aprov-header">
    <span><b>ID:</b> ${p.id}</span>
    <span class="status pendente">PENDENTE</span>
  </div>

  <div class="aprov-itens">
    ${p.itens
      .map(
        (i) => `
      <div class="linha-item">
        <span>${i.servico}</span>
        <span>${i.qtd}x</span>
        <span>R$ ${i.valor}</span>
        <span class="total">R$ ${i.total}</span>
      </div>
    `,
      )
      .join("")}
  </div>

  <div class="aprov-total">
    Total: R$ ${p.itens.reduce((t, i) => t + (parseFloat(i.total) || 0), 0).toFixed(2)}
  </div>

  <div class="aprov-just">
    <b>Justificativa:</b>
    <p>${p.justGeral || "-"}</p>
  </div>

  <div class="aprov-actions">
  
  <div>
  <button class="btn-retornar" onclick="retornar(${p.id})">
    ↩ Retornar
  </button>
      <button class="btn-reprovar" onclick="reprovar(${p.id})">
        ✖ Reprovar
      </button>

      <button class="btn-aprovar" onclick="aprovar(${p.id})">
        ✔ Aprovar
      </button>
    </div>
  </div>

</div>
`;

      div.appendChild(el);
    });
}

function aprovar(id) {
  pedidos.find((x) => x.id === id).status = "APROVADO";
  salvarNoStorage();
  renderAprovador();
}

function reprovar(id) {
  pedidos.find((x) => x.id === id).status = "REPROVADO";
  salvarNoStorage();
  renderAprovador();
}

function retornar(id) {
  const motivo = prompt("Justificativa do retorno (opcional):");
  const p = pedidos.find((x) => x.id === id);
  p.status = "RETORNADO";
  p.retorno = motivo;
  salvarNoStorage();
  renderAprovador();
}
function editarPedido(id) {
  const pedido = pedidos.find((p) => p.id === id);

  // limpa formulário
  document.getElementById("itens").innerHTML = "";

  // carrega itens
  pedido.itens.forEach((item) => {
    addItem();

    const ultimo = document.querySelector("#itens .form-item:last-child");

    ultimo.querySelector(".servico").value = item.servico;
    ultimo.querySelector(".fornecedor").value = item.fornecedor;
    ultimo.querySelector(".qtd").value = item.qtd;
    ultimo.querySelector(".valor").value = item.valor;
    ultimo.querySelector(".total").value = item.total;
    ultimo.querySelector(".just").value = item.justificativa;

    // marcar como confirmado
    ultimo.classList.add("confirmado");

    ultimo.querySelectorAll("input, select, textarea").forEach((el) => {
      el.disabled = false; // 🔥 permite edição novamente
    });
  });

  document.getElementById("justGeral").value = pedido.justGeral;

  calcularTotalGeral();

  // vai pra tela de solicitação
  show("solicitante");
}

function renderConsulta(lista = pedidos) {
  const div = document.getElementById("listaConsulta");
  div.innerHTML = "";
  lista.forEach((p) => {
    const el = document.createElement("div");
    el.className = "item";
    const statusClasses = {
      APROVADO: "aprovado",
      REPROVADO: "reprovado",
      RETORNADO: "retornado",
      PENDENTE: "pendente",
    };

    const classeStatus = statusClasses[p.status] || "pendente";
    if (classeStatus) el.classList.add(`status-${classeStatus}`);
    el.innerHTML = `
<div class="aprov-card">

  <div class="aprov-header">
    <span><b>ID:</b> ${p.id}</span>
    <span class="status ${classeStatus}">${p.status}</span>
  </div>

  <div class="aprov-itens">
    ${p.itens
      .map(
        (i) => `
      <div class="linha-item">
        <span>${i.servico}</span>
        <span>${i.qtd}x</span>
        <span>R$ ${i.valor}</span>
        <span class="total">R$ ${i.total}</span>
      </div>
    `,
      )
      .join("")}
  </div>

  <div class="aprov-just">
    <b>Justificativa:</b>
    <p>${p.justGeral || "-"}</p>
  </div>

  <div class="aprov-actions">
${
  p.status === "RETORNADO"
    ? ``
    : `<button class="secondary" onclick="exportarPDF(${p.id})">
      📄 Exportar PDF
    </button>`
}
    ${
      p.status === "RETORNADO"
        ? `
  <button class="secondary" onclick="editarPedido(${p.id})">
    ✏️ Ajustar Pedido
  </button>
`
        : ""
    }
  </div>
${
  p.retorno
    ? `
  <div class="retorno-box">
    <b>Motivo do retorno:</b>
    <p>${p.retorno}</p>
  </div>
`
    : ""
}
</div>
`;
    div.appendChild(el);
  });
}
function exportarPDF(id) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  const pedido = pedidos.find((p) => p.id === id);

  let y = 15;

  // 🏢 CABEÇALHO
  doc.setFontSize(14);
  doc.setFont(undefined, "bold");
  doc.text("SOLICITAÇÃO DE SERVIÇOS", 105, y, { align: "center" });

  y += 8;

  doc.setFontSize(10);
  doc.setFont(undefined, "normal");
  doc.text("Empresa: Sua Empresa Ltda", 10, y);

  y += 6;
  doc.text(`ID do Pedido: ${pedido.id}`, 10, y);
  doc.text(`Status: ${pedido.status}`, 150, y);

  y += 10;

  // 📊 TABELA HEADER
  doc.setFont(undefined, "bold");
  doc.rect(10, y, 190, 8);
  doc.text("Serviço", 12, y + 5);
  doc.text("Qtd", 90, y + 5);
  doc.text("Valor Unit.", 110, y + 5);
  doc.text("Total", 150, y + 5);

  y += 8;

  doc.setFont(undefined, "normal");

  let totalGeral = 0;

  // 📊 ITENS
  pedido.itens.forEach((i) => {
    doc.rect(10, y, 190, 8);

    doc.text(i.servico, 12, y + 5);
    doc.text(String(i.qtd), 90, y + 5);
    doc.text(`R$ ${i.valor}`, 110, y + 5);
    doc.text(`R$ ${i.total}`, 150, y + 5);

    totalGeral += parseFloat(i.total) || 0;

    y += 8;
  });

  y += 5;

  // 💰 TOTAL GERAL
  doc.setFont(undefined, "bold");
  doc.text(`Total Geral: R$ ${totalGeral.toFixed(2)}`, 150, y);

  y += 12;

  // 📝 JUSTIFICATIVA
  doc.setFont(undefined, "bold");
  doc.text("Justificativa Geral:", 10, y);

  y += 6;

  doc.setFont(undefined, "normal");
  const texto = doc.splitTextToSize(pedido.justGeral || "-", 180);
  doc.text(texto, 10, y);

  y += texto.length * 5 + 15;

  // ✍️ ASSINATURAS
  doc.line(10, y, 80, y);
  doc.text("Solicitante", 10, y + 5);

  doc.line(120, y, 190, y);
  doc.text("Aprovador", 120, y + 5);

  y += 15;

  // 📅 RODAPÉ
  const data = new Date().toLocaleDateString();
  doc.setFontSize(9);
  doc.text(`Documento gerado em: ${data}`, 10, y);

  doc.save(`pedido_${pedido.id}.pdf`);
}

function aplicarFiltros() {
  const id = document.getElementById("filtroId").value.toLowerCase();
  const status = document.getElementById("filtroStatus").value;
  const dataInicio = document.getElementById("filtroDataInicio").value;
  const dataFim = document.getElementById("filtroDataFim").value;

  let filtrados = pedidos;

  console.log(filtrados)

  // 🔎 filtro por ID
  if (id) {
    filtrados = filtrados.filter((p) => String(p.id).includes(id));
  }

  // 📊 filtro por status
  if (status) {
    filtrados = filtrados.filter((p) => p.status === status);
  }

  // 📅 filtro por data
  if (dataInicio) {
    filtrados = filtrados.filter((p) => new Date(p.data) >= new Date(dataInicio));
  }

  if (dataFim) {
    filtrados.filter((p) => console.log(new Date(p.data)));
    let dataFilter = new Date(dataFim)
    dataFilter.setUTCHours(27)
    dataFilter.setMilliseconds(-1)
    console.log(dataFilter)

    filtrados.filter((p) => console.log(new Date(p.data) <= dataFilter));
    filtrados = filtrados.filter((p) => new Date(p.data) <= dataFilter);
  }

  renderConsulta(filtrados);
}

function limparFiltros() {
  document.getElementById("filtroId").value = "";
  document.getElementById("filtroStatus").value = "";
  document.getElementById("filtroDataInicio").value = "";
  document.getElementById("filtroDataFim").value = "";

  renderConsulta();
}

addItem();
