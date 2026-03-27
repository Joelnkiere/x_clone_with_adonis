import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // Email Verification
      table.boolean('is_verified').defaultTo(false).after('email')
      table.string('verification_token').nullable().after('is_verified')
      
      // Two-Factor Authentication
      table.string('two_factor_code').nullable().after('verification_token')
      table.dateTime('two_factor_expires_at').nullable().after('two_factor_code')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumns('is_verified', 'verification_token', 'two_factor_code', 'two_factor_expires_at')
    })
  }
}
