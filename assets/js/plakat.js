/* QR plakát: vypíše adresu webu a ukáže náhradní text, dokud chybí qr.png. */
(function () {
  "use strict";
  var img = document.getElementById("qr");
  function missing() { img.hidden = true; document.getElementById("qr-missing").hidden = false; }
  img.addEventListener("error", missing);
  if (img.complete && !img.naturalWidth) missing();
  if (location.protocol.indexOf("http") === 0) {
    document.getElementById("address").textContent = (location.host + location.pathname).replace(/plakat\.html$/, "");
  }
})();
