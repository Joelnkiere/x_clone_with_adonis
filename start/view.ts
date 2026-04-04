import edge from 'edge.js'

// Helper global pour parser les hashtags dans les tweets et les rendre cliquables
edge.global('parseHashtags', (content: string) => {
  if (!content) return ''
  
  // Utilisation de la même RegExp que dans le contrôleur (TweetsController)
  // On englobe le tag dans une balise <a> pointant vers la page /hashtags/...
  return content.replace(
    /#([\w\u00C0-\u017F]+)/g,
    '<a href="/hashtags/$1" class="text-x-blue hover:underline font-bold">#$1</a>'
  )
})
