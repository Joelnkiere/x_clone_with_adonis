import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import Tweet from '#models/tweet'
import Block from '#models/block'
import Follow from '#models/follow'
import { getTrendingHashtags } from '#helpers/trending_helpers'

export default class SearchController {
  async index({ request, view, auth }: HttpContext) {
    // 1. Récupérer ce que l'utilisateur a tapé dans la barre de recherche (le query "q")
    // S'il n'y a rien, on met une chaîne vide.
    const requeteRecherche = request.input('q', '').trim()

    // Listes pour stocker nos futurs résultats
    let listeUtilisateurs: User[] = []
    let listeTweets: Tweet[] = []

    // 2. Gérer la sécurité et la confidentialité : préparer les IDs qu'on peut/ne peut pas voir
    let idsAbonnements = Array<number>()
    let idsBloques = Array<number>()
    let idsBloqueurs = Array<number>()

    if (auth.user) {
      // Obtenir la liste des personnes que l'utilisateur connecté suit (utile pour voir leurs tweets s'ils sont privés)
      const abonnements = await Follow.query()
        .where('followerId', auth.user.id)
        .where('isAccepted', true)
        .select('following_id')
      idsAbonnements = abonnements.map((a: any) => a.followingId)

      // Obtenir les gens qu'on bloque et ceux qui nous bloquent (on ne doit rien voir d'eux)
      const bloquants = await Block.query().where('blockerId', auth.user.id).select('blocked_id')
      idsBloques = bloquants.map((b) => b.blockedId)

      const bloquesPar = await Block.query().where('blockedId', auth.user.id).select('blocker_id')
      idsBloqueurs = bloquesPar.map((b) => b.blockerId)
    }

    // Total de tous les comptes ignorés dans toute cette partie (les bloqués + les bloqueurs)
    const tousLesIdsIgnores = [...idsBloques, ...idsBloqueurs]

    // 3. Exécuter la vraie recherche uniquement s'il y a un mot demandé
    if (requeteRecherche) {
      // --- A. Recherche d'Utilisateurs (par pseudo ou par leur vrai nom) ---
      let constructionRequeteUtilisateurs = User.query()
        .where('isDeactivated', false)
        .where((builder) => {
          // 'ilike' veut dire "insensitive like" : ça cherche sans se soucier des majuscules/minuscules
          builder
            .where('username', 'ilike', `%${requeteRecherche}%`)
            .orWhere('fullName', 'ilike', `%${requeteRecherche}%`)
        })

      // On enlève des résultats les gens bloqués/bloquants pour ne pas tomber dessus par accident
      if (tousLesIdsIgnores.length > 0) {
        constructionRequeteUtilisateurs = constructionRequeteUtilisateurs.whereNotIn('id', tousLesIdsIgnores)
      }

      // Parfait, chargeons également le nombre de personnes qui s'abonnent à eux
      listeUtilisateurs = await constructionRequeteUtilisateurs
        .preload('followers', (query) => query.where('follower_id', auth.user?.id || 0))
        .limit(15)

      // --- B. Recherche de Tweets (dans le contenu exact) ---
      let requeteDeTweets = Tweet.query()
        .where('content', 'ilike', `%${requeteRecherche}%`)
        .preload('user')
        .preload('likes')
        .preload('retweets')
        .preload('comments', (cQuery) => cQuery.preload('user').orderBy('createdAt', 'asc'))

      // C'est magique : on dit à la BDD de ne charger que les tweets venant de comptes publics 
      // OU de comptes privés QUE L'ON SUIT ! On empêche aussi l'apparition de comptes désactivés.
      requeteDeTweets = requeteDeTweets.whereHas('user', (queryBuilder) => {
        queryBuilder.where('isDeactivated', false).where((orBuilder) => {
          orBuilder.where('isPrivate', false)
          
          if (idsAbonnements.length > 0) {
            orBuilder.orWhereIn('id', idsAbonnements)
          }

          // Leurs propres tweets privés peuvent apparaitre dans leur propre recherche !
          if (auth.user) {
            orBuilder.orWhere('id', auth.user.id)
          }
        })
      })

      // On enlève des résultats de recherche les tweets des gens avec qui on est en conflit
      if (tousLesIdsIgnores.length > 0) {
        requeteDeTweets = requeteDeTweets.whereNotIn('userId', tousLesIdsIgnores)
      }

      // On exécute la recherche Twitter
      listeTweets = await requeteDeTweets.orderBy('createdAt', 'desc').limit(30)
    }

    // 4. Barreau de droite (Suggestions d'amis / de comptes)
    let suggestions: User[] = []
    if (auth.user) {
      // On ignore toutes nos relations existantes (y compris nous-mêmes)
      const idsAAIgnorerPourSuggesions = [
        auth.user.id,
        ...idsAbonnements,
        ...tousLesIdsIgnores,
      ]
      suggestions = await User.query()
        .whereNotIn('id', idsAAIgnorerPourSuggesions)
        .limit(3)
        .orderByRaw('RANDOM()')
    }

    // 5. Afficher la page "search" de notre projet
    return view.render('pages/search', {
      q: requeteRecherche, // renvoyer le terme pour garder la barre de recherche remplie
      users: listeUtilisateurs,
      tweetsList: listeTweets.map((t) => ({ type: 'tweet', tweet: t, createdAt: t.createdAt })),
      suggestions,
      trendingHashtags: await getTrendingHashtags()
    })
  }
}
