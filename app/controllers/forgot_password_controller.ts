import PasswordResetToken from '#models/password_reset_token'
import User from '#models/user'
import crypto from 'node:crypto'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class ForgotPasswordController {

  // afficher le formulaire de demande de réinitialisation
  async create({ view }: HttpContext) {
    return view.render('pages/auth/forgot_password')
  }


  // enregistrer la demande de réinitialisation
  async store({ request, response, session }: HttpContext) {
    const email = request.input('email')
    const user = await User.findBy('email', email)

    if (user) {

      await PasswordResetToken.query().where('email', email).delete()


      const token = crypto.randomBytes(32).toString('hex')
      await PasswordResetToken.create({
        email,
        token,
        expiresAt: DateTime.now().plus({ hours: 1 }),
      })


      console.log(`Reset token for ${email}: ${token}`)

    }


    session.flash('success', 'Si un compte correspond à cet email, un lien de réinitialisation a été envoyé.')
    return response.redirect().back()
  }


  // afficher le formulaire de réinitialisation
  async showReset({ params, view, response, session }: HttpContext) {
    const token = await PasswordResetToken.findBy('token', params.token)

    if (!token || token.expiresAt < DateTime.now()) {
      session.flash('error', 'Le jeton de réinitialisation est invalide ou a expiré.')
      return response.redirect().toRoute('login')
    }

    return view.render('pages/auth/reset_password', { token: params.token })
  }


  // enregistrer la réinitialisation
  async reset({ request, response, session }: HttpContext) {
    const { token, password } = request.all()
    const resetToken = await PasswordResetToken.findBy('token', token)

    if (!resetToken || resetToken.expiresAt < DateTime.now()) {
      session.flash('error', 'Le jeton de réinitialisation est invalide ou a expiré.')
      return response.redirect().toRoute('login')
    }

    const user = await User.findBy('email', resetToken.email)
    if (user) {
      user.password = password
      await user.save()


      await resetToken.delete()

      session.flash('success', 'Votre mot de passe a été réinitialisé avec succès.')
      return response.redirect().toRoute('login')
    }

    session.flash('error', 'Utilisateur non trouvé.')
    return response.redirect().toRoute('login')
  }
}
