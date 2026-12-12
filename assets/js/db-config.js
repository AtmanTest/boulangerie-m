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
  provider: "local",          // passez à "supabase" dès que la clé anon est saisie (admin ou ici)
  url: "https://wlxtulibsipesxpwkhyz.supabase.co",
  anonKey: ""                 // clé ANON publique (jamais la clé service_role !)
};
