const API_BASE = "http://localhost:5000";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".login-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
      const res = await fetch(`${API_BASE}/api/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credentials: { email, password },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data?.errors?.global || "Login failed");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("email", email);

      // Redirect back where user came from (if set)
      const redirect = localStorage.getItem("redirectAfterLogin");
      if (redirect) {
        localStorage.removeItem("redirectAfterLogin");
        window.location.href = redirect;
        return;
      }

      // default
      window.location.href = "home.html";
    } catch (err) {
      alert("Server error: " + err.message);
    }
  });
});
