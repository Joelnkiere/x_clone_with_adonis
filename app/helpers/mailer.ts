import { Resend } from 'resend'
import mail from '@adonisjs/mail/services/main'
import env from '#start/env'
import edge from 'edge.js'

/**
 * Helper d'envoi d'email universel.
 *
 * En production (Render), on utilise l'API HTTP Resend car les ports SMTP sont bloqués.
 * En local (développement), on utilise le SMTP classique (Gmail via @adonisjs/mail).
 */
export async function sendEmail(options: {
  to: string
  from?: string
  fromName?: string
  subject: string
  viewName: string
  viewData: Record<string, any>
}) {
  const {
    to,
    from = env.get('SMTP_USERNAME') as string,
    fromName = 'X Clone Support',
    subject,
    viewName,
    viewData,
  } = options

  // Rendre le template Edge en HTML
  const html = await edge.render(viewName, viewData)

  const resendApiKey = env.get('RESEND_API_KEY') as string | undefined

  // --- Mode Production : API Resend (HTTP, jamais bloqué) ---
  if (resendApiKey) {
    const resend = new Resend(resendApiKey)

    // Resend interdit d'utiliser "gmail.com" comme expéditeur sans validation (impossible).
    // On force leur adresse de test pour que l'email parte quand même.
    const resendFrom = from.includes('@gmail.com') ? 'onboarding@resend.dev' : from

    const { error } = await resend.emails.send({
      from: `${fromName} <${resendFrom}>`,
      to: [to],
      subject,
      html,
    })

    if (error) {
      console.error('[Resend] Erreur envoi email :', error)
      throw new Error(`Resend error: ${error.message}`)
    }

    console.log(`[Resend] Email envoyé à ${to}`)
    return
  }

  // --- Mode Local : SMTP classique (Gmail) ---
  await mail.send((message) => {
    message
      .to(to)
      .from(from, fromName)
      .subject(subject)
      .html(html)
  })

  console.log(`[SMTP] Email envoyé à ${to}`)
}
