/* ==========================================================================
   NASTAVENÍ WEBU – jediný soubor, který se upravuje při zapojení databáze.

   Sem patří POUZE veřejné údaje. Klíč "anon" / "publishable" veřejný je
   (chrání ho pravidla v supabase/schema.sql).
   NIKDY sem nevkládej heslo, klíč "service_role" ani "sb_secret_…".
   ========================================================================== */
window.ZP_CONFIG = {
  // Supabase → Project Settings → API Keys. Dokud je klíč prázdný, web běží z data/obsah.js.
  // Adresa = https://<Project ID>.supabase.co
  supabaseUrl: "https://ksajulimjpycaigjufeu.supabase.co",
  // Sem patří klíč "Publishable key" (sb_publishable_…), nikdy "Secret key".
  supabaseAnonKey: "sb_publishable_1WR6aVeveonvTW8Yslx8mg_ei1GEHDn",

  // Anonymní schránka důvěry (FaceUp / NNTB). Doplň odkaz, který škola používá.
  schrankaDuveryUrl: "",

  // Náhradní formulář (např. Microsoft Forms), dokud není zapojená databáze.
  externiFormularUrl: "",

  // Kontakty pro záložní odeslání podnětu e-mailem a hlášení chyb
  kontaktPredsedkyne: "kopack.li24@zaci.spse.cz",
  kontaktKoordinator: "svoboda@spse.cz"
};
