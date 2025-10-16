(function() {
  const LS_PRODUCTS = 'ls_products';
  const LS_ORDERS = 'ls_orders';
  const LS_CART = 'ls_cart';

  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  function money(v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }

  const elRevenue = document.getElementById('kpi-revenue');
  const elOrders = document.getElementById('kpi-orders');
  const elItems = document.getElementById('kpi-items');
  const elOrdersTable = document.querySelector('#orders-table tbody');
  const elProductsAdmin = document.getElementById('products-admin');
  const formAdd = document.getElementById('add-product-form');
  const canvasPopular = document.getElementById('popular-chart');
  const formRename = document.getElementById('rename-product-form');
  const selRename = document.getElementById('rn-id');
  const inpRename = document.getElementById('rn-name');
  
  // Elementos de paginação
  const elPagination = document.getElementById('orders-pagination');
  const elPrevPage = document.getElementById('prev-page');
  const elNextPage = document.getElementById('next-page');
  const elPageInfo = document.getElementById('page-info');
  
  // Variáveis de paginação
  let currentPage = 1;
  const itemsPerPage = 8;

  function getProducts() { return load(LS_PRODUCTS, []); }
  function setProducts(v) { save(LS_PRODUCTS, v); }
  function getOrders() { return load(LS_ORDERS, []); }
  function getCart() { return load(LS_CART, []); }
  function setCart(v) { localStorage.setItem(LS_CART, JSON.stringify(v)); }

  function populateRenameSelect() {
    if (!selRename) return;
    const products = getProducts();
    selRename.innerHTML = products.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
  }

  function computeKPIs() {
    const orders = getOrders();
    const revenue = orders.reduce((s, o) => s + (o.subtotal || 0), 0);
    const items = orders.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0);

    elRevenue.textContent = money(+revenue.toFixed(2));
    elOrders.textContent = orders.length.toString();
    elItems.textContent = items.toString();
  }

  function renderPopularChart() {
    if (!canvasPopular) return;
    // Ajuste para alta densidade de pixels
    const dpr = window.devicePixelRatio || 1;
    const cssWidth = canvasPopular.clientWidth || canvasPopular.width;
    const cssHeight = canvasPopular.clientHeight || canvasPopular.height;
    canvasPopular.width = Math.floor((cssWidth) * dpr);
    canvasPopular.height = Math.floor((cssHeight) * dpr);

    const ctx = canvasPopular.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    const orders = getOrders();
    const products = getProducts();
    const sold = new Map();
    for (const o of orders) {
      for (const it of o.items) {
        const key = it.productId || it.name;
        sold.set(key, (sold.get(key) || 0) + (it.qty || 0));
      }
    }
    const data = Array.from(sold.entries()).map(([id, qty]) => {
      const p = products.find(x => x.id === id);
      return { label: p ? p.name : (orders.find(o=>o.items.find(i=> (i.productId||i.name)===id))?.items.find(i=> (i.productId||i.name)===id)?.name || 'Item'), qty };
    }).sort((a,b) => b.qty - a.qty).slice(0, 5);

    // Se não houver dados, mostrar mensagem
    if (data.length === 0) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '14px Segoe UI, Roboto, Arial';
      ctx.fillText('Sem dados suficientes. Realize pedidos para ver os itens populares.', 12, 24);
      return;
    }

    const margin = { left: 120, right: 16, top: 16, bottom: 28 };
    const w = cssWidth - margin.left - margin.right;
    const h = cssHeight - margin.top - margin.bottom;
    const barGap = 10;
    const barHeight = Math.max(12, Math.min(34, (h - barGap * (data.length - 1)) / data.length));
    const maxVal = Math.max(...data.map(d => d.qty), 1);

    // Eixos (simples)
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(margin.left, margin.top + h);
    ctx.lineTo(margin.left + w, margin.top + h);
    ctx.stroke();

    const grad = ctx.createLinearGradient(margin.left, 0, margin.left + w, 0);
    grad.addColorStop(0, '#06b6d4');
    grad.addColorStop(1, '#22d3ee');

    ctx.font = '13px Segoe UI, Roboto, Arial';

    data.forEach((d, i) => {
      const y = margin.top + i * (barHeight + barGap);
      const barW = Math.max(4, Math.round((d.qty / maxVal) * w));

      // Label do item
      ctx.fillStyle = '#cbd5e1';
      const label = d.label.length > 24 ? d.label.slice(0, 23) + '…' : d.label;
      ctx.fillText(label, 8, y + barHeight * 0.75);

      // Barra
      ctx.fillStyle = grad;
      ctx.fillRect(margin.left, y, barW, barHeight);

      // Valor
      ctx.fillStyle = '#f3f4f6';
      ctx.fillText(String(d.qty), margin.left + barW + 6, y + barHeight * 0.75);
    });

    // Título do eixo X
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px Segoe UI, Roboto, Arial';
    ctx.fillText('Quantidade vendida', margin.left + w - 130, margin.top + h + 22);
  }

  function renderOrders() {
    const allOrders = getOrders().slice().reverse(); // recentes primeiro
    const totalPages = Math.ceil(allOrders.length / itemsPerPage);
    
    elOrdersTable.innerHTML = '';
    
    if (allOrders.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 4; td.innerHTML = '<em>Nenhum pedido ainda.</em>';
      tr.appendChild(td); elOrdersTable.appendChild(tr);
      elPagination.style.display = 'none';
      return;
    }
    
    // Ajustar página atual se necessário
    if (currentPage > totalPages) {
      currentPage = totalPages;
    }
    
    // Calcular índices para a página atual
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageOrders = allOrders.slice(startIndex, endIndex);
    
    // Renderizar pedidos da página atual
    for (const o of pageOrders) {
      const tr = document.createElement('tr');
      const itemsStr = o.items.map(i => `${i.name} x${i.qty}`).join(', ');
      const dt = new Date(o.createdAt);
      tr.innerHTML = `
        <td>${o.id}</td>
        <td>${dt.toLocaleString('pt-BR')}</td>
        <td>${itemsStr}</td>
        <td>${money(o.subtotal)}</td>
      `;
      elOrdersTable.appendChild(tr);
    }
    
    // Atualizar controles de paginação
    updatePaginationControls(totalPages);
    
    // atualizar gráfico quando a lista de pedidos for renderizada
    renderPopularChart();
  }
  
  function updatePaginationControls(totalPages) {
    if (totalPages <= 1) {
      elPagination.style.display = 'none';
      return;
    }
    
    elPagination.style.display = 'flex';
    elPageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
    
    // Habilitar/desabilitar botões
    elPrevPage.disabled = currentPage === 1;
    elNextPage.disabled = currentPage === totalPages;
  }

  function renderProductsAdmin() {
    const products = getProducts();
    elProductsAdmin.innerHTML = '';
    if (products.length === 0) {
      elProductsAdmin.innerHTML = '<em>Nenhum produto cadastrado.</em>';
      return;
    }
    products.forEach((p, idx) => {
      const row = document.createElement('div');
      row.className = 'card';
      row.style.padding = '.75rem';
      row.innerHTML = `
        <div style="display:grid; grid-template-columns: 80px 1fr auto auto 1.2fr auto auto; gap:.75rem; align-items:center;">
          <img src="${p.image}" alt="${p.name}" style="width:80px; height:80px; object-fit:cover; border-radius:8px; border:1px solid var(--border);" />
          <input type="text" value="${p.name}" aria-label="Nome" />
          <input type="number" step="0.01" value="${p.price}" aria-label="Preço" />
          <input type="number" value="${p.stock}" aria-label="Estoque" />
          <input type="text" value="${p.image}" aria-label="Imagem (caminho ou URL)" />
          <button class="btn primary">Salvar</button>
          <button class="btn danger">Excluir</button>
        </div>
      `;
      const inputs = row.querySelectorAll('input');
      const inpName = inputs[0];
      const inpPrice = inputs[1];
      const inpStock = inputs[2];
      const inpImage = inputs[3];
      const btnSave = row.querySelector('button.btn.primary');
      const btnDelete = row.querySelector('button.btn.danger');

      btnSave.addEventListener('click', () => {
        const list = getProducts();
        const item = list[idx];
        item.name = inpName.value.trim() || item.name;
        item.price = Math.max(0, parseFloat(inpPrice.value || item.price));
        item.stock = Math.max(0, parseInt(inpStock.value || item.stock));
        item.image = inpImage.value.trim() || item.image;
        setProducts(list);
        computeKPIs();
        renderProductsAdmin();
        populateRenameSelect();
        renderPopularChart(); // Atualiza labels no gráfico se o nome mudar
      });

      btnDelete.addEventListener('click', () => {
        if (!confirm(`Excluir o produto \"${p.name}\"?`)) return;
        // Remove do catálogo
        const list = getProducts().filter(x => x.id !== p.id);
        setProducts(list);
        // Remove do carrinho itens desse produto
        const cart = getCart();
        const newCart = cart.filter(ci => ci.productId !== p.id);
        setCart(newCart);
        computeKPIs();
        renderProductsAdmin();
        populateRenameSelect();
        renderPopularChart();
      });
      elProductsAdmin.appendChild(row);
    });
  }

  formAdd?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('ap-name').value.trim();
    const price = parseFloat(document.getElementById('ap-price').value);
    const stock = parseInt(document.getElementById('ap-stock').value);
    const image = document.getElementById('ap-image').value.trim() || 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=800&auto=format&fit=crop';
    if (!name || isNaN(price) || isNaN(stock)) return;

    const products = getProducts();
    const id = 'id-' + Math.random().toString(36).slice(2,9) + Date.now().toString(36);
    products.push({ id, name, price: Math.max(0, price), stock: Math.max(0, stock), image });
    setProducts(products);

    (e.target).reset();
    renderProductsAdmin();
    populateRenameSelect();
  });

  formRename?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = selRename.value;
    const newName = inpRename.value.trim();
    if (!id || !newName) return;
    const list = getProducts();
    const item = list.find(p => p.id === id);
    if (item) {
      item.name = newName;
      setProducts(list);
      computeKPIs();
      renderProductsAdmin();
      populateRenameSelect();
      (e.target).reset();
    }
  });

  // Event listeners para paginação
  elPrevPage?.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      renderOrders();
    }
  });
  
  elNextPage?.addEventListener('click', () => {
    const totalPages = Math.ceil(getOrders().length / itemsPerPage);
    if (currentPage < totalPages) {
      currentPage++;
      renderOrders();
    }
  });

  // Init
  computeKPIs();
  renderOrders();
  renderProductsAdmin();
  populateRenameSelect();
  renderPopularChart();
})();
