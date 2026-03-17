import type { HttpContext } from '@adonisjs/core/http'
import Like from '#models/like'
import Tweet from '#models/tweet'

export default class LikesController {
  /**
   * Like a tweet
   */
  async store({ params, response, auth }: HttpContext) {
    const tweet = await Tweet.findOrFail(params.id)

    const like = await Like.firstOrCreate({
      userId: auth.user!.id,
      tweetId: tweet.id,
    })

    // If simulating counts directly (could use hooks or DB triggers instead)
    if (like.$isLocal === false) {
      // It means we actually created it
      tweet.likeCount += 1
      await tweet.save()
    }

    return response.redirect().back()
  }

  /**
   * Unlike a tweet
   */
  async destroy({ params, response, auth }: HttpContext) {
    const tweet = await Tweet.findOrFail(params.id)

    const like = await Like.query()
      .where('userId', auth.user!.id)
      .where('tweetId', tweet.id)
      .first()

    if (like) {
      await like.delete()
      tweet.likeCount -= 1
      await tweet.save()
    }

    return response.redirect().back()
  }
}
