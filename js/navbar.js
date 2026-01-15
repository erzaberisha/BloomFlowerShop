const { isJWT, verify } = require("validator");

document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  try{
const decoded = jwt.verify(token, secretOrPublicKey, { algorithms: ['HS256', 'RS256'] });
    if(decoded.email){

    }else{
      
    }
  }catch(e){

  }
    
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");

  // a jemi brenda /html/ folderit
  const path = window.location.pathname.replaceAll("\\", "/").toLowerCase();
  const inHtmlFolder = path.includes("/html/");

  const cartHref = inHtmlFolder ? "cart.html" : "html/cart.html";
  const loginHref = inHtmlFolder ? "login.html" : "html/login.html";
  const createHref = inHtmlFolder ? "createaccount.html" : "html/createaccount.html";

  // --- CART LINK (leje vec njo) ---
  const navLinks = document.querySelector(".nav-links");
  if (navLinks) {
    const anchors = Array.from(navLinks.querySelectorAll("a"));

    const cartAnchors = anchors.filter((a) => {
      const href = (a.getAttribute("href") || "").toLowerCase();
      const text = (a.textContent || "").trim().toLowerCase();
      return (
        a.id === "cartLink" ||
        href.endsWith("cart.html") ||
        text === "cart" ||
        text.startsWith("cart ")
      );
    });

    let cartLink = cartAnchors[0];

    if (!cartLink) {
      cartLink = document.createElement("a");
      navLinks.appendChild(cartLink);
    }

    cartLink.id = "cartLink";
    cartLink.href = cartHref;
    cartLink.innerHTML = `Cart (<span id="cartCount">0</span>)`;

    // fshiji te njejtat
    cartAnchors.slice(1).forEach((dup) => dup.remove());
  }

  // --- CART COUNT ---
  const cartCountEl = document.getElementById("cartCount");
  if (cartCountEl) {
    const totalQty = cart.reduce((sum, item) => sum + Number(item.qty || 1), 0);
    cartCountEl.textContent = totalQty;
  }

  // --- AUTH BUTTON ---
  const authBtn = document.querySelector(".sign-in-btn");
  if (authBtn) {
    if (token) {
      authBtn.textContent = "Logout";
      authBtn.href = "#";
      authBtn.onclick = (e) => {
        e.preventDefault();
        localStorage.removeItem("token");
        localStorage.removeItem("email");
        window.location.href = loginHref;
      };
    } else if (window.location.href == loginHref){
      authBtn.textContent = "Create account";
      authBtn.href = createHref;
    }
  }
});
