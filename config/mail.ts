import { defineConfig, transports } from '@adonisjs/mail'
import env from '#start/env'
import dns from 'node:dns'

// Render (et beaucoup d'hébergeurs cloud) ne supporte pas IPv6 sortant.
// Gmail résout en IPv6 par défaut, ce qui provoque "ENETUNREACH".
// On force Node.js à utiliser IPv4 en priorité.
dns.setDefaultResultOrder('ipv4first')

const mailConfig = defineConfig({
  default: 'smtp',
  mailers: {
    smtp: transports.smtp({
      host: env.get('SMTP_HOST'),
      port: env.get('SMTP_PORT'),
      secure: false, // true for 465, false for other ports
      auth: {
        type: 'login',
        user: env.get('SMTP_USERNAME') || '',
        pass: env.get('SMTP_PASSWORD') || '',
      },
    }),
  },
})

export default mailConfig
