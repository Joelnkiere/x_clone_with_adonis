# 𝕏 Clone — AdonisJS 6

Un clone premium de 𝕏 (anciennement Twitter) construit avec **AdonisJS 6**, **Tailwind CSS 4** et **Alpine.js**. Ce projet intègre des fonctionnalités sociales avancées et une intelligence artificielle (Grok).

## 🚀 Fonctionnalités

### 🐦 Tweets & Interactions
- **Timeline** : Flux de tweets en temps réel des utilisateurs suivis.
- **Création & Édition** : Postez des tweets avec support multimédia (images/vidéos) et modifiez vos propres posts.
- **Commentaires** : Système de fils de discussion avec réponses imbriquées et compteurs dynamiques.
- **Likes** : Aimez et retirez vos likes sur les tweets.

### 👥 Social & Profils
- **Suivi d'utilisateurs** : Abonnez-vous et désabonnez-vous pour personnaliser votre timeline.
- **Listes** : Consultez les listes d'abonnés et d'abonnements pour n'importe quel profil.
- **Suggestions "Qui suivre"** : Algorithme de suggestion basé sur les utilisateurs non suivis.
- **Profils complets** : Personnalisez votre photo, bio et bannière.

### 🤖 Intelligence Artificielle (Grok)
- **Génération de Tweets** : Demandez à Grok d'écrire des tweets pour vous selon un sujet.
- **Analyse de Profil** : Grok analyse votre engagement et vous donne des conseils.
- **Hashtags Intelligents** : Suggestions de tags basées sur le contenu de votre tweet.

### 🔐 Sécurité & Paramètres
- **Authentification** : Système complet de connexion et d'inscription.
- **Sécurité** : Modification du mot de passe avec vérification de l'ancien.
- **Déconnexion** : Gestion sécurisée des sessions.

## 🛠️ Stack Technique

- **Backend** : [AdonisJS 6](https://adonisjs.com/) (Node.js)
- **Base de données** : SQLite (via Lucid ORM)
- **Frontend** : Edge.js templates, Alpine.js
- **Styling** : Tailwind CSS 4
- **Bundler** : Vite

## ⚙️ Installation

### 1. Cloner le projet
```bash
git clone <url-du-repo>
cd X-adonis
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Configurer l'environnement
Copiez le fichier `.env.example` vers `.env` et générez la clé de l'application :
```bash
cp .env.example .env
node ace generate:key
```

### 4. Lancer les migrations
```bash
node ace migration:run
```

### 5. Lancer le serveur de développement
```bash
npm run dev
```
L'application sera accessible sur `http://localhost:3333`.

---
*Projet réalisé avec ❤️ par Joe Nkiere.*
