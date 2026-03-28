import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    const hasVerified = await this.schema.hasColumn(this.tableName, 'is_verified')
    const hasVerifToken = await this.schema.hasColumn(this.tableName, 'verification_token')
    const has2faCode = await this.schema.hasColumn(this.tableName, 'two_factor_code')
    const has2faExpires = await this.schema.hasColumn(this.tableName, 'two_factor_expires_at')

    this.schema.alterTable(this.tableName, (table) => {
      if (!hasVerified) table.boolean('is_verified').defaultTo(false)
      if (!hasVerifToken) table.string('verification_token').nullable()
      if (!has2faCode) table.string('two_factor_code').nullable()
      if (!has2faExpires) table.dateTime('two_factor_expires_at').nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumns('is_verified', 'verification_token', 'two_factor_code', 'two_factor_expires_at')
    })
  }
}
