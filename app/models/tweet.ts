import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany, manyToMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany, ManyToMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Comment from '#models/comment'
import Retweet from '#models/retweet'
import Hashtag from '#models/hashtag'
import Like from '#models/like'

export default class Tweet extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare content: string | null

  @column()
  declare mediaUrl: string | null

  @column()
  declare replyCount: number

  @column()
  declare retweetCount: number

  @column()
  declare likeCount: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @hasMany(() => Comment)
  declare comments: HasMany<typeof Comment>

  @hasMany(() => Retweet)
  declare retweets: HasMany<typeof Retweet>

  @hasMany(() => Like)
  declare likes: HasMany<typeof Like>

  @manyToMany(() => Hashtag, {
    pivotTable: 'hashtag_tweet',
  })
  declare hashtags: ManyToMany<typeof Hashtag>
}
