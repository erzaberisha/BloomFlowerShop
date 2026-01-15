const API_BASE = "http://localhost:5000";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".auth-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const passwordConfirmation = document.getElementById("confirmPassword").value;

    if (password !== passwordConfirmation) {
      document.getElementById("password").classList.add("error");
      document.getElementById("confirmPassword").classList.add("error");
      alert("Passwords do not match!");
      return;
    } else {
      document.getElementById("password").classList.remove("error");
      document.getElementById("confirmPassword").classList.remove("error");
    }

    try {
      const res = await fetch(`${API_BASE}/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user: { email, password, passwordConfirmation }
        })
      });

      const data = await res.json();

      if (!res.ok) {
        const msg =
          data?.errors?.email ||
          data?.errors?.password ||
          data?.errors?.passwordConfirmation ||
          data?.errors?.global ||
          "Register failed";
        alert(msg);
        return;
      }

      alert("Account created successfully!");
      form.reset();
      window.location.href = "login.html";
    } catch (err) {
      alert("Server error: " + err.message);
    }
  });
});
