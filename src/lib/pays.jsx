// Pays actifs (référentiel partagé avec pumpit-app, voir supabase/migration_v201_vitrine_par_pays.sql
// côté pumpit-app) — même principe que lib/contenu.jsx/lib/offres.jsx : chargé UNE fois à la
// racine, exposé via contexte. `paysActifs` reste `[]` si la base n'est pas joignable — chaque
// consommateur doit prévoir un repli (ex. 'F' pour la devise), le site ne doit jamais dépendre
// de cette donnée pour fonctionner.
//
// Choix du pays affiché : paramètre d'URL ?pays=XX (prioritaire, pour un lien partagé), sinon
// le choix précédent du visiteur (localStorage), sinon le premier pays actif.
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import { appliquerTheme } from './theme'

const PaysContext = createContext({ paysActifs: [], pays: null, loading: true, setPaysCode: () => {} })
const STORAGE_KEY = 'pumpit_pays_code'

export function PaysProvider({ children }) {
  const [paysActifs, setPaysActifs] = useState([])
  const [paysCode, setPaysCodeState] = useState(null)
  // Distingue "pas encore chargé" de "chargé mais vide/en échec" — sans ça, un
  // consommateur (ex. OffresProvider) ne peut pas savoir s'il doit encore attendre un
  // pays.code ou abandonner et retomber sur son repli (voir lib/offres.jsx).
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.from('v_pays_publics').select('*').order('nom')
      .then(({ data }) => {
        const liste = data || []
        setPaysActifs(liste)
        if (!liste.length) return
        let codeInitial = null
        try {
          const depuisUrl = new URLSearchParams(window.location.search).get('pays')
          if (depuisUrl && liste.some(p => p.code === depuisUrl.toUpperCase())) codeInitial = depuisUrl.toUpperCase()
        } catch { /* URL indisponible (SSR ou autre) — ignore */ }
        if (!codeInitial) {
          try {
            const depuisStockage = window.localStorage.getItem(STORAGE_KEY)
            if (depuisStockage && liste.some(p => p.code === depuisStockage)) codeInitial = depuisStockage
          } catch { /* stockage indisponible (navigation privée, quota) — ignore */ }
        }
        setPaysCodeState(codeInitial || liste[0].code)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  function setPaysCode(code) {
    setPaysCodeState(code)
    try { window.localStorage.setItem(STORAGE_KEY, code) } catch { /* ignore */ }
  }

  const pays = useMemo(() => paysActifs.find(p => p.code === paysCode) || null, [paysActifs, paysCode])

  // Image de marque par pays (Lot 9) : couleurs de base du pays sélectionné.
  useEffect(() => { appliquerTheme(pays) }, [pays])

  return <PaysContext.Provider value={{ paysActifs, pays, loading, setPaysCode }}>{children}</PaysContext.Provider>
}

export function usePays() {
  return useContext(PaysContext)
}
