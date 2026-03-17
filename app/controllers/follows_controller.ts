import type { HttpContext } from '@adonisjs/core/http'
import Follow from '#models/follow'
import User from '#models/user'

export default class FollowsController {
  /**
   * Follow a user
   */
  async store({ params, response, auth }: HttpContext) {
    const followingId = params.id
    const userToFollow = await User.findOrFail(followingId)

    // Prevent self follow
    if (auth.user!.id !== userToFollow.id) {
      await Follow.firstOrCreate({
        followerId: auth.user!.id,
        followingId: userToFollow.id,
      })
    }

    return response.redirect().back()
  }

  /**
   * Unfollow a user
   */
  async destroy({ params, response, auth }: HttpContext) {
    const followingId = params.id

    const follow = await Follow.query()
      .where('followerId', auth.user!.id)
      .where('followingId', followingId)
      .first()

    if (follow) {
      await follow.delete()
    }

    return response.redirect().back()
  }

  /**
   * List users following a specific user
   */
  async followers({ params, view }: HttpContext) {
    const user = await User.query()
      .where('username', params.username)
      .preload('followers', (query) => query.preload('follower'))
      .firstOrFail()

    return view.render('pages/follows/list', { 
      user, 
      users: user.followers.map(f => f.follower),
      type: 'Abonnés' 
    })
  }

  /**
   * List users a specific user is following
   */
  async following({ params, view }: HttpContext) {
    const user = await User.query()
      .where('username', params.username)
      .preload('following', (query) => query.preload('following'))
      .firstOrFail()

    return view.render('pages/follows/list', { 
      user, 
      users: user.following.map(f => f.following),
      type: 'Abonnements' 
    })
  }
}
