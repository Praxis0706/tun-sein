// Apps Script Web App URL — nach dem Deployment hier eintragen
const FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycbxffvwBThuPsrbrQpy7ONeyjWmPJaG55CK6MqMs6SuScoupeasD98j-Ox8npvRmPI4E/exec";

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("kontaktformular");
  if (!form) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const originalBtnText = submitBtn.textContent;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    // Achtung: form.name liefert das name-Attribut des Formulars, nicht das Feld.
    // Deshalb durchgehend über form.elements zugreifen.
    const f = form.elements;

    const data = {
      name: f.name.value.trim(),
      email: f.email.value.trim(),
      phone: f.phone.value.trim(),
      thema: f.thema.value,
      message: f.nachricht.value.trim(),
      consent: f.consent.checked,
      website: f.website ? f.website.value.trim() : ""
    };

    submitBtn.disabled = true;
    submitBtn.classList.add("is-loading");
    submitBtn.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span>Wird gesendet …';
    clearFormStatus(form);

    fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // avoids CORS preflight to Apps Script
      body: JSON.stringify(data)
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (result) {
        if (result.result === "success") {
          zeigeKontaktErfolg(form);
          form.reset();
        } else {
          showFormStatus(form, "error", "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut oder schreiben Sie uns direkt eine E-Mail.");
        }
      })
      .catch(function () {
        showFormStatus(form, "error", "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut oder schreiben Sie uns direkt eine E-Mail.");
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.classList.remove("is-loading");
        submitBtn.textContent = originalBtnText;
      });
  });
});

// Erfolg: Formular blendet aus, an seiner Stelle erscheint der Haken (gleiche Optik wie bei der Bewerbung).
function zeigeKontaktErfolg(form) {
  const hoehe = form.offsetHeight;
  const erfolg = document.createElement("div");
  erfolg.className = "formular-erfolg kontakt-erfolg";
  erfolg.setAttribute("role", "status");
  erfolg.style.minHeight = Math.min(hoehe, 520) + "px";
  erfolg.innerHTML =
    '<div class="erfolg-haken" aria-hidden="true"><span class="erfolg-welle"></span>' +
    '<svg viewBox="0 0 84 84" width="88" height="88"><circle cx="42" cy="42" r="38"/>' +
    '<path d="M26 43l11 11 21-23"/></svg></div>' +
    '<h3 tabindex="-1">Anfrage gesendet</h3>' +
    '<p>Vielen Dank für Ihre Nachricht. Sie erhalten gleich eine Bestätigung per E-Mail, wir melden uns so bald wie möglich bei Ihnen.</p>';
  form.style.transition = "opacity .35s ease, transform .35s ease";
  form.style.opacity = "0";
  form.style.transform = "translateY(-8px)";
  setTimeout(function () {
    form.style.display = "none";
    form.parentNode.insertBefore(erfolg, form.nextSibling);
    requestAnimationFrame(function () { erfolg.classList.add("sichtbar"); });
    erfolg.querySelector("h3").focus({ preventScroll: true });
    const oben = erfolg.getBoundingClientRect().top;
    if (oben < 80 || oben > window.innerHeight * 0.6) erfolg.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 350);
}

function showFormStatus(form, type, message) {
  const status = document.createElement("p");
  status.className = "form-status form-status-" + type;
  status.textContent = message;
  form.appendChild(status);
}

function clearFormStatus(form) {
  const existing = form.querySelector(".form-status");
  if (existing) existing.remove();
}
