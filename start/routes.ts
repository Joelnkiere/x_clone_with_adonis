/*
|--------------------------------------------------------------------------
| Fichier des routes
|--------------------------------------------------------------------------
|
| Ce fichier définit toutes les routes HTTP de l'application X Clone.
| Les routes sont regroupées par domaine fonctionnel.
|
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'

const TweetsController = () => import('#controllers/tweets_controller')
const CommentsController = () => import('#controllers/comments_controller')
const RetweetsController = () => import('#controllers/retweets_controller')
const ProfileController = () => import('#controllers/profile_controller')
const SessionController = () => import('#controllers/session_controller')
const NewAccountController = () => import('#controllers/new_account_controller')
const LikesController = () => import('#controllers/likes_controller')
const FollowsController = () => import('#controllers/follows_controller')
const GrokController = () => import('#controllers/grok_controller')
const BlocksController = () => import('#controllers/blocks_controller')
const HashtagsController = () => import('#controllers/hashtags_controller')
const SearchController = () => import('#controllers/search_controller')

const ForgotPasswordController = () => import('#controllers/forgot_password_controller')
const VerifyEmailController = () => import('#controllers/verify_email_controller')
const TwoFactorController = () => import('#controllers/two_factor_controller')

/*
|--------------------------------------------------------------------------
| Routes publiques — Authentification
|--------------------------------------------------------------------------
| Accessibles uniquement aux visiteurs non connectés (middleware guest)
*/
router
  .group(() => {
    // Page d'inscription
    router.get('/signup', [NewAccountController, 'create']).as('signup')
    router.post('/signup', [NewAccountController, 'store']).as('signup.store')

    // Page de connexion
    router.get('/login', [SessionController, 'create']).as('login')
    router.post('/login', [SessionController, 'store']).as('login.store')

    // Mot de passe oublié
    router.get('/forgot-password', [ForgotPasswordController, 'create']).as('forgot_password.create')
    router.post('/forgot-password', [ForgotPasswordController, 'store']).as('forgot_password.store')
    router.get('/reset-password/:token', [ForgotPasswordController, 'showReset']).as('forgot_password.show')
    router.post('/reset-password', [ForgotPasswordController, 'reset']).as('forgot_password.reset')

    // Vérification d'email
    router.get('/verify-email', [VerifyEmailController, 'verify']).as('verify_email')

    // Double facteur (2FA)
    router.get('/two-factor', [TwoFactorController, 'index']).as('two_factor.index')
    router.post('/two-factor', [TwoFactorController, 'verify']).as('two_factor.verify')

    // Page d'information "Vérifiez vos e-mails"
    router.get('/verify-info', ({ view }) => view.render('pages/auth/verify_info')).as('verify_info')
  })
  .use(middleware.guest())

// -----------------------------------------------
// Page d'accueil (Timeline si connecté, Landing si visiteur)
// -----------------------------------------------
router.get('/', [TweetsController, 'index']).as('home')

/*
|--------------------------------------------------------------------------
| Routes protégées — Utilisateurs authentifiés
|--------------------------------------------------------------------------
| Toutes ces routes nécessitent d'être connecté (middleware auth)
*/
router
  .group(() => {

    // -----------------------------------------------
    // Explore — stub, redirects to home for now
    // -----------------------------------------------
    router.get('/explore', ({ response }) => response.redirect().toRoute('home')).as('explore')

    // -----------------------------------------------
    // Déconnexion
    // -----------------------------------------------
    router.post('/logout', [SessionController, 'destroy']).as('logout')

    // -----------------------------------------------
    // Tweets — Création, suppression, réponse
    // -----------------------------------------------
    router.get('/tweets', [TweetsController, 'index'])
    router.get('/:username/status/:id', [TweetsController, 'show']).as('tweets.show')
    router.post('/tweets', [TweetsController, 'store']).as('tweets.store')
    router.put('/tweets/:id', [TweetsController, 'update']).as('tweets.update')
    router.delete('/tweets/:id', [TweetsController, 'destroy']).as('tweets.destroy')

    // Commentaires
    router.post('/comments', [CommentsController, 'store']).as('comments.store')
    router.delete('/comments/:id', [CommentsController, 'destroy']).as('comments.destroy')

    // Retweets
    router.post('/tweets/:id/retweet', [RetweetsController, 'store']).as('tweets.retweet')
    router.delete('/tweets/:id/retweet', [RetweetsController, 'destroy']).as('tweets.unretweet')
    router
      .get('/compose/tweet', ({ response }) => response.redirect().toRoute('home'))
      .as('compose.tweet')

    // -----------------------------------------------
    // Likes — Liker / Déliker un tweet
    // -----------------------------------------------
    router.post('/tweets/:id/like', [LikesController, 'store']).as('likes.store')
    router.delete('/tweets/:id/like', [LikesController, 'destroy']).as('likes.destroy')

    // -----------------------------------------------
    // Follows — Suivre / Ne plus suivre / Listes / Demandes
    // -----------------------------------------------
    router.get('/notifications/requests', [FollowsController, 'requests']).as('follows.requests')
    router.post('/follows/:id/accept', [FollowsController, 'accept']).as('follows.accept')
    router.post('/follows/:id/reject', [FollowsController, 'reject']).as('follows.reject')
    router.get('/:username/followers', [FollowsController, 'followers']).as('follows.followers')
    router.get('/:username/following', [FollowsController, 'following']).as('follows.following')
    router.post('/users/:id/follow', [FollowsController, 'store']).as('follows.store')
    router.delete('/users/:id/follow', [FollowsController, 'destroy']).as('follows.destroy')

    // -----------------------------------------------
    // Blocks — Bloquer / Débloquer un utilisateur
    // -----------------------------------------------
    router.post('/users/:id/block', [BlocksController, 'store']).as('blocks.store')
    router.delete('/users/:id/block', [BlocksController, 'destroy']).as('blocks.destroy')

    // -----------------------------------------------
    // Profile & Settings
    // -----------------------------------------------
    router.post('/settings/profile', [ProfileController, 'update']).as('profile.update')
    router.get('/settings', [ProfileController, 'settings']).as('profile.settings')
    router.post('/settings/password', [ProfileController, 'updatePassword']).as('profile.updatePassword')
    router.post('/settings/privacy', [ProfileController, 'updatePrivacy']).as('profile.updatePrivacy')

    // -----------------------------------------------
    // Grok IA — Génération de tweets, hashtags, analyse
    // -----------------------------------------------
    router.get('/grok', [GrokController, 'index']).as('grok.page')
    router.get('/grok/analyze', [GrokController, 'analyze']).as('grok.analyze')
    router.post('/grok/generate', [GrokController, 'generate']).as('grok.generate')
    router.post('/grok/hashtags', [GrokController, 'hashtags']).as('grok.hashtags')
    
    // Consultation par hashtag
    router.get('/hashtags/:name', [HashtagsController, 'show']).as('hashtags.show')

    // Recherche Globale
    router.get('/search', [SearchController, 'index']).as('search.index')
  })
  .use(middleware.auth())

/*
|--------------------------------------------------------------------------
| Routes publiques — Profils utilisateurs
|--------------------------------------------------------------------------
| Accessible aux visiteurs et aux utilisateurs authentifiés
| ATTENTION : cette route doit être définie en dernière position
|             car elle capture tout paramètre /:username
*/
router.get('/:username', [ProfileController, 'show']).as('profile.show')
