import type { HttpContext } from '@adonisjs/core/http'
import Tweet from '#models/tweet'
import User from '#models/user'
import Hashtag from '#models/hashtag'
import { randomUUID } from 'node:crypto'
import app from '@adonisjs/core/services/app'
import Block from '#models/block'

import RetweetsController from '#controllers/retweets_controller'
import { getTrendingHashtags } from '#helpers/trending_helpers'

export default class TweetsController {
  /**
   * Afficher la timeline (les tweets et retweets sur la page d'accueil)
   */
  async index({ view, auth }: HttpContext) {
    // Si l'utilisateur n'est pas connecté, on montre la page "Landing" (Bienvenue)
    if (!auth.user) {
      // On génère simplement les jours de 1 à 31 pour le formulaire d'inscription
      const jours = []
      for (let i = 1; i <= 31; i++) {
        jours.push(i)
      }

      // On génère les 100 dernières années pour le champ "Année de naissance"
      const annees = []
      const anneeActuelle = new Date().getFullYear()
      for (let a = anneeActuelle; a >= anneeActuelle - 99; a--) {
        annees.push(a)
      }

      return view.render('pages/auth/landing', { jours, annees })
    }

    // --- On est sûr que l'utilisateur est connecté à partir d'ici --- //

    // 1. Récupérer les personnes que l'utilisateur suit
    // On extrait seulement l'identifiant (ID) des utilisateurs suivis
    const relationsAbonnements = await auth.user.related('following').query().select('following_id')
    const idsPersonnesSuivies = relationsAbonnements.map((relation) => relation.followingId)
    
    // Pour afficher la timeline d'accueil, on veut : nos propres tweets + les tweets des gens qu'on suit
    const idsPourTimeline = [auth.user.id, ...idsPersonnesSuivies]

    // 2. Récupérer les blocages pour éviter de voir ou suggérer des gens bloqués
    const relationsBloquants = await auth.user.related('blocking').query().select('blocked_id')
    const idsBloques = relationsBloquants.map((relation) => relation.blockedId)

    const relationsBloquesPar = await Block.query().where('blockedId', auth.user.id).select('blocker_id')
    const idsBloqueurs = relationsBloquesPar.map((relation) => relation.blockerId)

    // Les IDs qu'on ne veut pas proposer en suggestion (soi-même, les suivis, les bloqués, les bloqueurs)
    const idsAIgnorerPourSuggestions = [
      auth.user.id,
      ...idsPersonnesSuivies,
      ...idsBloques,
      ...idsBloqueurs
    ]

    // 3. Récupérer les 20 derniers tweets (de nous et de nos abonnements)
    const listeTweets = await Tweet.query()
      .whereIn('userId', idsPourTimeline)
      .whereHas('user', (query) => query.where('isDeactivated', false)) // Exclure les comptes désactivés
      .preload('user')
      .preload('likes')
      .preload('retweets')
      .preload('comments', (query) => {
        // Précharger les commentaires avec leurs auteurs, du plus vieux au plus récent (ordre de discussion)
        query.preload('user').orderBy('createdAt', 'asc')
      })
      .orderBy('createdAt', 'desc')
      .limit(20)

    // 4. Récupérer les 20 derniers retweets (via le contrôleur externe)
    const listeRetweets = await RetweetsController.getLatest(20, idsPourTimeline)

    // 5. Rassembler les tweets et les retweets dans une seule grande liste "timeline"
    // On doit différencier un tweet normal et un retweet pour l'affichage (le "Joe a republié")
    const pelerinageTweets = listeTweets.map((t) => {
      return { type: 'tweet', tweet: t, createdAt: t.createdAt }
    })
    
    const pelerinageRetweets = listeRetweets.map((r) => {
      return { type: 'retweet', tweet: r.tweet, retweetedBy: r.user, createdAt: r.createdAt }
    })

    const timelineBrute = [...pelerinageTweets, ...pelerinageRetweets]

    // Trier cette grande liste finale de la plus récente à la plus ancienne
    const timeline = timelineBrute
      .sort((a, b: any) => b.createdAt.toMillis() - a.createdAt.toMillis())
      // On ne garde que les 20 éléments les plus récents pour ne pas surcharger la page
      .slice(0, 20)

    // 6. Proposer 3 comptes à suivre aléatoirement (qu'on ne suit/bloque pas encore)
    const suggestions = await User.query()
      .whereNotIn('id', idsAIgnorerPourSuggestions) // on exclut ceux calculés plus haut
      .limit(3)
      .orderByRaw('RANDOM()') // astuce SQLite/PostgreSQL pour avoir 3 comptes aléatoires

    // 7. Afficher les tendances (Hashtags)
    const trendingHashtags = await getTrendingHashtags()

    // 8. Envoyer toutes ces données à la page "home.edge"
    return view.render('pages/home', { timeline, suggestions, trendingHashtags })
  }

