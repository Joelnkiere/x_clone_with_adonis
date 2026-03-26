import type { HttpContext } from '@adonisjs/core/http'
import Tweet from '#models/tweet'
import Retweet from '#models/retweet'

export default class RetweetsController {
  /**
   * Partager (Retweeter) un tweet
   */
  async store({ params, response, auth }: HttpContext) {
    const tweetId = params.id
    
    // Vérifier si déjà retweeté
    const existing = await Retweet.query()
      .where('userId', auth.user!.id)
      .where('tweetId', tweetId)
      .first()

    if (existing) {
      return response.redirect().back()
    }

    await Retweet.create({
      userId: auth.user!.id,
      tweetId: tweetId,
    })

    const tweet = await Tweet.find(tweetId)
    if (tweet) {
      tweet.retweetCount++
      await tweet.save()
    }

    return response.redirect().back()
  }

  /**
   * Annuler un retweet
   */
  async destroy({ params, response, auth }: HttpContext) {
    const retweet = await Retweet.query()
      .where('userId', auth.user!.id)
      .where('tweetId', params.id)
      .first()

    if (retweet) {
      const tweet = await Tweet.find(params.id)
      if (tweet) {
        tweet.retweetCount--
        await tweet.save()
      }
      await retweet.delete()
    }

    return response.redirect().back()
  }

  /**
   * Récupère les 20 derniers retweets (pour fusion dans TweetsController)
   */
  public static async getLatest(limit: number = 20, excludeIds: number[] = []) {
    return await Retweet.query()
      .whereNotIn('userId', excludeIds)
      .whereHas('tweet', (query) => {
        query.whereNotIn('userId', excludeIds)
      })
      .preload('user')
      .preload('tweet', (query) => {
        query.preload('user').preload('likes').preload('retweets')
      })
      .orderBy('createdAt', 'desc')
      .limit(limit)
  }
}
