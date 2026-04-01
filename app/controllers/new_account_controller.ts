import User from '#models/user'
import { signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import { getJours, getAnnees } from '#helpers/auth_helpers'
import { randomBytes } from 'node:crypto'
import mail from '@adonisjs/mail/services/main'
import env from '#start/env'

// Gère la création de nouveaux comptes utilisateurs
export default class NewAccountController {

  // afficher le formulaire d'inscription
  async create({ view }: HttpContext) {
    return view.render('pages/auth/signup', {
      jours: getJours(),
      annees: getAnnees(),
    })
  }


  // enregistrer la demande d'inscription
  async store({ request, response, session }: HttpContext) {
    // Valide les données (email, mot de passe, username, confirmation, etc.)
    const payload = await request.validateUsing(signupValidator)

    // Normalisation en minuscules
    const username = payload.username.toLowerCase()
    const email = payload.email.toLowerCase()

    // Génère un jeton de vérification unique
    const verificationToken = randomBytes(32).toString('hex')

    // Enregistre l'utilisateur en base de données avec le token
    await User.create({
      ...payload,
      username,
      email,
      isVerified: false,
      verificationToken,
    })

    // Envoie l'email de vérification avec le lien de connexion
    const verifyUrl = `${env.get('APP_URL')}/verify-email?token=${verificationToken}`

    try {
      await mail.send((message) => {
        message
          .to(email)
          .from(env.get('SMTP_USERNAME') as string, 'X Clone Support')
          .subject('Vérifiez votre compte X Clone')
          .htmlView('emails/verify_email', { url: verifyUrl })
      })
    } catch (error) {
      console.error('Erreur SMTP lors de l\'inscription :', error)
    }

    // Redirige vers la page d'information
    session.flash('success', 'Votre compte a été créé ! Consultez vos e-mails pour vous connecter.')
    return response.redirect().toPath('/verify-info')
  }
}
