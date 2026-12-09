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
import { usePays } from './pays.jsx'

const OffresContext = createContext({ offres: null, loading: true })

export function OffresProvider({ children }) {
  const { pays, loading: paysLoading } = usePays()
  const [offres, setOffres] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    // Tant que PaysProvider n'a pas fini sa propre requête, on ne sait pas encore quel
    // pays demander — on attend. S'il a fini et n'a toujours pas de pays.code (base
    // injoignable, ou aucun pays actif), on abandonne proprement : offres reste null,
    // Tarifs.jsx retombe sur sa liste figée, comme avant ce lot.
    if (!supabase) { setLoading(false); return }
    if (paysLoading) return
    if (!pays?.code) { setLoading(false); return }
    setLoading(true)
    supabase.from('v_formules_publiques').select('*').eq('pays_code', pays.code).order('ordre')
      .then(({ data }) => { if (data?.length) setOffres(data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [pays?.code, paysLoading])
  return <OffresContext.Provider value={{ offres, loading }}>{children}</OffresContext.Provider>
}

export function useOffres() {
  return useContext(OffresContext)
}
