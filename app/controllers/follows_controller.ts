import type { HttpContext } from '@adonisjs/core/http'
import Follow from '#models/follow'
import User from '#models/user'
import { getTrendingHashtags } from '#helpers/trending_helpers'

export default class FollowsController {
  /**
   * S'abonner à un utilisateur
   */
  async store({ params, response, auth }: HttpContext) {
    const cibleId = params.id
    const utilisateurACible = await User.findOrFail(cibleId) // Trouve l'utilisateur ou renvoie une 404

    // On s'assure qu'on ne peut pas s'abonner à soi-même
    if (auth.user!.id !== utilisateurACible.id) {
      // Si le compte est privé, la demande n'est pas acceptée immédiatement
      const estAccepte = !utilisateurACible.isPrivate

      // firstOrCreate évite de créer un doublon si l'abonnement existe déjà dans la base
      await Follow.firstOrCreate(
        { followerId: auth.user!.id, followingId: utilisateurACible.id },
        { isAccepted: estAccepte }
      )
    }

    // On retourne sur la page d'où l'on vient
    return response.redirect().back()
  }

  /**
   * Se désabonner d'un utilisateur
   */
  async destroy({ params, response, auth }: HttpContext) {
    const cibleId = params.id

    // Cherche la ligne d'abonnement correspondante
    const abonnement = await Follow.query()
      .where('followerId', auth.user!.id)
      .where('followingId', cibleId)
      .first()

    // Si on la trouve, on la supprime de la base de données
    if (abonnement) {
      await abonnement.delete()
    }

    return response.redirect().back()
  }

  /**
   * Afficher la liste des personnes qui suivent cet utilisateur (Les abonnés)
   */
  async followers({ params, view }: HttpContext) {
    // Étape 1: Trouver l'utilisateur et charger ('preload') tous ses abonnés confirmés
    const user = await User.query()
      .where('username', params.username)
      .preload('followers', (query) => {
         // Seules les demandes acceptées comptent comme des vrais abonnés
         query.where('is_accepted', true).preload('follower')
      })
      .firstOrFail()

    // Étape 2: Calculer la barre de droite
    const trendingHashtags = await getTrendingHashtags()

    // Étape 3: Rendre la vue en lui passant la liste "propre" d'utilisateurs
    return view.render('pages/follows/list', { 
      user, 
      users: user.followers.map(f => f.follower), // On extrait les vrais utilisateurs de la table Follow
      type: 'Abonnés',
      trendingHashtags
    })
  }

  /**
   * Afficher la liste des personnes que cet utilisateur suit (Les abonnements)
   */
  async following({ params, view }: HttpContext) {
    // Même concept, mais on charge les relations "following" (les gens qu'il suit)
    const user = await User.query()
      .where('username', params.username)
      .preload('following', (query) => {
         query.where('is_accepted', true).preload('following') // Charger le profil de la personne suivie
      })
      .firstOrFail()

    const trendingHashtags = await getTrendingHashtags()

    return view.render('pages/follows/list', { 
      user, 
      users: user.following.map(f => f.following),
      type: 'Abonnements',
      trendingHashtags
    })
  }

  /**
   * Afficher les demandes d'abonnement en attente pour les comptes privés
   */
  async requests({ view, auth }: HttpContext) {
    // 1. Récupérer les personnes qui veulent nous suivre ('isAccepted: false')
    const demandes = await Follow.query()
      .where('followingId', auth.user!.id)
      .where('isAccepted', false)
      .preload('follower') // Charger l'utilisateur demandeur pour afficher sa photo/nom
      .orderBy('createdAt', 'desc')

    // 2. Suggestions de comptes (la barre de droite a besoin de contenu)
    const relationsAbonnements = await auth.user!.related('following').query().select('following_id')
    const idsPersonnesSuivies = relationsAbonnements.map((f) => f.followingId)
    
    // On met notre propre ID + ceux de nos amis dans un seul tableau
    const idsAIgnorer = [auth.user!.id, ...idsPersonnesSuivies]

    const suggestions = await User.query()
      .whereNotIn('id', idsAIgnorer) // on n'affiche pas les personnes de ce tableau
      .limit(3)
      .orderByRaw('RANDOM()')

    const trendingHashtags = await getTrendingHashtags()

    // 3. Afficher la page dediee avec la barre de droite
    return view.render('pages/follows/requests', {
      followRequests: demandes, // on l'envoie à la vue sous le nom 'followRequests'
      suggestions,
      trendingHashtags
    })
  }

  /**
   * Accepter une demande d'abonnement
   */
  async accept({ params, response, auth }: HttpContext) {
    // On cherche d'abord la relation precise (le bouton "Accepter" envoie l'ID dans params)
    const relationAbonnement = await Follow.query()
      .where('id', params.id)
      .where('followingId', auth.user!.id) // on verifie que c'est bien NOTRE profil
      .first()

    if (relationAbonnement) {
      // On valide la demande : l'abonné voit maintenant nos tweets
      relationAbonnement.isAccepted = true
      await relationAbonnement.save()
    }
    
    return response.redirect().back()
  }

  /**
   * Refuser une demande d'abonnement
   */
  async reject({ params, response, auth }: HttpContext) {
    const relationAbonnement = await Follow.query()
      .where('id', params.id)
      .where('followingId', auth.user!.id)
      .first()

    if (relationAbonnement) {
      // Pour refuser, on efface simplement la ligne dans la base de données
      await relationAbonnement.delete()
    }
    
    return response.redirect().back()
  }
}
