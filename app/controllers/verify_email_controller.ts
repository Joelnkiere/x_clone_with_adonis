import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'

export default class VerifyEmailController {
  /**
   * Connecte l'utilisateur à partir du jeton reçu dans l'email (Magic Link)
   */
  async verify({ request, response, session, auth }: HttpContext) {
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

    // Marque le compte comme vérifié et vide le jeton
    user.isVerified = true
    user.verificationToken = null
    await user.save()

    // Connexion automatique via le Magic Link
    await auth.use('web').login(user)

    session.flash('success', 'Vous êtes connecté avec succès !')
    return response.redirect().toRoute('home')
  }
}
