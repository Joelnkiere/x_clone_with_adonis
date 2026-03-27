import { DateTime } from 'luxon'
import { UserSchema } from '#database/schema'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Tweet from '#models/tweet'
import Follow from '#models/follow'
import Like from '#models/like'
import Block from '#models/block'

export default class User extends compose(
  UserSchema,
  withAuthFinder(() => hash.use('scrypt'), { uids: ['email', 'username'] })
) {
  @hasMany(() => Tweet)
  declare tweets: HasMany<typeof Tweet>

  @hasMany(() => Follow, { foreignKey: 'followerId' })
  declare following: HasMany<typeof Follow>

  @hasMany(() => Follow, { foreignKey: 'followingId' })
  declare followers: HasMany<typeof Follow>

  @hasMany(() => Like)
  declare likes: HasMany<typeof Like>

  @hasMany(() => Block, { foreignKey: 'blockerId' })
  declare blocking: HasMany<typeof Block>

  @column()
  declare isVerified: boolean

  @column()
  declare isPrivate: boolean

  @column()
  declare isDeactivated: boolean

  @column()
  declare verificationToken: string | null

  @column()
  declare twoFactorCode: string | null

  @column.dateTime()
  declare twoFactorExpiresAt: DateTime | null

  get initials() {
    const [first, last] = this.fullName ? this.fullName.split(' ') : this.email.split('@')
    if (first && last) {
      return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
    }
    return `${first.slice(0, 2)}`.toUpperCase()
  }
}
