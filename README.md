# Maths Expertes — Tracker 📐

**883 exercices, 11 chapitres, progression sauvegardée en base de données.**

---

## Étape 1 — Installer les dépendances Node

```bash
cd maths-tracker
npm install
```

---

## Étape 2 — Créer le projet Supabase

1. Va sur **supabase.com** et connecte-toi (avec ton compte GitHub)
2. Clique **New project** → donne-lui un nom (ex: `maths-tracker`) → choisis une région (Europe West) → clique **Create project**
3. Attends ~1 min que le projet démarre
4. Va dans **SQL Editor** → **New query**
5. Colle le contenu du fichier `supabase_schema.sql` et clique **Run**
6. Va dans **Project Settings** → **API**
7. Copie :
   - **Project URL** (ex: `https://xxxx.supabase.co`)
   - **anon / public key** (la longue clé)

---

## Étape 3 — Variables d'environnement

Crée un fichier `.env` à la racine du projet :

```
VITE_SUPABASE_URL=https://TONPROJET.supabase.co
VITE_SUPABASE_ANON_KEY=ta_clé_anon_ici
```

---

## Étape 4 — Lancer en local pour tester

```bash
npm run dev
```

Ouvre http://localhost:5173 — tu dois voir le dashboard avec les 11 chapitres.

---

## Étape 5 — Mettre sur GitHub

```bash
git init
git add .
git commit -m "Initial commit — maths tracker"
```

Va sur **github.com** → **New repository** → nomme-le `maths-tracker` → clique **Create**

Puis dans ton terminal :

```bash
git remote add origin https://github.com/TON_PSEUDO/maths-tracker.git
git branch -M main
git push -u origin main
```

---

## Étape 6 — Déployer sur Vercel

1. Va sur **vercel.com** et connecte-toi avec GitHub
2. Clique **Add New Project** → importe `maths-tracker`
3. Dans **Environment Variables**, ajoute :
   - `VITE_SUPABASE_URL` → ta valeur
   - `VITE_SUPABASE_ANON_KEY` → ta valeur
4. Clique **Deploy**

En 2 minutes tu as une URL publique comme `maths-tracker.vercel.app` ! 🎉

---

## Structure du projet

```
maths-tracker/
├── src/
│   ├── App.jsx          ← Dashboard complet
│   ├── data.js          ← Les 883 exercices
│   ├── supabase.js      ← Connexion DB
│   └── main.jsx         ← Point d'entrée
├── supabase_schema.sql  ← SQL à coller dans Supabase
├── index.html
├── package.json
└── vite.config.js
```
