// Offres (prix + contenu marketing) réglées dans le back-office PumpIT (Offres.jsx) et
// lues ici en lecture publique, même principe que lib/contenu.jsx — voir
// supabase/migration_v136_offres_vitrine.sql (repo pumpit-app) pour la vue
// v_formules_publiques. `offres` reste `null` si la base n'est pas joignable ou ne renvoie
// rien : Tarifs.jsx doit alors retomber sur sa liste figée (le site ne doit jamais
// dépendre de cette donnée pour fonctionner).
//
// `loading` distingue "pas encore chargé" de "chargé mais vide/en échec" — signalement
// utilisateur : sans ça, Tarifs.jsx affichait la liste figée (anciennes formules, sans promo)
// le temps de l'aller-retour réseau, PUIS basculait sur les vraies données — un flash visible à
// chaque actualisation. Tarifs.jsx affiche maintenant un squelette pendant le chargement, jamais
// les anciennes données.
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase'

const OffresContext = createContext({ offres: null, loading: true })

export function OffresProvider({ children }) {
  const [offres, setOffres] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.from('v_formules_publiques').select('*').order('ordre')
      .then(({ data }) => { if (data?.length) setOffres(data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])
  return <OffresContext.Provider value={{ offres, loading }}>{children}</OffresContext.Provider>
}

export function useOffres() {
  return useContext(OffresContext)
}
