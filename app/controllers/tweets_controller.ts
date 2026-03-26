import type { HttpContext } from '@adonisjs/core/http'
import Tweet from '#models/tweet'
import User from '#models/user'
import Hashtag from '#models/hashtag'
import { randomUUID } from 'node:crypto'
import app from '@adonisjs/core/services/app'
import Block from '#models/block'

import RetweetsController from '#controllers/retweets_controller'

export default class TweetsController {
  /**
   * Afficher la timeline (Tweets + Retweets)
   */
  async index({ view, auth }: HttpContext) {
    if (!auth.user) {
      // Préparer la liste des jours (1 à 31)
      const jours = []
      for (let i = 1; i <= 31; i++) {
        jours.push(i)
      }

      // Préparer la liste des années (100 dernières années)
      const annees = []
      const anneeActuelle = new Date().getFullYear()
      for (let a = anneeActuelle; a >= anneeActuelle - 99; a--) {
        annees.push(a)
      }

      return view.render('pages/auth/landing', { jours, annees })
    }

    // Récupérer les IDs à exclure (soi-même + personnes déjà suivies + personnes bloquées)
    const alreadyFollowingIds = await auth.user.related('following').query().select('following_id')
    const blockingIds = await auth.user.related('blocking').query().select('blocked_id')
    const blockedByIds = await Block.query().where('blockedId', auth.user.id).select('blocker_id')

    const excludeIdsForTimeline = [
      ...blockingIds.map((b) => b.blockedId),
      ...blockedByIds.map((b) => b.blockerId)
    ]

    const excludeIdsForSuggestions = [
      auth.user.id,
      ...alreadyFollowingIds.map((f) => f.followingId),
      ...excludeIdsForTimeline
    ]

    // Récupérer les 20 derniers tweets (en excluant les bloqués)
    const tweetsList = await Tweet.query()
      .whereNotIn('userId', excludeIdsForTimeline)
      .preload('user')
      .preload('likes')
      .preload('retweets')
      .orderBy('createdAt', 'desc')
      .limit(20)

    // Récupérer les 20 derniers retweets via le contrôleur
    const retweetsList = await RetweetsController.getLatest(20, excludeIdsForTimeline)

    // Fusionner et trier par date de création
    const timeline = [
      ...tweetsList.map((t) => ({ type: 'tweet', tweet: t, createdAt: t.createdAt })),
      ...retweetsList.map((r) => ({
        type: 'retweet',
        tweet: r.tweet,
        retweetedBy: r.user,
        createdAt: r.createdAt,
      })),
    ]
      .sort((a, b: any) => b.createdAt.toMillis() - a.createdAt.toMillis())
      .slice(0, 20)

    // Récupérer les suggestions (en excluant soi-même, les suivis et les bloqués)
    const suggestions = await User.query()
      .whereNotIn('id', excludeIdsForSuggestions)
      .limit(3)
      .orderByRaw('RANDOM()')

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

    const tweet = await Tweet.create({
      userId: auth.user!.id,
      content,
      mediaUrl,
    })

    // Extraire les hashtags du contenu
    const hashtagRegex = /#[\w\u00C0-\u017F]+/g
    const foundHashtags = (content?.match(hashtagRegex) || []) as string[]

    if (foundHashtags.length > 0) {
      // Supprimer le dédoublage et normaliser (minuscules)
      const uniqueHashtags = [...new Set(foundHashtags.map((tag: string) => tag.slice(1).toLowerCase()))]

      for (const cleanName of uniqueHashtags) {
        // Trouver ou créer le hashtag
        const hashtag = await Hashtag.firstOrCreate({ name: cleanName })
        
        // Attacher au tweet
        await tweet.related('hashtags').attach([hashtag.id])
        
        // Incrémenter le compteur
        hashtag.tweetCount = (hashtag.tweetCount || 0) + 1
        await hashtag.save()
      }
    }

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
      const blockingIds = await auth.user.related('blocking').query().select('blocked_id')
      const blockedByIds = await Block.query().where('blockedId', auth.user.id).select('blocker_id')

      const excludeIdsForSuggestions = [
        auth.user.id,
        ...alreadyFollowingIds.map((f) => f.followingId),
        ...blockingIds.map((b) => b.blockedId),
        ...blockedByIds.map((b) => b.blockerId)
      ]

      suggestions = await User.query()
        .whereNotIn('id', excludeIdsForSuggestions)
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
