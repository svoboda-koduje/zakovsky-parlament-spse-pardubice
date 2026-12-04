/* ==========================================================================
   Česká typografie: jednopísmenná předložka nebo spojka (a, i, k, o, s, u, v, z)
   nesmí zůstat viset na konci řádku. Spojíme ji s následujícím slovem
   nezlomitelnou mezerou.

   Běží i na textech, které do administrace napíšou studenti, takže se o pravidlo
   nikdo nemusí starat ručně. Soubor je samostatný – stačí ho načíst na stránce.
   ========================================================================== */
(function () {
  "use strict";
  var PREDLOZKY = /(^|[\s(\[„"'])([aikosuvzAIKOSUVZ])[ \t]+/g;

  function typo(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        /* Do polí formuláře, kódu a skriptů nezasahujeme. */
        var p = n.parentNode;
        return (p && /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/.test(p.nodeName))
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = walker.nextNode())) {
      /* Opakujeme, dokud se text mění. Jeden průchod totiž nezvládne dvě
         předložky za sebou („a o zápis“): mezera mezi nimi se už spotřebovala
         na první shodu. Strop drží počet průchodů na uzdě. */
      var fixed = n.nodeValue;
      for (var i = 0; i < 4; i++) {
        var next = fixed.replace(PREDLOZKY, "$1$2 ");
        if (next === fixed) break;
        fixed = next;
      }
      if (fixed !== n.nodeValue) n.nodeValue = fixed;
    }
  }

  window.ZP_TYPO = typo;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { typo(document.body); });
  } else {
    typo(document.body);
  }
})();
