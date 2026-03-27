import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import Block from '#models/block'
import Follow from '#models/follow'
import vine from '@vinejs/vine'
import hash from '@adonisjs/core/services/hash'
import { getTrendingHashtags } from '#helpers/trending_helpers'

export default class ProfileController {
  /**
   * Afficher le profil d'un utilisateur et ses tweets
   */
  async show({ params, view, auth, response }: HttpContext) {
    const username = params.username

    const user = await User.query()
      .where('username', username)
      .withCount('followers', (query) => query.where('is_accepted', true))
      .withCount('following', (query) => query.where('is_accepted', true))
      .first()

    // S'il n'existe pas, on redirige ou erreur 404
    if (!user) {
      return response.notFound({ error: `@${username} n'existe pas.` })
    }

    let isFollowing = false
    let isRequested = false
    let isBlocked = false
    let hasBlocked = false

    // Vérifier les relations (abonnements, blocages)
    if (auth.user && auth.user.id !== user.id) {
      const follow = await Follow.query()
        .where('followerId', auth.user.id)
        .where('followingId', user.id)
        .first()

      if (follow) {
        if (follow.isAccepted) {
          isFollowing = true
        } else {
          isRequested = true
        }
      }

      const blocked = await Block.query()
        .where('blockerId', auth.user.id)
        .where('blockedId', user.id)
        .first()
        
      if (blocked) {
        isBlocked = true
      } else {
        isBlocked = false
      }

      const blocking = await Block.query()
        .where('blockerId', user.id)
        .where('blockedId', auth.user.id)
        .first()

      if (blocking) {
        hasBlocked = true
      } else {
        hasBlocked = false
      }
    }

    // 3. Charger les tweets de cet utilisateur (seulement lui)
    await user.load('tweets', (query) => {
      query.preload('user')
           .preload('likes')
           .preload('retweets') // on charge les likes et retweets pour afficher les compteurs
           .preload('comments', (cQuery) => cQuery.preload('user').orderBy('createdAt', 'asc'))
           .orderBy('createdAt', 'desc') // du plus recent au plus ancien
    })

    // Déterminer la visibilité
    const canViewContent = (!user.isPrivate || isFollowing || (auth.user && auth.user.id === user.id)) && !isBlocked && !hasBlocked

    // Suggestions pour le panneau de droite
    let suggestions: User[] = []
    if (auth.user) {
      const relationsAbonnements = await auth.user.related('following').query().select('following_id')
      const idsSuivies = relationsAbonnements.map((f) => f.followingId)
      
      const idsAIgnorer = [auth.user.id, ...idsSuivies]

      suggestions = await User.query()
        .whereNotIn('id', idsAIgnorer)
        .limit(3)
        .orderByRaw('RANDOM()')
    }

    const trendingHashtags = await getTrendingHashtags()

    return view.render('pages/profile', { 
      profileUser: user, 
      isFollowing,
      isRequested,
      suggestions,
      isBlocked,
      hasBlocked,
      canViewContent,
      trendingHashtags
    })
  }

  /**
   * Update user profile
   */
  async update({ request, response, auth, session }: HttpContext) {
    const user = auth.user!

    const schema = vine.object({
      fullName: vine.string().trim().maxLength(50).optional(),
      bio: vine.string().trim().maxLength(160).optional(),
      avatarUrl: vine.string().trim().optional(),
      coverUrl: vine.string().trim().optional(),
    })

    try {
      const payload = await vine.validate({ schema, data: request.all() })

      if (payload.fullName) user.fullName = payload.fullName
      if (payload.bio !== undefined) user.bio = payload.bio
      if (payload.avatarUrl) user.avatarUrl = payload.avatarUrl
      if (payload.coverUrl) user.coverUrl = payload.coverUrl

      await user.save()

      session.flash('success', 'Profil mis à jour avec succès.')
      return response.redirect().back()
    } catch (error) {
      session.flash('errors', error.messages)
      return response.redirect().back()
    }
  }

  /**
   * Show settings page
   */
  async settings({ view, auth }: HttpContext) {
    let suggestions: User[] = []
    if (auth.user) {
      const alreadyFollowingIds = await auth.user.related('following').query().select('following_id')
      const excludeIds = [auth.user.id, ...alreadyFollowingIds.map((f) => f.followingId)]
      suggestions = await User.query()
        .whereNotIn('id', excludeIds)
        .limit(3)
        .orderByRaw('RANDOM()')
    }

    const trendingHashtags = await getTrendingHashtags()

    return view.render('pages/settings', { suggestions, trendingHashtags })
  }

  /**
   * Update user privacy and deactivation settings
   */
  async updatePrivacy({ request, response, auth, session }: HttpContext) {
    const user = auth.user!
    
    // Transforme la case à cocher en vrai booléen
    if (request.input('isPrivate')) {
      user.isPrivate = true
    } else {
      user.isPrivate = false
    }

    if (request.input('isDeactivated')) {
      user.isDeactivated = true
    } else {
      user.isDeactivated = false
    }

    await user.save()

    session.flash('success', 'Paramètres de confidentialité mis à jour.')
    return response.redirect().back()
  }

  /**
   * Update user password
   */
  async updatePassword({ request, response, auth, session }: HttpContext) {
    const user = auth.user!

    const schema = vine.object({
      currentPassword: vine.string(),
      password: vine.string().minLength(8).confirmed(),
    })

    try {
      const payload = await vine.validate({ schema, data: request.all() })

      // Verify current password
      const isSame = await hash.verify(user.password, payload.currentPassword)
      if (!isSame) {
        session.flash('errors.currentPassword', 'Le mot de passe actuel est incorrect.')
        return response.redirect().back()
      }

      // Update password
      user.password = payload.password
      await user.save()

      session.flash('success', 'Mot de passe mis à jour avec succès.')
      return response.redirect().back()
    } catch (error) {
      session.flash('errors', error.messages)
      return response.redirect().back()
    }
  }
}