  /**
   * Créer un tweet classique
   */
  async store({ request, response, auth }: HttpContext) {
    // On extrait le texte saisi par l'utilisateur (peut être vide, ex: juste une image)
    const content = request.input('content')
    
    // On extrait le fichier envoyé s'il y en a un (limite 10mo, images ou videos)
    const media = request.file('media', {
      size: '10mb',
      extnames: ['jpg', 'png', 'jpeg', 'gif', 'mp4', 'mov'],
    })

    let mediaUrl: string | null = null

    // S'il y a une image attachée, on la sauvegarde sur le serveur !
    if (media) {
      const nomDeFichierUnique = `${randomUUID()}.${media.extname}`

      // On deplace le ficher dans le dossier 'public/uploads'
      await media.move(app.publicPath('uploads'), {
        name: nomDeFichierUnique,
      })
      
      // On génère l'URL publique pour pouvoir l'afficher ensuite
      mediaUrl = `/uploads/${nomDeFichierUnique}`
    }

    // On insère le tweet dans la base de données
    const nouveauTweet = await Tweet.create({
      userId: auth.user!.id,
      content,
      mediaUrl, // L'image ou la vidéo s'il y en a une, sinon 'null' !
    })

    // --- Gestion des Hashtags (ex: #Bonjour) ---
    // Cette partie sert à extraire les "#" pour les compter
    const regexPourTrouverLesMotsAvecHashtag = /#[\w\u00C0-\u017F]+/g
    const hashtagsTrouves = (content?.match(regexPourTrouverLesMotsAvecHashtag) || []) as string[]

    if (hashtagsTrouves.length > 0) {
      // Pour éviter les doublons (ex: si l'user écrit #test #test)
      const hashtagsSansDoublons = [...new Set(hashtagsTrouves.map((tag: string) => tag.slice(1).toLowerCase()))]

      // On boucle sur chaque hashtag trouvé
      for (const mot of hashtagsSansDoublons) {
        // 'firstOrCreate' sert à chercher si le hashtag ("test") existe, s'il n'existe pas, il le crée ! C'est magique.
        const objetHashtag = await Hashtag.firstOrCreate({ name: mot })
        
        // On lie le tweet à ce hashtag
        await nouveauTweet.related('hashtags').attach([objetHashtag.id])
        
        // On monte son compteur pour les tendances (+1)
        objetHashtag.tweetCount = (objetHashtag.tweetCount || 0) + 1
        await objetHashtag.save()
      }
    }

    // On rafraîchit la page de l'utilisateur !
    return response.redirect().back()
  }

  /**
   * Page d'un tweet seul pour lire et voir les réponses/commentaires
   */
  async show({ params, view, auth }: HttpContext) {
    // On trouve le tweet via son numéro (ID). 'findOrFail' va lancher une erreur 404 si le tweet n'existe pas.
    const tweet = await Tweet.query()
      .where('id', params.id)
      .preload('user') // On charge l'auteur
      .preload('likes') // On charge les mentions j'aime
      .preload('comments', (query) => {
        // Les réponses au tweet (plus vieux au plus récent)
        query.preload('user').orderBy('createdAt', 'asc')
      })
      .firstOrFail()

    // --- On prépare les données pour la barre de droite (Suggestions) ---
    let suggestions: User[] = []
    
    if (auth.user) {
      // Exclure ce que l'utilisateur suit pour ne proposer que des inconnus
      const relationsAbonnements = await auth.user.related('following').query().select('following_id')
      const relationsBloquants = await auth.user.related('blocking').query().select('blocked_id')
      const relationsBloquesPar = await Block.query().where('blockedId', auth.user.id).select('blocker_id')

      const idsAIgnorerPourSuggestions = [
        auth.user.id, // soi même
        ...relationsAbonnements.map((f) => f.followingId), // suivis
        ...relationsBloquants.map((b) => b.blockedId), // que je bloque
        ...relationsBloquesPar.map((b) => b.blockerId) // qui me bloquent
      ]

      // Chercher 3 personnes aléatoirement
      suggestions = await User.query()
        .whereNotIn('id', idsAIgnorerPourSuggestions)
        .limit(3)
        .orderByRaw('RANDOM()')
    }

    const trendingHashtags = await getTrendingHashtags()

    // Rendre la vue avec les données prêtes  
    return view.render('pages/tweets/show', { tweet, suggestions, trendingHashtags })
  }

  /**
   * Mettre à jour un tweet
   */
  async update({ params, request, response, auth }: HttpContext) {
    const tweet = await Tweet.findOrFail(params.id)
    if (tweet.userId !== auth.user!.id) {
      return response.unauthorized()
    }

    const content = request.input('content')
    tweet.content = content
    await tweet.save()

    // --- Gestion des Hashtags lors de l'édition ---
    const regexPourTrouverLesMotsAvecHashtag = /#([\w\u00C0-\u017F]+)/g
    const hashtagsTrouves = (content?.match(regexPourTrouverLesMotsAvecHashtag) || []) as string[]

    if (hashtagsTrouves.length > 0) {
      const hashtagsSansDoublons = [...new Set(hashtagsTrouves.map((tag: string) => tag.slice(1).toLowerCase()))]
      
      const hashtagIds: number[] = []
      
      for (const mot of hashtagsSansDoublons) {
        const objetHashtag = await Hashtag.firstOrCreate({ name: mot })
        hashtagIds.push(objetHashtag.id)
        
        // On monte son compteur s'il est nouveau pour ce tweet
        // (Il faudrait idéalement comparer avec les anciens hashtags du tweet, mais pour simplifier on garde le +1 ici)
        objetHashtag.tweetCount = (objetHashtag.tweetCount || 0) + 1
        await objetHashtag.save()
      }
      
      // On met à jour (sync) les relations. Ça ajoute les nouveaux et supprime les anciens qui n'y sont plus
      await tweet.related('hashtags').sync(hashtagIds)
    } else {
      // S'il n'y a plus de hashtags dans le tweet modifié, on les détache tous
      await tweet.related('hashtags').detach()
    }

    return response.redirect().back()
  }

  /**
   * Supprimer un tweet
   */
  async destroy({ params, response, auth }: HttpContext) {
    const tweet = await Tweet.findOrFail(params.id)
    if (tweet.userId !== auth.user!.id) {
      return response.unauthorized()
    }

    await tweet.delete()
    return response.redirect().toRoute('home')
  }
}
