import type { HttpContext } from '@adonisjs/core/http'
import Block from '#models/block'
import User from '#models/user'
import Follow from '#models/follow'

export default class BlocksController {
  // bloquer un utilisateur
  async store({ params, response, auth }: HttpContext) {
    const blockedId = params.id
    const userToBlock = await User.findOrFail(blockedId)

    // empecher le blocage de soi-même  
    if (auth.user!.id !== userToBlock.id) {
      await Block.firstOrCreate({
        blockerId: auth.user!.id,
        blockedId: userToBlock.id,
      })

      // Supprimer les abonnements mutuels
      await Follow.query()
        .where((query) => {
          query.where('followerId', auth.user!.id).where('followingId', userToBlock.id)
        })
        .orWhere((query) => {
          query.where('followerId', userToBlock.id).where('followingId', auth.user!.id)
        })
        .delete()
    }

    return response.redirect().back()
  }

  // debloquer un utilisateur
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
