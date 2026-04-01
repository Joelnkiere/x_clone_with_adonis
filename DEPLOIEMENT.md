# 🚀 Guide UNIVERSEL : Déployer une application AdonisJS 6 sur Render.com

Ce guide vous accompagne **pas à pas** pour déployer **n'importe quelle application AdonisJS 6** (avec PostgreSQL et SMTP) sur Render.com. Il est rédigé pour un développeur junior.

---

## 📋 Table des matières

- [Pré-requis](#pré-requis)
- [PHASE 1 — Préparer le code](#phase-1--préparer-le-code-dans-vs-code)
- [PHASE 2 — Créer les services sur Render](#phase-2--créer-les-services-sur-render)
- [PHASE 3 — Déployer](#phase-3--déployer)
- [Erreurs courantes et solutions](#erreurs-courantes-et-solutions)
- [Checklist finale](#checklist-finale)

---

## Pré-requis

Avant de commencer, vérifiez que vous avez :

| Élément | Détail |
|---------|--------|
| ✅ Un compte GitHub | Votre code doit être poussé sur un dépôt GitHub |
| ✅ Un compte Render | Inscription gratuite sur [render.com](https://render.com) |
| ✅ Node.js >= 20.6.0 | Version locale sur votre ordinateur |
| ✅ PostgreSQL | Base de données utilisée en production |
| ✅ (Optionnel) Un compte Gmail | Pour l'envoi d'e-mails via SMTP |

---

# PHASE 1 — Préparer le code (dans VS Code)

Avant d'aller sur Render, il faut adapter votre projet AdonisJS pour qu'il fonctionne en mode "production".

---

## 1.1 — Vérifier la version Node.js dans `package.json`

AdonisJS 6 nécessite Node.js >= 20.6.0. Render utilise Node 20 par défaut. Si votre `package.json` demande une version trop récente (ex : 22, 24), Render plantera.

### Ce que vous faites :
1. Ouvrez `package.json` à la racine de votre projet
2. Cherchez le bloc `"engines"` :

```json
"engines": {
    "node": ">=20.6.0"
}
```

3. Si la version est supérieure à 20 (ex : `>=22.0.0` ou `>=24.0.0`), **remplacez-la** par `>=20.6.0`
4. Sauvegardez avec **Ctrl + S**

> [!WARNING]
> Si vous mettez une version trop récente, le serveur Render ne la trouvera pas et plantera avec `Exited with status 1 while building your code`.

---

## 1.2 — Créer le fichier `render.yaml`

Ce fichier dit à Render **comment construire et démarrer** votre application.

### Ce que vous faites :
1. Dans VS Code, faites un **clic droit** sur la racine de votre projet (là où se trouve `package.json`)
2. Cliquez sur **"Nouveau fichier"**
3. Tapez `render.yaml` et appuyez sur **Entrée**
4. Collez ce contenu :

```yaml
services:
  - type: web
    name: mon-app-adonis          # <-- Remplacez par le nom de votre app
    env: node
    plan: free
    region: frankfurt              # Ou : oregon, ohio, singapore...
    buildCommand: npm install --include=dev && node ace build && cd build && npm ci --omit=dev
    startCommand: cd build && node ace migration:run --force && node bin/server.js
    envVars:
      # --- Variables gérées automatiquement par Render ---
      - key: NODE_ENV
        value: production
      - key: HOST
        value: 0.0.0.0
      - key: PORT
        value: 10000
      - key: LOG_LEVEL
        value: info
      - key: APP_KEY
        generateValue: true
      # --- Variables à remplir MANUELLEMENT dans le tableau de bord Render ---
      - key: DATABASE_URL
        sync: false
      # (Optionnel) Si votre app envoie des e-mails :
      - key: SMTP_HOST
        sync: false
      - key: SMTP_PORT
        sync: false
      - key: SMTP_USERNAME
        sync: false
      - key: SMTP_PASSWORD
        sync: false
```

5. **Personnalisez** le champ `name` avec le nom de votre application
6. Sauvegardez avec **Ctrl + S**

### Explication détaillée de chaque ligne :

| Ligne | Signification |
|-------|---------------|
| `type: web` | C'est un serveur web (pas un worker ni un cron job) |
| `name: mon-app-adonis` | Le nom qui apparaîtra sur Render |
| `env: node` | Environnement Node.js |
| `plan: free` | Plan gratuit (serveur s'endort après 50 sec d'inactivité) |
| `region: frankfurt` | Région du serveur |
| `buildCommand` | **Étape de compilation** |
| → `npm install --include=dev` | Installe TOUTES les dépendances, y compris TypeScript et les outils AdonisJS |
| → `node ace build` | Compile le TypeScript en JavaScript et prépare les assets |
| → `cd build && npm ci --omit=dev` | Entre dans le dossier build et installe uniquement les dépendances de production |
| `startCommand` | **Étape de démarrage** |
| → `cd build` | Se déplace dans le dossier compilé |
| → `node ace migration:run --force` | Crée/met à jour les tables dans la base de données |
| → `node bin/server.js` | Démarre le serveur AdonisJS |
| `generateValue: true` | Render génère une chaîne aléatoire (pour la clé secrète) |
| `sync: false` | Le nom de la variable est créé, mais la valeur doit être remplie à la main |

> [!IMPORTANT]
> **Pourquoi `--include=dev` ?**
> En mode production (`NODE_ENV=production`), NPM n'installe PAS les dépendances de développement comme TypeScript, `@poppinss/ts-exec`, etc. Mais AdonisJS en a **besoin** pour la commande `node ace build`. On force donc leur installation avec `--include=dev`.

> [!IMPORTANT]
> **Pourquoi `node ace migration:run --force` dans le startCommand ?**
> Le plan gratuit de Render **n'autorise pas l'accès au terminal** (Shell). On ne peut donc pas se connecter au serveur pour taper des commandes manuellement. En mettant la migration dans le `startCommand`, les tables sont créées automatiquement à chaque démarrage.

---

## 1.3 — Adapter `config/database.ts` (Support DATABASE_URL)

En développement local, on se connecte à PostgreSQL avec des variables séparées (`DB_HOST`, `DB_PORT`, `DB_USER`, etc.). Sur Render, PostgreSQL fournit **une seule URL de connexion** appelée `DATABASE_URL`.

### Ce que vous faites :
1. Ouvrez `config/database.ts`
2. Cherchez la propriété `connection` dans la connexion `pg` (environ ligne 20-28) :

**Avant :**
```typescript
pg: {
    client: 'pg',
    connection: {
        host: env.get('DB_HOST'),
        port: env.get('DB_PORT'),
        user: env.get('DB_USER'),
        password: env.get('DB_PASSWORD'),
        database: env.get('DB_DATABASE'),
    },
```

**Après :**
```typescript
pg: {
    client: 'pg',
    connection: env.get('DATABASE_URL') ? env.get('DATABASE_URL') : {
        host: env.get('DB_HOST'),
        port: env.get('DB_PORT'),
        user: env.get('DB_USER'),
        password: env.get('DB_PASSWORD'),
        database: env.get('DB_DATABASE'),
    },
```

3. Sauvegardez avec **Ctrl + S**

> [!NOTE]
> **Rien ne change en local !** Si `DATABASE_URL` n'existe pas dans votre `.env` local, le code utilise les anciennes variables séparées comme avant.

---

## 1.4 — Adapter `start/env.ts` (Variables optionnelles)

AdonisJS valide **strictement** les variables d'environnement au démarrage. Si une seule variable déclarée est absente → **crash immédiat** avec `EnvValidationException`.

Sur Render, certaines variables (e-mail, URL, session) ne sont pas toujours définies. Il faut les rendre **optionnelles**.

### Ce que vous faites :
1. Ouvrez `start/env.ts`
2. Ajoutez `DATABASE_URL` et rendez optionnelles les variables qui ne sont pas critiques :

```typescript
import { Env } from '@adonisjs/core/env'

export default await Env.create(new URL('../', import.meta.url), {
  // --- Variables OBLIGATOIRES (toujours présentes) ---
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  HOST: Env.schema.string({ format: 'host' }),
  LOG_LEVEL: Env.schema.string(),
  APP_KEY: Env.schema.secret(),

  // --- Variables OPTIONNELLES (peuvent être absentes sur Render) ---
  APP_URL: Env.schema.string.optional({ format: 'url', tld: false }),
  SESSION_DRIVER: Env.schema.enum.optional(['cookie', 'memory'] as const),

  // Base de données
  DATABASE_URL: Env.schema.string.optional(),
  DB_HOST: Env.schema.string.optional({ format: 'host' }),
  DB_PORT: Env.schema.number.optional(),
  DB_USER: Env.schema.string.optional(),
  DB_PASSWORD: Env.schema.string.optional(),
  DB_DATABASE: Env.schema.string.optional(),

  // SMTP (si votre app envoie des e-mails)
  SMTP_HOST: Env.schema.string.optional({ format: 'host' }),
  SMTP_PORT: Env.schema.number.optional(),
  SMTP_USERNAME: Env.schema.string.optional(),
  SMTP_PASSWORD: Env.schema.string.optional(),
})
```

3. Sauvegardez avec **Ctrl + S**

> [!NOTE]
> Le mot `.optional()` dit à Adonis : *"Si cette variable est vide ou absente, ne plante pas."*

---

## 1.5 — Corriger les erreurs TypeScript (Valeurs par défaut)

Quand on rend une variable `.optional()`, TypeScript considère qu'elle peut être `undefined`. Si un fichier de configuration attend une `string` stricte → erreur de compilation `TS2322`.

**Solution :** Ajouter des valeurs par défaut avec `|| ''`.

### Fichier `config/mail.ts` (si votre app envoie des e-mails) :

Cherchez les lignes `user` et `pass` dans le bloc `auth` et ajoutez `|| ''` :

```typescript
auth: {
    type: 'login',
    user: env.get('SMTP_USERNAME') || '',    // <-- Ajoutez || ''
    pass: env.get('SMTP_PASSWORD') || '',    // <-- Ajoutez || ''
},
```

### Fichier `config/session.ts` :

Cherchez la ligne `store` et ajoutez `|| 'cookie'` :

```typescript
store: env.get('SESSION_DRIVER') || 'cookie',   // <-- Ajoutez || 'cookie'
```

Sauvegardez les deux fichiers avec **Ctrl + S**.

---

## 1.6 — Rendre les migrations idempotentes (Optionnel mais recommandé)

Si vous avez des migrations qui **modifient** des tables existantes (ajout de colonnes), elles risquent de planter lors d'un re-déploiement avec `column "xxx" already exists`.

### Ce que vous faites :

Pour chaque migration qui utilise `alterTable` et `table.xxx()`, ajoutez une vérification :

**Avant :**
```typescript
async up() {
    this.schema.alterTable('users', (table) => {
        table.boolean('is_verified').defaultTo(false)
    })
}
```

**Après :**
```typescript
async up() {
    const hasColumn = await this.schema.hasColumn('users', 'is_verified')
    this.schema.alterTable('users', (table) => {
        if (!hasColumn) table.boolean('is_verified').defaultTo(false)
    })
}
```

> [!NOTE]
> Les migrations qui utilisent `createTable` (et non `alterTable`) n'ont PAS besoin de cette vérification, car Adonis gère déjà les doublons de tables via sa table interne `adonis_schema`.

---

## 1.7 — Pousser tout sur GitHub

### Ce que vous faites :
1. Ouvrez le **Terminal** dans VS Code (**Ctrl + ù** ou menu Terminal → Nouveau terminal)
2. Tapez ces commandes une par une :

```bash
git add .
```

```bash
git commit -m "feat: prepare project for render deployment"
```

```bash
git push origin main
```

3. Si une fenêtre de connexion GitHub apparaît, connectez-vous.

---

# PHASE 2 — Créer les services sur Render

---

## 2.1 — Se connecter à Render

1. Ouvrez votre navigateur (Chrome, Edge, Firefox...)
2. Allez sur **https://render.com**
3. Cliquez sur **"Get Started for Free"** (en haut à droite)
4. Cliquez sur **"Sign in with GitHub"**
5. Si GitHub demande une autorisation, cliquez sur **"Authorize Render"**
6. Vous arrivez sur le **Dashboard** de Render

---

## 2.2 — Créer la base de données PostgreSQL

> [!CAUTION]
> Render autorise **UNE SEULE** base de données gratuite par compte. Si vous en avez déjà une d'un autre projet, vous pouvez la réutiliser (il suffit de copier son Internal Database URL).

1. Sur le Dashboard, cliquez sur **"+ New"** (bouton en haut à droite)
2. Dans le menu déroulant, cliquez sur **"PostgreSQL"**
3. Remplissez les champs :
   - **Name** : le nom de votre base (ex : `mon-app-db`)
   - **Database** : le nom de la base de données (ex : `mon_app`)
   - **User** : le nom d'utilisateur (ex : `mon_app_user`)
   - **Region** : **Frankfurt (EU Central)** (choisissez la même région que votre Web Service)
   - **PostgreSQL Version** : laissez la valeur par défaut
   - **Instance Type** : sélectionnez **Free**
4. Cliquez sur **"Create Database"**
5. Attendez que le statut passe à **"Available"** (1-2 minutes)

### Copier l'URL de connexion :
1. Vous êtes sur la page **Info** de votre base de données
2. **Descendez** jusqu'à la section **"Connections"**
3. Trouvez **"Internal Database URL"**
4. Cliquez sur le bouton **📋** (copier) à droite de l'URL
5. **Gardez cette URL** — on en a besoin à l'étape suivante

> [!CAUTION]
> Prenez l'URL **"Internal"** (pas "External") ! L'interne est gratuite et rapide. L'externe peut coûter de l'argent.

L'URL ressemble à :
```
postgresql://mon_app_user:aBcDeFgH12345@dpg-abc123xyz/mon_app
```

---

## 2.3 — Créer le Web Service

### Méthode 1 : Via Blueprint (recommandée, car vous avez un `render.yaml`)
1. Cliquez sur **"+ New"** → **"Blueprint"**
2. Trouvez votre dépôt GitHub dans la liste
3. Cliquez sur **"Connect"** à côté du dépôt
4. Vérifiez que la branche est `main`
5. Cliquez sur **"Apply"**
6. Render lit votre `render.yaml` et crée le service automatiquement

### Méthode 2 : Manuellement (si vous n'avez pas de `render.yaml`)
1. Cliquez sur **"+ New"** → **"Web Service"**
2. Connectez votre dépôt GitHub
3. Remplissez les champs :
   - **Name** : le nom de votre service
   - **Region** : Frankfurt (même que la base de données)
   - **Branch** : `main`
   - **Runtime** : `Node`
   - **Build Command** : `npm install --include=dev && node ace build && cd build && npm ci --omit=dev`
   - **Start Command** : `cd build && node ace migration:run --force && node bin/server.js`
   - **Instance Type** : Free
4. Cliquez sur **"Create Web Service"**

---

## 2.4 — Configurer les variables d'environnement

Les variables avec `sync: false` du `render.yaml` (ou les variables manquantes si vous avez créé le service manuellement) doivent être remplies **à la main**.

### Ce que vous faites :
1. Sur le Dashboard Render, cliquez sur votre **Web Service** (icône 🌐)
2. Dans le menu noir à gauche, cliquez sur **"Environment"**
3. Cliquez sur **"Edit"** (en haut à droite)
4. Descendez en bas de la liste
5. Pour chaque variable, cliquez sur **"Add Environment Variable"**
6. Remplissez les champs **KEY** et **VALUE** :

### Variables à ajouter :

| KEY | VALUE | Obligatoire ? |
|-----|-------|:---:|
| `DATABASE_URL` | L'Internal Database URL copiée à l'étape 2.2 | ✅ Oui |
| `APP_URL` | `https://VOTRE-SERVICE.onrender.com` | ✅ Oui |
| `SESSION_DRIVER` | `cookie` | ✅ Oui |
| `SMTP_HOST` | `smtp.gmail.com` | Si e-mails |
| `SMTP_PORT` | `587` | Si e-mails |
| `SMTP_USERNAME` | Votre adresse Gmail | Si e-mails |
| `SMTP_PASSWORD` | Mot de passe d'application Gmail (16 caractères) | Si e-mails |

7. Cliquez sur **"Save Changes"**

> [!IMPORTANT]
> **Mot de passe d'application Gmail :** Ce n'est PAS votre mot de passe Gmail normal !
> 1. Allez sur https://myaccount.google.com
> 2. Cliquez sur **Sécurité** → **Vérification en 2 étapes** (activez-la si ce n'est pas fait)
> 3. En bas, cliquez sur **Mots de passe des applications**
> 4. Créez un mot de passe → Copiez les 16 caractères générés
> 5. Collez-les comme valeur de `SMTP_PASSWORD` sur Render

---

# PHASE 3 — Déployer

## 3.1 — Lancer le déploiement

1. Dans le menu gauche de votre service, cliquez sur **"Events"**
2. En haut à droite, cliquez sur **"Manual Deploy"**
3. Cliquez sur **"Clear build cache & deploy"**

> [!WARNING]
> **Utilisez toujours "Clear build cache & deploy"** lors du premier déploiement ou après des modifications de configuration. Cela force Render à tout reconstruire de zéro.

## 3.2 — Suivre les logs

1. Pendant le déploiement, cliquez sur **"Logs"** dans le menu gauche pour voir ce qui se passe
2. Vous verrez défiler :
   - `npm install` → Installation des dépendances ⏳
   - `node ace build` → Compilation TypeScript ⏳
   - `npm ci --omit=dev` → Préparation production (dans /build) ⏳
   - `Build successful` → ✅ Compilation terminée
   - `migration:run` → Création des tables ⏳
   - `Server started on port 10000` → ✅ **Le serveur tourne !**
3. Le badge en haut passe de "Deploying" à **✅ Live**

## 3.3 — Tester

1. Ouvrez votre navigateur
2. Allez sur `https://VOTRE-SERVICE.onrender.com`
3. Votre application est en ligne ! 🎉

> [!NOTE]
> **Premier chargement lent :** Le plan gratuit met le serveur en veille après 50 secondes d'inactivité. Le premier chargement après une période de veille prend 30 à 60 secondes. C'est normal.

---

# Erreurs courantes et solutions

## ❌ Erreur 1 : `Exited with status 1 while building`

**Cause possible :** Le `package.json` exige une version de Node.js trop récente.
**Solution :** Changez `"node": ">=XX"` en `"node": ">=20.6.0"` dans `package.json`.

---

## ❌ Erreur 2 : `Cannot find package '@poppinss/ts-exec'`

**Cause :** NPM en mode production n'installe pas TypeScript ni les outils d'AdonisJS.
**Solution :** Utilisez `npm install --include=dev` dans le `buildCommand`.

---

## ❌ Erreur 3 : `EnvValidationException: Missing environment variable "XXX"`

**Cause :** Une variable d'environnement déclarée dans `start/env.ts` est absente sur Render.
**Solution :** 
- Soit rendre la variable `.optional()` dans `env.ts`
- Soit l'ajouter manuellement dans l'onglet "Environment" sur Render

---

## ❌ Erreur 4 : `TS2322: Type 'string | undefined' is not assignable to type 'string'`

**Cause :** Vous avez rendu une variable `.optional()` mais le fichier de config attend une `string` stricte.
**Solution :** Ajoutez `|| ''` (ou une valeur par défaut) dans le fichier de config correspondant.

---

## ❌ Erreur 5 : `column "xxx" already exists`

**Cause :** Une migration `alterTable` essaie de recréer une colonne qui existe déjà.
**Solution :** Ajoutez `await this.schema.hasColumn()` avant d'ajouter la colonne (voir étape 1.6).

---

## ❌ Erreur 6 : `Shell is not supported for free instance types`

**Cause :** Le plan gratuit de Render n'autorise pas l'accès au terminal.
**Solution :** Incluez `node ace migration:run --force` dans le `startCommand` du `render.yaml`.

---

## ❌ Erreur 7 : Page blanche ou contenu manquant en production

**Cause :** Le moteur Edge.js se comporte différemment en mode "production" (il est plus strict sur les templates).
**Solution :** Assurez-vous que vos vues utilisent explicitement `@slot('main')` au lieu de compter sur le contenu par défaut du layout.

---

# Checklist finale

Avant de déployer, vérifiez chaque point :

- [ ] `package.json` → `"node": ">=20.6.0"`
- [ ] `render.yaml` → créé à la racine du projet
- [ ] `render.yaml` → `buildCommand` finit par `cd build && npm ci --omit=dev`
- [ ] `render.yaml` → `startCommand` ne contient PAS `npm ci`
- [ ] `config/database.ts` → supporte `DATABASE_URL`
- [ ] `start/env.ts` → `DATABASE_URL` ajouté comme `.optional()`
- [ ] `start/env.ts` → variables non critiques rendues `.optional()`
- [ ] `config/mail.ts` → valeurs par défaut `|| ''` ajoutées
- [ ] `config/session.ts` → valeur par défaut `|| 'cookie'` ajoutée
- [ ] Migrations `alterTable` → vérification `hasColumn()` ajoutée
- [ ] Code poussé sur GitHub (`git push origin main`)
- [ ] Base de données PostgreSQL créée sur Render
- [ ] `DATABASE_URL` remplie dans l'onglet Environment de Render
- [ ] `APP_URL`, `SESSION_DRIVER` remplies dans Environment
- [ ] (Si e-mails) Variables `SMTP_*` remplies dans Environment
- [ ] Déploiement lancé avec "Clear build cache & deploy"
- [ ] Badge ✅ **Live** affiché sur Render

---

## Schéma d'architecture

```
┌──────────────────────────────────────────────────────────┐
│                        RENDER.COM                        │
│                                                          │
│  ┌─────────────────┐         ┌─────────────────────┐     │
│  │   Web Service   │ ──────► │  PostgreSQL (Free)   │     │
│  │  (AdonisJS 6)   │         │                     │     │
│  │                 │         │  DATABASE_URL        │     │
│  │ • Build (tsc)   │         └─────────────────────┘     │
│  │ • Migrations    │                                     │
│  │ • Server (JS)   │         ┌─────────────────────┐     │
│  │                 │ ──────► │  Gmail SMTP          │     │
│  └─────────────────┘         │  (envoi d'e-mails)   │     │
│          ▲                   └─────────────────────┘     │
└──────────│───────────────────────────────────────────────┘
           │
    ┌──────┴──────┐
    │  GitHub     │
    │  (main)     │    git push → auto-deploy
    └──────┬──────┘
           │
    ┌──────┴──────┐
    │  VS Code    │
    │  (local)    │
    └─────────────┘
```

---

*Guide rédigé pour AdonisJS 6 + Render.com — Version Mars 2026*
