/* Sign-in page: password visibility toggle + lightweight validation. */
(function () {
  "use strict";

  var form = document.getElementById("signin-form");
  if (!form) return;

  var email = document.getElementById("email");
  var password = document.getElementById("password");
  var fieldEmail = document.getElementById("field-email");
  var fieldPassword = document.getElementById("field-password");
  var toggle = document.getElementById("toggle-password");

  /* Password show / hide */
  if (toggle) {
    toggle.addEventListener("click", function () {
      var show = password.type === "password";
      password.type = show ? "text" : "password";
      toggle.setAttribute("aria-pressed", String(show));
      toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
      var svg = toggle.querySelector("svg");
      if (svg) svg.setAttribute("data-icon", show ? "eye" : "eye-off");
    });
  }

  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validateEmail() {
    var ok = emailRe.test(email.value.trim());
    fieldEmail.classList.toggle("is-invalid", !ok);
    email.setAttribute("aria-invalid", String(!ok));
    return ok;
  }
  function validatePassword() {
    var ok = password.value.length > 0;
    fieldPassword.classList.toggle("is-invalid", !ok);
    password.setAttribute("aria-invalid", String(!ok));
    return ok;
  }

  /* Clear the error the moment the user fixes the field */
  email.addEventListener("input", function () {
    if (fieldEmail.classList.contains("is-invalid")) validateEmail();
  });
  password.addEventListener("input", function () {
    if (fieldPassword.classList.contains("is-invalid")) validatePassword();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var okE = validateEmail();
    var okP = validatePassword();
    if (!okE) { email.focus(); return; }
    if (!okP) { password.focus(); return; }
    // Prototype: no real auth — brief busy state, then go to the dashboard.
    var btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.setAttribute("aria-busy", "true"); btn.textContent = "Signing in…"; }
    window.setTimeout(function () { window.location.href = "state-flows.html"; }, 450);
  });
})();
