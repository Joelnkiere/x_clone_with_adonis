import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import Block from '#models/block'
import vine from '@vinejs/vine'
import hash from '@adonisjs/core/services/hash'

export default class ProfileController {
  /**
   * Show a user's profile
   */
  async show({ params, view, auth, response }: HttpContext) {
    const username = params.username

    const user = await User.query()
      .where('username', username)
      .preload('tweets', (query) => {
        query.preload('user').orderBy('createdAt', 'desc')
      })
      .preload('followers')
      .preload('following')
      .first()

    // No user found — render 404
    if (!user) {
      return response.notFound({ error: `@${username} does not exist` })
    }

    // Vérifier si un blocage existe (dans les deux sens)
    let isBlocked = false
    let hasBlocked = false

    if (auth.user) {
      // Est-ce que JE l'ai bloqué ?
      const blockByMe = await Block.query()
        .where('blockerId', auth.user.id)
        .where('blockedId', user.id)
        .first()
      
      // Est-ce qu'IL m'a bloqué ?
      const blockedByHim = await Block.query()
        .where('blockerId', user.id)
        .where('blockedId', auth.user.id)
        .first()

      isBlocked = !!blockedByHim
      hasBlocked = !!blockByMe
    }

    if (isBlocked || hasBlocked) {
      // On peut soit rediriger, soit afficher une vue spécifique "Bloqué"
      // Pour faire simple, on va passer un flag à la vue
    }

    // Determine if the current authenticated user follows this profile
    let isFollowing = false
    if (auth.user) {
      const follow = await auth.user
        .related('following')
        .query()
        .where('followingId', user.id)
        .first()
      isFollowing = !!follow
    }

    // Fetch follow suggestions
    let suggestions: User[] = []
    if (auth.user) {
      const alreadyFollowingIds = await auth.user.related('following').query().select('following_id')
      const blockingIds = await auth.user.related('blocking').query().select('blocked_id')
      const blockedByIds = await Block.query().where('blockedId', auth.user.id).select('blocker_id')

      const excludeIds = [
        auth.user.id, 
        ...alreadyFollowingIds.map((f) => f.followingId),
        ...blockingIds.map((b) => b.blockedId),
        ...blockedByIds.map((b) => b.blockerId)
      ]

      suggestions = await User.query()
        .whereNotIn('id', excludeIds)
        .limit(3)
        .orderByRaw('RANDOM()')
    }

    return view.render('pages/profile', { 
      profileUser: user, 
      isFollowing,
      suggestions,
      isBlocked,
      hasBlocked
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
    return view.render('pages/settings', { suggestions })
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
