import User from '#models/user'
import { signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * NewAccountController handles user registration.
 * It provides methods for displaying the signup page and creating
 * new user accounts.
 */
export default class NewAccountController {
  /**
   * Display the signup page
   */
  async create({ view }: HttpContext) {
    return view.render('pages/auth/signup')
  }

  async store({ request, response, auth }: HttpContext) {
    const payload = await request.validateUsing(signupValidator)

    // Auto-generate username from email
    const baseUsername = payload.email.split('@')[0]
    const username = `${baseUsername}${Math.floor(Math.random() * 10000)}`

    const user = await User.create({ ...payload, username })

    await auth.use('web').login(user)
    response.redirect().toRoute('home')
  }
}
