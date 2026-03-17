import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'retweets'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('user_id').unsigned().references('users.id').onDelete('CASCADE')
      table.integer('tweet_id').unsigned().references('tweets.id').onDelete('CASCADE')
      table.timestamp('created_at')
      table.timestamp('updated_at')
      
      table.unique(['user_id', 'tweet_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
