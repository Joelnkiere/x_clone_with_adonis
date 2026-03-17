import type { HttpContext } from '@adonisjs/core/http'
import Tweet from '#models/tweet'
import Retweet from '#models/retweet'
import User from '#models/user'
import { randomUUID } from 'node:crypto'
import app from '@adonisjs/core/services/app'

export default class TweetsController {
  /**
   * Afficher la timeline (Tweets + Retweets)
   */
  async index({ view, auth }: HttpContext) {
    // Récupérer les 20 derniers tweets
    const tweetsList = await Tweet.query()
      .preload('user')
      .preload('likes')
      .preload('retweets')
      .orderBy('createdAt', 'desc')
      .limit(20)

    // Récupérer les 20 derniers retweets
    const retweetsList = await Retweet.query()
      .preload('user')
      .preload('tweet', (query) => {
        query.preload('user').preload('likes').preload('retweets')
      })
      .orderBy('createdAt', 'desc')
      .limit(20)

    // Fusionner et trier par date de création (du plus récent au plus ancien)
    const timeline = [
      ...tweetsList.map((t) => ({ type: 'tweet', tweet: t, createdAt: t.createdAt })),
      ...retweetsList.map((r) => ({
        type: 'retweet',
        tweet: r.tweet,
        retweetedBy: r.user,
        createdAt: r.createdAt,
      })),
    ]
      .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
      .slice(0, 20)

    // Récupérer les suggestions
    let suggestions: User[] = []
    if (auth.user) {
      const alreadyFollowingIds = await auth.user.related('following').query().select('following_id')
      const excludeIds = [auth.user.id, ...alreadyFollowingIds.map((f) => f.followingId)]
      suggestions = await User.query()
        .whereNotIn('id', excludeIds)
        .limit(3)
        .orderByRaw('RANDOM()')
    }

    return view.render('pages/home', { timeline, suggestions })
  }

  /**
   * Créer un tweet
   */
  async store({ request, response, auth }: HttpContext) {
    const content = request.input('content')
    const media = request.file('media', {
      size: '10mb',
      extnames: ['jpg', 'png', 'jpeg', 'gif', 'mp4', 'mov'],
    })

    let mediaUrl: string | null = null

    if (media) {
      const fileName = `${randomUUID()}.${media.extname}`
      await media.move(app.publicPath('uploads'), {
        name: fileName,
      })
      mediaUrl = `/uploads/${fileName}`
    }

    await Tweet.create({
      userId: auth.user!.id,
      content,
      mediaUrl,
    })

    return response.redirect().back()
  }

  /**
   * Détails du tweet et ses commentaires
   */
  async show({ params, view, auth }: HttpContext) {
    const tweet = await Tweet.query()
      .where('id', params.id)
      .preload('user')
      .preload('likes')
      .preload('comments', (query) => {
        query.preload('user').orderBy('createdAt', 'asc')
      })
      .firstOrFail()

    let suggestions: User[] = []
    if (auth.user) {
      const alreadyFollowingIds = await auth.user.related('following').query().select('following_id')
      const excludeIds = [auth.user.id, ...alreadyFollowingIds.map((f) => f.followingId)]
      suggestions = await User.query()
        .whereNotIn('id', excludeIds)
        .limit(3)
        .orderByRaw('RANDOM()')
    }

    return view.render('pages/tweets/show', { tweet, suggestions })
  }

  /**
   * Mettre à jour un tweet
   */
  async update({ params, request, response, auth }: HttpContext) {
    const tweet = await Tweet.findOrFail(params.id)
    if (tweet.userId !== auth.user!.id) {
      return response.unauthorized()
    }

    tweet.content = request.input('content')
    await tweet.save()

    return response.redirect().back()
  }

  /**
   * Supprimer un tweet
   */
  async destroy({ params, response, auth }: HttpContext) {
    const tweet = await Tweet.findOrFail(params.id)
    if (tweet.userId !== auth.user!.id) {
      return response.unauthorized()
    }

    await tweet.delete()
    return response.redirect().toRoute('home')
  }
}
