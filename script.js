// script.js
// Segment Tree visual simples com D3.js

const svg = d3.select("#treeSvg");
const width = 900;
const height = 500;

// Estruturas
let arr = [];
let tree = [];

// Função para construir Segment Tree
function build(node, l, r) {
  if (l === r) {
    tree[node] = { l, r, sum: arr[l], lazy: 0 };
    return tree[node];
  }
  const mid = Math.floor((l + r) / 2);
  const left = build(node * 2, l, mid);
  const right = build(node * 2 + 1, mid + 1, r);
  tree[node] = {
    l,
    r,
    sum: left.sum + right.sum,
    lazy: 0
  };
  return tree[node];
}

// Função para aplicar atualização lazy
function applyLazy(node, l, r, val) {
  tree[node].sum += val * (r - l + 1);
  tree[node].lazy += val;
}

// Propagação
function pushDown(node, l, r) {
  if (tree[node].lazy !== 0 && l !== r) {
    const mid = Math.floor((l + r) / 2);
    applyLazy(node * 2, l, mid, tree[node].lazy);
    applyLazy(node * 2 + 1, mid + 1, r, tree[node].lazy);
    tree[node].lazy = 0;
  }
}

// Atualização de intervalo
function update(node, l, r, ql, qr, val) {
  if (ql > r || qr < l) return;
  if (ql <= l && r <= qr) {
    applyLazy(node, l, r, val);
    return;
  }
  pushDown(node, l, r);
  const mid = Math.floor((l + r) / 2);
  update(node * 2, l, mid, ql, qr, val);
  update(node * 2 + 1, mid + 1, r, ql, qr, val);
  tree[node].sum = tree[node * 2].sum + tree[node * 2 + 1].sum;
}

// Consulta
function query(node, l, r, ql, qr) {
  if (ql > r || qr < l) return 0;
  if (ql <= l && r <= qr) return tree[node].sum;
  pushDown(node, l, r);
  const mid = Math.floor((l + r) / 2);
  return (
    query(node * 2, l, mid, ql, qr) +
    query(node * 2 + 1, mid + 1, r, ql, qr)
  );
}

// Desenhar árvore com D3
function drawTree(node, x, y, level, gapX) {
  if (!tree[node]) return;

  const { l, r, sum, lazy } = tree[node];
  const text = `[${l},${r}] = ${sum}${lazy ? " (L=" + lazy + ")" : ""}`;

  // Desenhar nó
  svg
    .append("circle")
    .attr("cx", x)
    .attr("cy", y)
    .attr("r", 20)
    .attr("fill", lazy ? "#ffcc80" : "#90caf9")
    .attr("stroke", "#333");

  svg
    .append("text")
    .attr("x", x)
    .attr("y", y + 5)
    .attr("text-anchor", "middle")
    .attr("font-size", "10px")
    .text(text);

  if (tree[node * 2]) {
    svg
      .append("line")
      .attr("x1", x)
      .attr("y1", y + 20)
      .attr("x2", x - gapX / 2)
      .attr("y2", y + 80)
      .attr("stroke", "#999");
    drawTree(node * 2, x - gapX / 2, y + 80, level + 1, gapX / 2);
  }

  if (tree[node * 2 + 1]) {
    svg
      .append("line")
      .attr("x1", x)
      .attr("y1", y + 20)
      .attr("x2", x + gapX / 2)
      .attr("y2", y + 80)
      .attr("stroke", "#999");
    drawTree(node * 2 + 1, x + gapX / 2, y + 80, level + 1, gapX / 2);
  }
}

// Renderizar
function render() {
  svg.selectAll("*").remove();
  drawTree(1, width / 2, 50, 0, width / 2);
}

// Eventos
document.getElementById("buildBtn").onclick = () => {
  const input = document.getElementById("arrayInput").value;
  arr = input.split(",").map(Number);
  tree = [];
  build(1, 0, arr.length - 1);
  render();
};

document.getElementById("queryBtn").onclick = () => {
  const l = +document.getElementById("lQuery").value;
  const r = +document.getElementById("rQuery").value;
  const res = query(1, 0, arr.length - 1, l, r);
  alert(`Soma de [${l}, ${r}] = ${res}`);
  render();
};

document.getElementById("updateBtn").onclick = () => {
  const l = +document.getElementById("lUpdate").value;
  const r = +document.getElementById("rUpdate").value;
  const val = +document.getElementById("valUpdate").value;
  update(1, 0, arr.length - 1, l, r, val);
  render();
};

// Monta árvore inicial automaticamente
arr = [1, 3, 5, 7, 9, 11];
build(1, 0, arr.length - 1);
render();
