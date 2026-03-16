import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'follows'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.integer('follower_id').unsigned().references('id').inTable('users').onDelete('CASCADE')
      table.integer('following_id').unsigned().references('id').inTable('users').onDelete('CASCADE')
      table.boolean('is_accepted').defaultTo(true) // For private accounts workflow

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['follower_id', 'following_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
