import User from '#models/user'
import { signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import { getJours, getAnnees } from '#helpers/auth_helpers'

/**
 * Gère la création de nouveaux comptes utilisateurs
 */
export default class NewAccountController {
  /**
   * Affiche la page d'inscription
   * On prépare ici les données pour les menus déroulants de la date de naissance
   */
  async create({ view }: HttpContext) {
    return view.render('pages/auth/signup', {
      jours: getJours(),
      annees: getAnnees(),
    })
  }

  /**
   * Traite le formulaire d'inscription
   * 1. Valide les données du formulaire
   * 2. Crée automatiquement un pseudo à partir de l'email
   * 3. Enregistre le nouvel utilisateur
   * 4. Redirige vers la page de connexion
   */
  async store({ request, response, session }: HttpContext) {
    // Valide les données (email, mot de passe, etc.)
    const payload = await request.validateUsing(signupValidator)

    // Crée un pseudo unique à partir de la partie locale de l'email
    // Exemple : "joel@gmail.com" → "joel4832"
    const base = payload.email.split('@')[0]
    const username = `${base}${Math.floor(Math.random() * 10000)}`

    // Enregistre l'utilisateur en base de données
    await User.create({ ...payload, username })

    // Message de succès affiché sur la page de connexion
    session.flash('success', 'Votre compte a été créé avec succès ! Veuillez vous connecter.')
    return response.redirect().toRoute('login')
  }
}
