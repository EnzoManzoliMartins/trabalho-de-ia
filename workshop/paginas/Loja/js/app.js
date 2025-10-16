(function() {
  const LS_PRODUCTS = 'ls_products';
  const LS_ORDERS = 'ls_orders';
  const LS_CART = 'ls_cart';

  const elGrid = document.getElementById('product-grid');
  const elCartItems = document.getElementById('cart-items');
  const elCartTotal = document.getElementById('cart-total');
  const elCheckout = document.getElementById('checkout-btn');

  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  function money(v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
  function uid() { return 'id-' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36); }

  function seed() {
    if (!localStorage.getItem(LS_PRODUCTS)) {
      const products = [
        { id: uid(), name: 'Camiseta Minimal', price: 59.9, stock: 25, image: './imagens/fone.jpg' },
        { id: uid(), name: 'Mochila Tech', price: 199.9, stock: 12, image: './imagens/mouse.jpg' },
        { id: uid(), name: 'Headset Pro', price: 349.0, stock: 8, image: './imagens/ps4.jpg' },
        { id: uid(), name: 'Tênis Run', price: 289.0, stock: 15, image: './imagens/ps5.jpg' },
        { id: uid(), name: 'Relógio Smart', price: 499.0, stock: 10, image: './imagens/teclado.jpg' },
        { id: uid(), name: 'Garrafa Térmica', price: 89.9, stock: 30, image: './imagens/ventilador.jpg' }
      ];
      save(LS_PRODUCTS, products);
    }
    if (!localStorage.getItem(LS_ORDERS)) save(LS_ORDERS, []);
    if (!localStorage.getItem(LS_CART)) save(LS_CART, []);
  }

  function getProducts() { return load(LS_PRODUCTS, []); }
  function setProducts(v) { save(LS_PRODUCTS, v); }
  function getOrders() { return load(LS_ORDERS, []); }
  function setOrders(v) { save(LS_ORDERS, v); }
  function getCart() { return load(LS_CART, []); }
  function setCart(v) { save(LS_CART, v); }

  function renderProducts() {
    const products = getProducts();
    elGrid.innerHTML = '';
    products.forEach(p => {
      const card = document.createElement('div');
      card.className = 'card product-card';
      card.innerHTML = `
        <img src="${p.image}" alt="${p.name}">
        <div class="meta">
          <h3>${p.name}</h3>
          <span class="price">${money(p.price)}</span>
        </div>
        <div class="meta">
          <span class="stock">Estoque: ${p.stock}</span>
          <button class="btn primary" data-id="${p.id}">Adicionar</button>
        </div>
      `;
      const btn = card.querySelector('button');
      btn.addEventListener('click', () => addToCart(p.id));
      elGrid.appendChild(card);
    });
  }

  function addToCart(productId) {
    const products = getProducts();
    const p = products.find(x => x.id === productId);
    if (!p) return;
    const cart = getCart();
    const existing = cart.find(x => x.productId === productId);
    const currentQty = existing ? existing.qty : 0;
    if (currentQty + 1 > p.stock) {
      alert('Quantidade excede o estoque disponível.');
      return;
    }
    if (existing) existing.qty += 1;
    else cart.push({ productId, qty: 1 });
    setCart(cart);
    renderCart();
  }

  function changeQty(productId, delta) {
    const cart = getCart();
    const item = cart.find(x => x.productId === productId);
    if (!item) return;
    const products = getProducts();
    const p = products.find(x => x.id === productId);
    const next = item.qty + delta;
    if (next <= 0) {
      const idx = cart.findIndex(x => x.productId === productId);
      cart.splice(idx, 1);
    } else if (next <= p.stock) {
      item.qty = next;
    }
    setCart(cart);
    renderCart();
  }

  function removeFromCart(productId) {
    const cart = getCart().filter(x => x.productId !== productId);
    setCart(cart);
    renderCart();
  }

  function renderCart() {
    const cart = getCart();
    const products = getProducts();
    elCartItems.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
      elCartItems.innerHTML = '<em>Seu carrinho está vazio.</em>';
    } else {
      cart.forEach(item => {
        const p = products.find(x => x.id === item.productId);
        const line = p.price * item.qty;
        total += line;
        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
          <div>
            <div><strong>${p.name}</strong></div>
            <small>${item.qty} x ${money(p.price)} = ${money(line)}</small>
          </div>
          <div class="actions">
            <button class="btn" title="Diminuir">-</button>
            <button class="btn" title="Aumentar">+</button>
            <button class="btn danger" title="Remover">x</button>
          </div>
        `;
        const [btnMinus, btnPlus, btnRemove] = row.querySelectorAll('button');
        btnMinus.addEventListener('click', () => changeQty(item.productId, -1));
        btnPlus.addEventListener('click', () => changeQty(item.productId, +1));
        btnRemove.addEventListener('click', () => removeFromCart(item.productId));
        elCartItems.appendChild(row);
      });
    }
    elCartTotal.textContent = money(total);
  }

  function checkout() {
    const cart = getCart();
    if (cart.length === 0) return alert('Carrinho vazio.');
    const products = getProducts();
    const items = cart.map(ci => {
      const p = products.find(x => x.id === ci.productId);
      return { productId: p.id, name: p.name, price: p.price, qty: ci.qty, line: +(p.price * ci.qty).toFixed(2) };
    });
    const subtotal = items.reduce((s, it) => s + it.line, 0);
    const order = { id: uid().slice(-6).toUpperCase(), createdAt: new Date().toISOString(), items, subtotal: +subtotal.toFixed(2) };

    // Atualiza estoque
    items.forEach(it => {
      const p = products.find(x => x.id === it.productId);
      if (p) p.stock = Math.max(0, p.stock - it.qty);
    });

    const orders = getOrders();
    orders.push(order);
    setOrders(orders);
    setProducts(products);
    setCart([]);

    renderProducts();
    renderCart();
    alert('Pedido realizado com sucesso!');
  }

  // Init
  seed();
  renderProducts();
  renderCart();
  elCheckout?.addEventListener('click', checkout);
})();
