import type { HttpContext } from '@adonisjs/core/http'
import Tweet from '#models/tweet'
import Comment from '#models/comment'
import { randomUUID } from 'node:crypto'
import app from '@adonisjs/core/services/app'

export default class CommentsController {
  /**
   * Enregistrer un nouveau commentaire
   */
  async store({ request, response, auth }: HttpContext) {
    const tweetId = request.input('tweetId')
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

    await Comment.create({
      userId: auth.user!.id,
      tweetId,
      content,
      mediaUrl,
    })

    // Incrémenter le compteur de réponses sur le tweet
    const tweet = await Tweet.find(tweetId)
    if (tweet) {
      tweet.replyCount++
      await tweet.save()
    }

    return response.redirect().back()
  }

  /**
   * Supprimer un commentaire
   */
  async destroy({ params, response, auth }: HttpContext) {
    const comment = await Comment.findOrFail(params.id)

    if (comment.userId !== auth.user!.id) {
      return response.unauthorized('Vous ne pouvez pas supprimer ce commentaire')
    }

    const tweet = await Tweet.find(comment.tweetId)
    if (tweet) {
      tweet.replyCount--
      await tweet.save()
    }

    await comment.delete()
    return response.redirect().back()
  }
}
