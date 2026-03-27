import User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'
import { getJours, getAnnees } from '#helpers/auth_helpers'
import mail from '@adonisjs/mail/services/main'
import { randomBytes } from 'node:crypto'
import env from '#start/env'


export default class SessionController {

  async create({ view }: HttpContext) {
    return view.render('pages/auth/login', {
      jours: getJours(),
      annees: getAnnees(),
    })
  }


  async store({ request, response, session, auth }: HttpContext) {
    const { email: rawIdentifier, password } = request.all()
    const identifier = rawIdentifier ? rawIdentifier.toLowerCase() : ''

    try {
      // Détection du type de connexion (E-mail ou Pseudo)
      const isEmail = identifier.includes('@')

      if (isEmail) {
        // --- LOGIQUE E-MAIL : Connexion par code OTP (sans mot de passe) ---
        const user = await User.findBy('email', identifier)
        if (!user) {
          session.flash('error', 'Aucun compte trouvé avec cet e-mail.')
          return response.redirect().back()
        }

        // Génère et envoie le lien magique
        const token = randomBytes(32).toString('hex')
        user.verificationToken = token
        await user.save()

        try {
          await mail.send((message) => {
            message
              .to(user.email)
              .from(env.get('SMTP_USERNAME') as string, 'X Clone Support')
              .subject('Votre lien de connexion sécurisé')
              .htmlView('emails/verify_email', { 
                url: `${env.get('APP_URL')}/verify-email?token=${token}`
              })
          })
          session.flash('success', 'Un lien de connexion a été envoyé à votre e-mail.')
          return response.redirect().back()
        } catch (error) {
          console.error("Erreur SMTP :", error)
          session.flash('error', "L'envoi a échoué. Vérifiez la configuration SMTP.")
          return response.redirect().back()
        }
      } else {
        // --- LOGIQUE PSEUDO : Connexion directe avec mot de passe (sans OTP) ---
        const user = await User.verifyCredentials(identifier, password)
        console.log(`[Login] Connexion directe par pseudo réussie pour : ${identifier}`)
        await auth.use('web').login(user)
        return response.redirect().toRoute('home')
      }
    } catch (error) {
      console.error(`[Login Error] Échec pour ${identifier} :`, error.message)
      session.flash('error', 'Identifiant ou mot de passe incorrect.')
      return response.redirect().back()
    }
  }


  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.redirect().toRoute('login')
  }
}
