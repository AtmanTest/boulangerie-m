/* ============================================================
   L'ATELIER M — configuration de la base cloud
   provider : "local" (localStorage uniquement, défaut démo)
              "supabase" (Postgres managé, gratuit, voir schema.sql)
   url      : URL du projet Supabase (ex. https://xxxx.supabase.co)
   anonKey  : clé anon publique (conçue pour être publique ; la
              sécurité fine se règle côté RLS — voir schema.sql)
   Ces valeurs peuvent aussi être saisies dans l'admin
   (panneau « Base de données cloud ») : la saisie admin prime.
   ============================================================ */
window.CLOUD_DB = {
  provider: "supabase",       // base cloud active (table settings créée + testée de bout en bout)
  url: "https://uuxaifiystjbniezebaa.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1eGFpZml5c3RqYm5pZXplYmFhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwMzI5OTcsImV4cCI6MjExMjYwODk5N30.6OMENv31-3DN4xa4oLcBsul-ZVdiVJH1cx7X0zRqsK0"              // clé ANON publique (conçue pour être publique ; RLS protège la base)
};
