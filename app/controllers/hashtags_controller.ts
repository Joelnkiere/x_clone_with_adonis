import type { HttpContext } from '@adonisjs/core/http'
import Hashtag from '#models/hashtag'
import User from '#models/user'
import { getTrendingHashtags } from '#helpers/trending_helpers'

export default class HashtagsController {
  // Afficher les tweets pour un hashtag spécifique

  async show({ params, view, auth }: HttpContext) {
    // On utilise first() au lieu de firstOrFail() pour éviter la page 404
    const hashtag = await Hashtag.query()
      .where('name', params.name.toLowerCase())
      .preload('tweets', (query) => {
        query.preload('user').preload('likes').preload('retweets').orderBy('createdAt', 'desc')
      })
      .first()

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

    return view.render('pages/hashtags/show', {
      hashtag: hashtag || { name: params.name }, // On passe un objet factice avec le nom si non trouvé
      timeline: hashtag ? hashtag.tweets.map(t => ({ type: 'tweet', tweet: t, createdAt: t.createdAt })) : [],
      suggestions,
      trendingHashtags
    })
  }
}
