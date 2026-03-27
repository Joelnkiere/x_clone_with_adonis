import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import { DateTime } from 'luxon'

export default class TwoFactorController {
  /**
   * Affiche la page de saisie du code 2FA
   */
  async index({ view, session, response }: HttpContext) {
    const userId = session.get('auth_user_id')
    if (!userId) {
      return response.redirect().toRoute('login')
    }

    return view.render('pages/auth/two_factor')
  }

  /**
   * Vérifie le code 2FA et connecte l'utilisateur
   */
  async verify({ request, response, session, auth }: HttpContext) {
    const userId = session.get('auth_user_id')
    const code = request.input('code')

    if (!userId || !code) {
      return response.redirect().toRoute('login')
    }

    const user = await User.findOrFail(userId)

    // Vérifie si le code correspond et n'est pas expiré
    const isCodeValid = user.twoFactorCode === code
    const isNotExpired = user.twoFactorExpiresAt && user.twoFactorExpiresAt > DateTime.now()

    if (!isCodeValid || !isNotExpired) {
      session.flash('error', 'Code invalide ou expiré.')
      return response.redirect().back()
    }

    // Réinitialise les champs 2FA
    user.twoFactorCode = null
    user.twoFactorExpiresAt = null
    await user.save()

    // Nettoie la session temporaire
    session.forget('auth_user_id')

    // Connecte l'utilisateur
    await auth.use('web').login(user)

    return response.redirect().toRoute('home')
  }
}
