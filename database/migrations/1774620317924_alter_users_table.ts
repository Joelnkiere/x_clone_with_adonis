import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    // Vérifier si les colonnes existent déjà avant de les ajouter
    const hasPrivate = await this.schema.hasColumn(this.tableName, 'is_private')
    const hasDeactivated = await this.schema.hasColumn(this.tableName, 'is_deactivated')

    this.schema.alterTable(this.tableName, (table) => {
      if (!hasPrivate) table.boolean('is_private').defaultTo(false)
      if (!hasDeactivated) table.boolean('is_deactivated').defaultTo(false)
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('is_private')
      table.dropColumn('is_deactivated')
    })
  }
}