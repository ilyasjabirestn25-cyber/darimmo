// Les annonces viennent maintenant de la base de données (backend PHP, table `properties`).
// Ce fichier ne garde que les constantes et les formateurs.
export const CITIES = ['Casablanca', 'Rabat', 'Marrakech', 'Tanger']
export const TYPES = ['Appartement', 'Villa', 'Studio', 'Maison', 'Bureau']
export const label = p => (p.statut === 'vente' ? 'À vendre' : 'À louer')
export const specs = p => (p.type === 'Bureau' ? `${p.rooms} bureaux · ${p.surface} m²` : `${p.rooms} chambres · ${p.baths} salles de bain · ${p.surface} m²`)
export const money = p => p.price.toLocaleString('fr-FR') + ' MAD' + (p.statut === 'location' ? ' / mois' : '')
