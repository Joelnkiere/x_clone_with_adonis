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


  async store({ request, auth, response }: HttpContext) {
    const { email, password } = request.all()

    // Vérifie l'email et le mot de passe (lance une erreur si incorrects)
    const user = await User.verifyCredentials(email, password)

    // Connecte l'utilisateur et crée une session
    await auth.use('web').login(user)
    return response.redirect().toRoute('home')
  }


  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.redirect().toRoute('login')
  }
}
