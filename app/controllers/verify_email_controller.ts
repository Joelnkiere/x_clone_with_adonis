import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'

export default class VerifyEmailController {
  /**
   * Vérifie l'email de l'utilisateur à partir du jeton reçu dans l'email
   */
  async verify({ request, response, session }: HttpContext) {
    const token = request.input('token')

    if (!token) {
      session.flash('error', 'Lien de vérification invalide.')
      return response.redirect().toRoute('login')
    }

    // Cherche l'utilisateur avec ce jeton
    const user = await User.query().where('verificationToken', token).first()

    if (!user) {
      session.flash('error', 'Lien expiré ou déjà utilisé.')
      return response.redirect().toRoute('login')
    }

    // Marque le compte comme vérifié
    user.isVerified = true
    user.verificationToken = null // On vide le jeton pour ne plus pouvoir le réutiliser
    await user.save()

    session.flash('success', 'Votre email a été vérifié ! Vous pouvez maintenant vous connecter.')
    return response.redirect().toRoute('login')
  }
}
