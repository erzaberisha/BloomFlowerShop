const API_BASE = "http://localhost:5000";

function loadCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function calcTotal(cart) {
  return cart.reduce((sum, i) => sum + Number(i.price) * Number(i.qty || 1), 0);
}

function renderCart() {
  const cart = loadCart();

  const cartList = document.getElementById("cartList");
  const cartEmpty = document.getElementById("cartEmpty");
  const cartSummary = document.getElementById("cartSummary");
  const cartTotal = document.getElementById("cartTotal");

  cartList.innerHTML = "";

  if (!cart.length) {
    cartEmpty.style.display = "block";
    cartSummary.style.display = "none";
    return;
  }

  cartEmpty.style.display = "none";
  cartSummary.style.display = "block";

  cart.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "cart-item";

    const qty = Number(item.qty || 1);
    const price = Number(item.price || 0);

    row.innerHTML = `
      <img class="cart-img" src="${API_BASE}${item.image}" alt="${item.name}">
      <div class="cart-info">
        <h3>${item.name}</h3>
        <p>Size: ${item.size}</p>
        <p>Price: $${price.toFixed(2)}</p>
      </div>

      <div class="cart-actions">
        <button class="qty-btn" data-action="dec" data-idx="${idx}">-</button>
        <span class="qty">${qty}</span>
        <button class="qty-btn" data-action="inc" data-idx="${idx}">+</button>
        <button class="remove-btn" data-action="remove" data-idx="${idx}">Remove</button>
      </div>
    `;

    cartList.appendChild(row);
  });

  cartTotal.textContent = `$${calcTotal(cart).toFixed(2)}`;

  // event delegation
  cartList.onclick = (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const action = btn.dataset.action;
    const idx = Number(btn.dataset.idx);

    if (!["inc", "dec", "remove"].includes(action)) return;
    if (!Number.isInteger(idx)) return;

    const cartNow = loadCart();
    if (!cartNow[idx]) return;

    if (action === "inc") cartNow[idx].qty = Number(cartNow[idx].qty || 1) + 1;

    if (action === "dec") {
      cartNow[idx].qty = Number(cartNow[idx].qty || 1) - 1;
      if (cartNow[idx].qty <= 0) cartNow.splice(idx, 1);
    }

    if (action === "remove") cartNow.splice(idx, 1);

    saveCart(cartNow);
    renderCart();
  };
}

document.addEventListener("DOMContentLoaded", () => {
  renderCart();

  const checkoutBtn = document.getElementById("checkoutBtn");
  if (!checkoutBtn) return;

  checkoutBtn.addEventListener("click", async () => {
    // ✅ 1) Lexo token-in dhe shfaqe në Console
    const tokenRaw = localStorage.getItem("token");
    console.log("TOKEN (raw):", tokenRaw);

    // ✅ 2) Kontrollo a ka token
    if (!tokenRaw) {
      alert("Please login first!");
      localStorage.setItem("redirectAfterLogin", window.location.href);
      window.location.href = "login.html";
      return;
    }

    // ✅ 3) Pastro token-in (nëse ka thonjëza)
    const token = String(tokenRaw).replace(/^"|"$/g, "").trim();

    // ✅ 4) Trego vetëm fillimin e tokenit (që me e dit a është JWT)
    console.log("TOKEN (clean, first 20 chars):", token.slice(0, 20));

    // ✅ 5) Kontrollo cart
    const cart = loadCart();
    console.log("CART:", cart);

    if (!cart.length) {
      alert("Cart is empty!");
      return;
    }

    const payload = {
      items: cart.map((i) => ({
        productId: i.productId,
        name: i.name,
        size: i.size,
        qty: Number(i.qty || 1),
        price: Number(i.price || 0),
        image: i.image,
      })),
      total: calcTotal(cart),
    };

    console.log("PAYLOAD:", payload);

    try {
      // ✅ 6) Bëj request-in dhe log headers
      const url = `${API_BASE}/api/orders`;
      console.log("POST:", url);
      console.log("Sending Authorization:", `Bearer ${token.slice(0, 15)}...`);

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      // ✅ 7) Lexo përgjigjen si text (ma i sigurt se json)
      const text = await res.text();
      console.log("STATUS:", res.status);
      console.log("RESPONSE TEXT:", text);

      // provo me e parse JSON, nëse s’është JSON s’ka problem
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch (_) {}

      if (!res.ok) {
        alert(data?.message || data?.errors?.global || text || "Checkout failed");
        return;
      }

      localStorage.removeItem("cart");
      alert("Order placed successfully!");
      window.location.href = "home.html";
    } catch (err) {
      console.error(err);
      alert("Server error: " + err.message);
    }
  });
});
