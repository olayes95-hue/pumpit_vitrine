import { vitrinePhotoUrl } from '../lib/supabase'
import { usePays } from '../lib/pays.jsx'

// Logo PumpIT, ou celui du pays sélectionné si un partenaire l'a personnalisé (Lot 9,
// réglé par PumpIT dans le back-office — jamais modifiable depuis ce site). "principal"
// = foncé sur fond clair, "inverse" = clair sur fond foncé.
const DEFAUT = { principal: '/logo/pumpit-logo-principal.png', inverse: '/logo/pumpit-logo-inverse.png' }

export default function Logo({ variant = 'principal', ...props }) {
  const { pays } = usePays()
  const chemin = variant === 'inverse' ? pays?.logo_inverse : pays?.logo_principal
  const src = vitrinePhotoUrl(chemin) || DEFAUT[variant]
  return <img src={src} alt="PumpIT" {...props} />
}
