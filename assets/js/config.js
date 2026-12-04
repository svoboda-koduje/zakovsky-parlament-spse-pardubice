/* ==========================================================================
   NASTAVENÍ WEBU – jediný soubor, který se upravuje při zapojení databáze.

   Sem patří POUZE veřejné údaje. Klíč "anon" / "publishable" veřejný je
   (chrání ho pravidla v supabase/schema.sql).
   NIKDY sem nevkládej heslo, klíč "service_role" ani "sb_secret_…".
   ========================================================================== */
window.ZP_CONFIG = {
  // Supabase → Project Settings → API. Dokud je prázdné, web běží z data/obsah.js.
  supabaseUrl: "",
  supabaseAnonKey: "",

  // Anonymní schránka důvěry (FaceUp / NNTB). Doplň odkaz, který škola používá.
  schrankaDuveryUrl: "",

  // Náhradní formulář (např. Microsoft Forms), dokud není zapojená databáze.
  externiFormularUrl: "",

  // Kontakty pro záložní odeslání podnětu e-mailem a hlášení chyb
  kontaktPredsedkyne: "kopack.li24@zaci.spse.cz",
  kontaktKoordinator: "svoboda@spse.cz"
};
