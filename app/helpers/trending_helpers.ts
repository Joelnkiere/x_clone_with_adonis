import Hashtag from '#models/hashtag'

export async function getTrendingHashtags(limit: number = 5) {
  return await Hashtag.query()
    .orderBy('tweetCount', 'desc')
    .limit(limit)
}
