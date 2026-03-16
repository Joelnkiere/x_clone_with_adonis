import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import Tweet from '#models/tweet'

export default class MainSeeder extends BaseSeeder {
  async run() {
    // Write your database queries inside the run method

    // Create test users
    const user1 = await User.create({
      fullName: 'Test User',
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
      bio: 'This is a test account for X Clone.',
    })

    const user2 = await User.create({
      fullName: 'Jane Doe',
      username: 'janedoe',
      email: 'jane@example.com',
      password: 'password123',
      bio: 'Hello world! I love AdonisJS.',
    })

    // Create test tweets
    await Tweet.createMany([
      {
        userId: user1.id,
        content:
          'Just setting up my cloned X app! Excited to test out the AdonisJS 6 setup along with TailwindCSS. #AdonisJS #WebDev',
      },
      {
        userId: user2.id,
        content:
          "This platform looks amazing! Can't wait to see the Grok AI integration in action 🤖✨",
      },
      {
        userId: user1.id,
        content: 'Building fullstack applications with Edge templates is so fast and productive.',
      },
    ])

    console.log('Database seeded successfully.')
    console.log('Test Credentials:')
    console.log('Email: test@example.com / Password: password123')
    console.log('Email: jane@example.com / Password: password123')
  }
}
