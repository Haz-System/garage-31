# Garage 31 – Seysses

- `/` : site vitrine
- `/atelier/` : Espace atelier (réservé à l'équipe, connexion par lien e-mail)
- `/devis/?t=…` : page où le client consulte, signe et accepte son devis

Données : Supabase (projet Supabase `garage-du-centre`). La clé publiable dans `atelier/web.js` et `devis/index.html` est publique par conception ; l'accès aux données est protégé par les règles de la base.
