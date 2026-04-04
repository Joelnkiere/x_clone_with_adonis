import User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'
import { getJours, getAnnees } from '#helpers/auth_helpers'


export default class SessionController {

  async create({ view }: HttpContext) {
    return view.render('pages/auth/login', {
      jours: getJours(),
      annees: getAnnees(),
    })
  }


  async store({ request, response, auth, session }: HttpContext) {
    const { email: rawIdentifier, password } = request.all()
    const identifier = rawIdentifier ? rawIdentifier.toLowerCase() : ''

    try {
      // User.verifyCredentials checked à la fois l'email et le username 
      // grâce à withAuthFinder dans le modèle User
      const user = await User.verifyCredentials(identifier, password)
      
      // Connexion directe de l'utilisateur
      await auth.use('web').login(user)
      
      return response.redirect().toRoute('home')

    } catch (error) {
      console.error(`[Login Error] Échec de connexion pour ${identifier} :`, error.message)
      session.flash('error', 'Identifiant ou mot de passe incorrect.')
      return response.redirect().back()
    }
  }


  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.redirect().toRoute('login')
  }
}
