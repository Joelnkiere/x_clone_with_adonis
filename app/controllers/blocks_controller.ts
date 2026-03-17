import type { HttpContext } from '@adonisjs/core/http'
import Block from '#models/block'
import User from '#models/user'

export default class BlocksController {
  /**
   * Block a user
   */
  async store({ params, response, auth }: HttpContext) {
    const blockedId = params.id
    const userToBlock = await User.findOrFail(blockedId)

    // Prevent self block
    if (auth.user!.id !== userToBlock.id) {
      await Block.firstOrCreate({
        blockerId: auth.user!.id,
        blockedId: userToBlock.id,
      })
    }

    return response.redirect().back()
  }

  /**
   * Unblock a user
   */
  async destroy({ params, response, auth }: HttpContext) {
    const blockedId = params.id

    const block = await Block.query()
      .where('blockerId', auth.user!.id)
      .where('blockedId', blockedId)
      .first()

    if (block) {
      await block.delete()
    }

    return response.redirect().back()
  }
}
