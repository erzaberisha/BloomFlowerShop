const API_BASE = "http://localhost:5000";

document.addEventListener("DOMContentLoaded", async () => {
  const sizeSelect = document.getElementById("sizeSelect");
  const productPriceEl = document.getElementById("productPrice");
  const orderBtn = document.getElementById("orderBtn");

  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");

  if (!productId) {
    alert("Missing product id in URL!");
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/products/${productId}`);
    const data = await res.json();

    if (!res.ok || !data.product) {
      alert("Product not found!");
      return;
    }

    const product = data.product;
    const basePrice = Number(product.price);

    document.getElementById("productName").textContent = product.name;
    document.getElementById("productImage").src = `${API_BASE}${product.image}`;
    document.getElementById("productDesc").textContent = product.description;

    function calcPrice() {
      let p = basePrice;
      if (sizeSelect.value === "medium") p += 10;
      if (sizeSelect.value === "large") p += 20;
      return p;
    }

    function renderPrice() {
      productPriceEl.textContent = `$${calcPrice().toFixed(2)}`;
    }

    renderPrice();
    sizeSelect.addEventListener("change", renderPrice);

    // Add to cart (requires login)
    orderBtn.addEventListener("click", () => {
      // --- LOGIN CHECK ---
      const token = localStorage.getItem("token");
      if (!token) {
        // ruaje ku ishte useri qe me u kthy pas login
        localStorage.setItem("redirectAfterLogin", window.location.href);

        alert("Duhet me u kyç / me kriju account para se me shti në cart.");
        window.location.href = "login.html"; 
        return;
      }

      const size = sizeSelect.value;
      const finalPrice = calcPrice();

      const cart = JSON.parse(localStorage.getItem("cart") || "[]");

      const existing = cart.find(
        (i) => i.productId === productId && i.size === size
      );

      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({
          productId,
          name: product.name,
          image: product.image,
          basePrice: basePrice,
          price: finalPrice,
          size,
          qty: 1,
        });
      }

      localStorage.setItem("cart", JSON.stringify(cart));

      alert(`Added to cart: ${product.name} (${size})`);
    });
  } catch (err) {
    console.error(err);
    alert("Server error");
  }
});
