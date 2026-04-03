# 𝕏 Clone — AdonisJS 6

[![Live Demo](https://img.shields.io/badge/🌐_Demo_Live-x--adonis--web.onrender.com-1DA1F2?style=for-the-badge&logo=x&logoColor=white)](https://x-adonis-web.onrender.com)

Un clone premium de 𝕏 (anciennement Twitter) construit avec **AdonisJS 6**, **Tailwind CSS 4** et **Alpine.js**. Ce projet intègre des fonctionnalités sociales avancées, un système d'e-mail transactionnel et une intelligence artificielle (Grok).

> 🔗 **Application en ligne** : [https://x-adonis-web.onrender.com](https://x-adonis-web.onrender.com)

---

## 📸 Aperçu

| Page d'accueil | Timeline |
|:-:|:-:|
| Landing page avec inscription et connexion | Flux de tweets des utilisateurs suivis |

---

## 🚀 Fonctionnalités

### 🐦 Tweets & Interactions
- **Timeline** : Flux de tweets en temps réel des utilisateurs suivis.
- **Création & Édition** : Postez des tweets avec support multimédia (images/vidéos) et modifiez vos propres posts.
- **Commentaires** : Système de fils de discussion avec réponses imbriquées et compteurs dynamiques.
- **Likes** : Aimez et retirez vos likes sur les tweets.
- **Retweets** : Republiez les tweets d'autres utilisateurs sur votre profil.
- **Hashtags** : Ajoutez des `#hashtags` à vos tweets, consultez les tendances.

### 👥 Social & Profils
- **Suivi d'utilisateurs** : Abonnez-vous et désabonnez-vous pour personnaliser votre timeline.
- **Blocage** : Bloquez et débloquez des utilisateurs indésirables.
- **Listes** : Consultez les listes d'abonnés et d'abonnements pour n'importe quel profil.
- **Suggestions « Qui suivre »** : Algorithme de suggestion basé sur les utilisateurs non suivis.
- **Profils complets** : Personnalisez votre photo, bio et bannière.
- **Compte privé** : Activez le mode privé pour contrôler qui peut voir vos tweets.

### 🤖 Intelligence Artificielle (Grok)
- **Génération de Tweets** : Demandez à Grok d'écrire des tweets pour vous selon un sujet.
- **Analyse de Profil** : Grok analyse votre engagement et vous donne des conseils.
- **Hashtags Intelligents** : Suggestions de tags basées sur le contenu de votre tweet.

### 🔐 Sécurité & Authentification
- **Inscription & Connexion** : Système complet avec validation des données.
- **Mot de passe oublié** : Réinitialisation par e-mail avec lien sécurisé (SMTP Gmail).
- **Vérification d'e-mail** : Confirmation de l'adresse e-mail à l'inscription.
- **Authentification à deux facteurs (2FA)** : Code de vérification envoyé par e-mail.
- **Modification du mot de passe** : Avec vérification de l'ancien mot de passe.
- **Déconnexion sécurisée** : Gestion des sessions avec cookies HTTP-only.

### 🔍 Recherche & Découverte
- **Recherche globale** : Trouvez des utilisateurs et des tweets par mot-clé.
- **Tendances** : Classement des hashtags les plus utilisés.

---

## 🛠️ Stack Technique

| Technologie | Rôle |
|-------------|------|
| [AdonisJS 6](https://adonisjs.com/) | Framework backend (Node.js) |
| [PostgreSQL](https://www.postgresql.org/) | Base de données relationnelle |
| [Lucid ORM](https://lucid.adonisjs.com/) | ORM pour les requêtes SQL |
| [Edge.js](https://edgejs.dev/) | Moteur de templates |
| [Alpine.js](https://alpinejs.dev/) | Interactivité frontend |
| [Tailwind CSS 4](https://tailwindcss.com/) | Framework CSS utilitaire |
| [Vite](https://vitejs.dev/) | Bundler JavaScript |
| [Gmail SMTP](https://support.google.com/mail/) | Envoi d'e-mails transactionnels |

---

## ⚙️ Installation locale

### Pré-requis
- **Node.js** >= 20.6.0
- **PostgreSQL** installé et démarré
- **Git**

### 1. Cloner le projet
```bash
git clone https://github.com/kadea-academy-learners/capstone-x-clone-adonis-Joelnkiere.git
cd capstone-x-clone-adonis-Joelnkiere
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Configurer l'environnement
Copiez le fichier `.env.example` vers `.env` et ajustez les valeurs :
```bash
cp .env.example .env
node ace generate:key
```

Modifiez le fichier `.env` avec vos paramètres PostgreSQL locaux :
```env
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
DB_DATABASE=x_adonis
```

### 4. Créer la base de données et lancer les migrations
```bash
node ace migration:run
```

### 5. (Optionnel) Remplir la base avec des données de test
```bash
node ace db:seed
```

### 6. Lancer le serveur de développement
```bash
npm run dev
```
L'application sera accessible sur **http://localhost:3333**.

---

## 🌍 Déploiement sur Render

L'application est déployée sur [Render.com](https://render.com) avec la configuration suivante :

### Configuration (`render.yaml`)
```yaml
services:
  - type: web
    name: x-adonis-web
    env: node
    plan: free
    region: frankfurt
    buildCommand: npm install --include=dev && node ace build
    startCommand: cd build && npm ci --omit=dev && node ace migration:run --force && node bin/server.js
```

### Variables d'environnement requises sur Render

| Variable | Description |
|----------|-------------|
| `APP_KEY` | Clé secrète de l'application (générée automatiquement) |
| `DATABASE_URL` | URL interne de la base PostgreSQL Render |
| `NODE_ENV` | `production` |
| `HOST` | `0.0.0.0` |
| `PORT` | `10000` |
| `APP_URL` | `https://x-adonis-web.onrender.com` |
| `SESSION_DRIVER` | `cookie` |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USERNAME` | Adresse Gmail pour l'envoi des e-mails |
| `SMTP_PASSWORD` | Mot de passe d'application Gmail (16 caractères) |

### Commandes de production
```bash
# Compiler le projet
node ace build

# Lancer les migrations en production
node ace migration:run --force

# Démarrer le serveur
node bin/server.js
```

---

## 📁 Structure du projet

```
X-adonis/
├── app/
│   ├── controllers/     # Logique métier (Tweets, Follows, Likes...)
│   ├── models/           # Modèles Lucid (User, Tweet, Comment...)
│   └── helpers/          # Fonctions utilitaires (tendances, auth...)
├── config/               # Configuration (database, mail, session...)
├── database/
│   ├── migrations/       # Schéma de la base de données
│   └── seeders/          # Données de test
├── resources/
│   └── views/            # Templates Edge.js
│       ├── components/   # Composants réutilisables (layouts, partials)
│       ├── pages/        # Pages de l'application
│       └── emails/       # Templates d'e-mails
├── start/
│   ├── routes.ts         # Définition des routes
│   ├── env.ts            # Validation des variables d'environnement
│   └── kernel.ts         # Middlewares
├── render.yaml           # Configuration de déploiement Render
└── package.json
```

---
## slide: https://docs.google.com/presentation/d/1A_BHyk4QqjRAN3Dnp_2ggg46e4D8SCId/edit?usp=sharing&ouid=112436244362860536024&rtpof=true&sd=true

## 👤 Auteur

**Joe Nkiere** — Kadea Academy  
Projet Capstone 2026

---

*Projet réalisé avec ❤️ dans le cadre du parcours Kadea Academy.*
