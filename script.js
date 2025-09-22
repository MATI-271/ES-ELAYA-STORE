// Cart helper (uses localStorage)
(function(){
  window.cart = {
    get(){ return JSON.parse(localStorage.getItem('cart')||'[]'); },
    save(c){ localStorage.setItem('cart', JSON.stringify(c)); },
    add(item){
      const cart = this.get();
      const found = cart.find(i=>i.id===item.id);
      if(found){
        found.qty = (found.qty||1)+ (item.qty||1);
      } else {
        cart.push(Object.assign({qty:1}, item));
      }
      this.save(cart);
    },
    remove(id){
      let cart = this.get().filter(i=>i.id!==id);
      this.save(cart);
    },
    clear(){ this.save([]); }
  };

  // helper to parse price strings like "R$ 29,90" or "29,90"
  function parseBRL(s){
    if(typeof s!=="string") return 0;
    s = s.replace(/\s/g,'').replace('R$','').replace(/\./g,'').replace(',','.');
    const v = parseFloat(s);
    return isNaN(v)?0:v;
  }

  window.addToCartFromDOM = function(btn){
    // try to find nearest product container
    const root = btn.closest('.produto') || document;
    const title = root.querySelector('h1, h2, .titulo, .nome')?.textContent?.trim() || root.querySelector('title')?.textContent || 'Produto';
    const priceText = root.querySelector('.preco, .price, .valor, span')?.textContent || root.querySelector('.price')?.value || '';
    const price = parseBRL(priceText) || parseBRL(btn.dataset.price) || 0;
    const img = root.querySelector('.imagem-principal img, .imagem-principal')?.src || btn.dataset.img || '';
    const id = btn.dataset.id || root.dataset.id || window.location.pathname || title;
    const item = { id: String(id), name: title, price: price, img: img, qty: 1 };
    window.cart.add(item);
    alert(item.name + ' adicionado ao carrinho!');
  };

  window.renderCartPage = function(){
    const container = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    if(!container) return;
    const cartData = window.cart.get();
    container.innerHTML = '';
    let total = 0;
    if(cartData.length===0){
      container.innerHTML = '<p>Seu carrinho está vazio.</p>';
      if(totalEl) totalEl.textContent = 'R$ 0,00';
      return;
    }
    cartData.forEach(i=>{
      const row = document.createElement('div');
      row.className = 'cart-row';
      row.innerHTML = `
        <div class="cart-img"><img src="${i.img||''}" alt="${i.name}" style="max-width:80px"></div>
        <div class="cart-name">${i.name}</div>
        <div class="cart-qty">Qtd: ${i.qty}</div>
        <div class="cart-price">R$ ${i.price.toFixed(2).replace('.',',')}</div>
        <div class="cart-actions"><button data-id="${i.id}" class="remove-btn">Remover</button></div>
      `;
      container.appendChild(row);
      total += i.price * (i.qty||1);
    });
    if(totalEl) totalEl.textContent = 'R$ ' + total.toFixed(2).replace('.',',');
    // attach remove handlers
    container.querySelectorAll('.remove-btn').forEach(b=>{
      b.addEventListener('click', e=>{
        const id = b.dataset.id;
        window.cart.remove(id);
        window.renderCartPage();
      });
    });
  };

  // auto-render if on cart page
  document.addEventListener('DOMContentLoaded', function(){
    if(document.getElementById('cartItems')) window.renderCartPage();
  });

  window.finalizarCompra = function() {
    const cartData = window.cart.get();
    if(cartData.length === 0) {
      alert("Seu carrinho está vazio!");
      return;
    }
    alert("Compra finalizada com sucesso!");
    window.cart.clear();
    window.renderCartPage();
  };

})();