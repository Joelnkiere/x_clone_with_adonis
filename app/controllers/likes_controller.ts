import type { HttpContext } from '@adonisjs/core/http'
import Like from '#models/like'
import Tweet from '#models/tweet'

export default class LikesController {
  // like un tweet
  async store({ params, response, auth }: HttpContext) {
    const tweet = await Tweet.findOrFail(params.id)

    const like = await Like.firstOrCreate({
      userId: auth.user!.id,
      tweetId: tweet.id,
    })

    // si on simule les comptes directement (pourrait utiliser des hooks ou des déclencheurs de base de données à la place)
    if (like.$isLocal === false) {
      // cela signifie que nous l'avons réellement créé
      tweet.likeCount += 1
      await tweet.save()
    }

    return response.redirect().back()
  }

  // unlike un tweet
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
