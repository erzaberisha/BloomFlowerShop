const API_BASE = "http://localhost:5000";

document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.getElementById("productsGrid"); 
  if (!grid) {
    console.error("Missing #productsGrid in bouquets.html");
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/products`);
    const data = await res.json();

    const products = data.products || [];

    grid.innerHTML = "";

    if (!products.length) {
      grid.innerHTML = "<p>No products found.</p>";
      return;
    }

    grid.innerHTML = products
      .map((p) => {
        const imgSrc = `${API_BASE}${p.image}`; 
        const price = Number(p.price || 0).toFixed(2);

        return `
          <div class="product-card">
            <img src="${imgSrc}" alt="${p.name}">
            <h3>${p.name}</h3>
            <span class="price">$${price}</span>
            <a class="view-btn" href="product.html?id=${p._id}">View Details</a>
          </div>
        `;
      })
      .join("");
  } catch (err) {
    console.error("Failed to load products:", err);
    grid.innerHTML = "<p>Failed to load products.</p>";
  }
});
