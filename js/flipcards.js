// Flip-Cards (Vergütung & Rezept): Klick dreht die Karte, die verdeckte Seite ist für Tastatur und Screenreader ausgeblendet.
document.querySelectorAll("[data-flip-card]").forEach(function (karte) {
  var vorne = karte.querySelector(".flip-front");
  var hinten = karte.querySelector(".flip-back");
  function setze(gedreht) {
    karte.classList.toggle("is-flipped", gedreht);
    vorne.setAttribute("aria-expanded", String(gedreht));
    vorne.setAttribute("aria-hidden", String(gedreht));
    vorne.tabIndex = gedreht ? -1 : 0;
    hinten.setAttribute("aria-hidden", String(!gedreht));
    hinten.tabIndex = gedreht ? 0 : -1;
  }
  vorne.addEventListener("click", function () { setze(true); hinten.focus({ preventScroll: true }); });
  hinten.addEventListener("click", function () { setze(false); vorne.focus({ preventScroll: true }); });
});
