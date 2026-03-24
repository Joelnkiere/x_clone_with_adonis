import env from '#start/env'

interface GrokResponse {
  choices?: Array<{
    message?: {
      content?: string
    }
  }>
}

export default class GrokService {
  private static apiKey = env.get('GROK_API_KEY') || 'dummy_key'
  private static apiUrl = 'https://api.x.ai/v1/chat/completions'

  /**
   * Generates a tweet based on a prompt
   */
  public static async generateTweet(prompt: string): Promise<string> {
    if (this.apiKey === 'dummy_key') {
      return `[Grok Simulation] Here is an AI generated tweet about: ${prompt}`
    }

    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are Grok, an AI assistant on X. Write a short, engaging tweet (max 280 characters) about the user prompt. Do not use quotes around the tweet.',
            },
            { role: 'user', content: prompt },
          ],
          model: 'grok-4-1-fast',
          stream: false,
          temperature: 0.7,
        }),
      })

      const data = (await response.json()) as GrokResponse
      return data.choices?.[0]?.message?.content || 'Failed to generate tweet'
    } catch (error) {
      console.error('Grok Error:', error)
      return 'Error connecting to Grok'
    }
  }


  /**
   * Analyzes tweets for recommendations or statistics
   */
  public static async analyzeTweets(tweets: string[]): Promise<string> {
    if (this.apiKey === 'dummy_key') {
      return 'Your tweets show a positive engagement trend focusing on technology and development.'
    }

    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are Grok. Analyze the following recent tweets of the user and provide a short 2-sentence feedback or statistical recommendation on how they can improve their engagement.',
            },
            { role: 'user', content: tweets.join('\n') },
          ],
          model: 'grok-beta',
          stream: false,
          temperature: 0.5,
        }),
      })

      const data = (await response.json()) as GrokResponse
      return data.choices?.[0]?.message?.content || 'Analysis failed'
    } catch (error) {
      console.error('Grok Error:', error)
      return 'Error analyzing tweets'
    }
  }

  /**
   * Suggests relevant hashtags for a tweet
   */
  public static async suggestHashtags(content: string): Promise<string[]> {
    if (this.apiKey === 'dummy_key') {
      return ['#Simulation', '#AI', '#AdonisJS']
    }

    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are Grok. Suggest 3-5 relevant and trending hashtags for the following tweet content. Return ONLY the hashtags, separated by spaces. Do not provide any other text.',
            },
            { role: 'user', content },
          ],
          model: 'grok-4-1-fast',
          stream: false,
          temperature: 0.5,
        }),
      })

      const data = (await response.json()) as GrokResponse
      const result = data.choices?.[0]?.message?.content || ''
      return result.split(' ').filter((tag) => tag.startsWith('#'))
    } catch (error) {
      console.error('Grok Error:', error)
      return []
    }
  }
}
