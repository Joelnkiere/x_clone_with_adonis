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


  async store({ request, response, session, auth }: HttpContext) {
    const { email: rawIdentifier, password } = request.all()
    const identifier = rawIdentifier.toLowerCase()

    try {
      // 1. Vérification des identifiants (Lucid gère la recherche sur email OU username via withAuthFinder)
      const user = await User.verifyCredentials(identifier, password)

      // 2. Détection du type de connexion (E-mail ou Pseudo)
      const isEmail = identifier.includes('@')

      if (isEmail) {
        // --- LOGIQUE E-MAIL : Vérification obligatoire + 2FA ---
        if (!user.isVerified) {
          console.log(`[Login] Accès refusé pour ${identifier} : compte non vérifié.`)
          session.flash('error', 'Veuillez vérifier votre adresse e-mail avant de vous connecter.')
          return response.redirect().back()
        }

        // Génère et envoie le code 2FA
        const twoFactorCode = Math.floor(100000 + Math.random() * 900000).toString()
        user.twoFactorCode = twoFactorCode
        user.twoFactorExpiresAt = DateTime.now().plus({ minutes: 10 })
        await user.save()

        await mail.send((message) => {
          message
            .to(user.email)
            .subject('Votre code de vérification 2FA')
            .htmlView('emails/two_factor_code', { code: twoFactorCode })
        })

        session.put('auth_user_id', user.id)
        return response.redirect().toRoute('two_factor.index' as any)
      } else {
        // --- LOGIQUE PSEUDO : Connexion directe sans 2FA ---
        console.log(`[Login] Connexion directe par pseudo réussie pour : ${identifier}`)
        await auth.use('web').login(user)
        return response.redirect().toRoute('home')
      }
    } catch (error) {
      console.error(`[Login Error] Échec pour ${identifier} :`, error.message)
      session.flash('error', 'E-mail, pseudo ou mot de passe incorrect.')
      return response.redirect().back()
    }
  }


  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.redirect().toRoute('login')
  }
}
