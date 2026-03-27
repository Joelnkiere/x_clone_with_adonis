import User from '#models/user'
import { signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import { getJours, getAnnees } from '#helpers/auth_helpers'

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
    // Valide les données (email, mot de passe, username, etc.)
    const payload = await request.validateUsing(signupValidator)

    // Normalisation en minuscules
    const username = payload.username.toLowerCase()
    const email = payload.email.toLowerCase()

    // Génère un jeton de vérification
    // Enregistre l'utilisateur en base de données
    await User.create({ ...payload, username, email, isVerified: false })

    // Redirige vers la page d'accueil ou de connexion sans envoyer de mail
    session.flash('success', 'Votre compte a été créé avec succès !')
    return response.redirect().toRoute('login')
  }
}
