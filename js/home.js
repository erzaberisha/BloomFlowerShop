const API_BASE = "http://localhost:5000";

document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("bestSellersContainer");
  if (!container) return;

  try {
    const res = await fetch(`${API_BASE}/api/products`);
    const data = await res.json();

    const products = data.products || [];

    // i merr 8 te parat
    const bestSellers = products.slice(0, 8);

    container.innerHTML = "";

    bestSellers.forEach((p, index) => {
      const badge =
        index === 0 || index === 3
          ? `<span class="badge">Best Seller</span>`
          : "";

      container.innerHTML += `
        <div class="flowercard">
          <img src="${API_BASE}${p.image}" alt="${p.name}">
          <div class="p-4">
            ${badge}
            <h3 class="flower">${p.name}</h3>
            <p class="flowerp">${p.description || ""}</p>
            <div class="price">
              <span>$${Number(p.price).toFixed(2)}</span>
              <a href="product.html?id=${p._id}" class="addtocard">View Details</a>
            </div>
          </div>
        </div>
      `;
    });

  } catch (err) {
    console.error("Error loading best sellers:", err);
    container.innerHTML = `<p style="padding:20px;">Failed to load products.</p>`;
  }
});
