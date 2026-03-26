import { DateTime } from 'luxon'
import User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'
import { getJours, getAnnees } from '#helpers/auth_helpers'
import mail from '@adonisjs/mail/services/main'


export default class SessionController {

  async create({ view }: HttpContext) {
    return view.render('pages/auth/login', {
      jours: getJours(),
      annees: getAnnees(),
    })
  }


  async store({ request, response, session }: HttpContext) {
    const { email, password } = request.all()

    // Vérifie l'email et le mot de passe
    const user = await User.verifyCredentials(email, password)

    // 1. Vérifie si l'email est déjà vérifié
    if (!user.isVerified) {
      session.flash('error', 'Veuillez vérifier votre email avant de vous connecter.')
      return response.redirect().back()
    }

    // 2. Génère un code 2FA (6 chiffres)
    const twoFactorCode = Math.floor(100000 + Math.random() * 900000).toString()
    user.twoFactorCode = twoFactorCode
    user.twoFactorExpiresAt = DateTime.now().plus({ minutes: 10 })
    await user.save()
    // ICI : Envoi du code par email
    await mail.send((message) => {
      message
        .to(user.email)
        .subject('Votre code de vérification 2FA')
        .htmlView('emails/two_factor_code', { code: twoFactorCode })
    })

    // Stocke l'ID de l'utilisateur temporairement en session pour l'étape suivante
    session.put('auth_user_id', user.id)

    return response.redirect().toRoute('two_factor.index' as any)
  }


  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.redirect().toRoute('login')
  }
}
