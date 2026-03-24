/**
 * Helpers pour les vues d'authentification
 * Ces fonctions génèrent les données dont les formulaires ont besoin
 */

/**
 * Retourne la liste des jours de 1 à 31
 */
export function getJours(): number[] {
  const jours = []
  for (let i = 1; i <= 31; i++) {
    jours.push(i)
  }
  return jours
}

/**
 * Retourne la liste des 100 dernières années (ordre décroissant)
 * Exemple : 2026, 2025, 2024, ..., 1926
 */
export function getAnnees(): number[] {
  const annees = []
  const anneeActuelle = new Date().getFullYear()
  for (let a = anneeActuelle; a >= anneeActuelle - 99; a--) {
    annees.push(a)
  }
  return annees
}
