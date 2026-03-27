import type { HttpContext } from '@adonisjs/core/http'
import GrokService from '#services/grok_service'
import User from '#models/user'
import Tweet from '#models/tweet'
import { getTrendingHashtags } from '#helpers/trending_helpers'

export default class GrokController {

  async generate({ request, response }: HttpContext) {
    const prompt = request.input('prompt', '')
    if (!prompt) {
      return response.badRequest({ error: 'Prompt is required' })
    }

    const tweet = await GrokService.generateTweet(prompt)
    return response.json({ content: tweet })
  }

  async index({ view, auth }: HttpContext) {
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

    return view.render('pages/grok', { suggestions, trendingHashtags })
  }

  async analyze({ auth, response }: HttpContext) {
    const tweets = await Tweet.query()
      .where('userId', auth.user!.id)
      .orderBy('createdAt', 'desc')
      .limit(10)

    const tweetContents = tweets.map((t) => t.content).filter((c) => c !== null) as string[]

    if (tweetContents.length === 0) {
      return response.json({
        analysis:
          "Je n'ai pas trouvé assez de tweets pour faire une analyse précise. Postez un peu plus et je reviendrai vers vous !",
      })
    }

    const analysis = await GrokService.analyzeTweets(tweetContents)
    return response.json({ analysis })
  }


  async hashtags({ request, response }: HttpContext) {
    const content = request.input('content', '')
    if (!content) {
      return response.badRequest({ error: 'Content is required' })
    }

    const hashtags = await GrokService.suggestHashtags(content)
    return response.json({ hashtags })
  }
}
