import { useOffres } from '../../lib/offres.jsx'
import { usePays } from '../../lib/pays.jsx'

// Repli si la base n'est pas joignable ou ne renvoie rien (voir lib/offres.jsx) — le site
// ne doit jamais dépendre de cette donnée pour fonctionner.
const PLANS = [
  { name: 'Essentiel', price: '25 000', desc: 'Le carburant, sans WhatsApp ni cahier.', bg: 'var(--brume)', fg: 'var(--nuit)', badge: false,
    items: ['1 station', 'Activité : carburant', 'Saisie quotidienne (chef de piste, pompiste)', 'Alertes écart de caisse et versement manquant', 'Rapports et historique', 'Formation à la prise en main'] },
  { name: 'Pro', price: '40 000', desc: 'Carburant, lubrifiants et gaz sous contrôle.', bg: 'var(--nuit)', fg: '#fff', badge: true, lift: true,
    items: ['1 station', 'Activités : carburant, lubrifiants et gaz', "Tout l'Essentiel", 'Alertes sur téléphone', 'Anti-coulage cuve et écart compteur', 'Prévision de commande', 'Formation sur place'] },
  { name: 'Complet', price: '75 000', desc: 'Toute la station, toutes les activités.', bg: 'var(--brume)', fg: 'var(--nuit)', badge: false,
    items: ['1 station', 'Toutes les activités : carburant, lubrifiants, gaz, supérette et lavage', 'Tout le Pro', 'Gestion du stock supérette', 'Point financier mensuel'] },
]

const fnum = (n) => Math.round(n).toLocaleString('fr-FR')
const dateCourte = (iso) => {
  if (!iso) return ''
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
}

export default function Tarifs() {
  const { offres, loading } = useOffres()
  const { pays } = usePays()
  const devise = pays?.devise_symbole || 'F'
  const plans = offres?.length
    ? offres.map(o => {
        const prixMensuel = Number(o.prix_mensuel)
        let promo = null
        if (o.promo_active && (o.promo_mensuel != null || o.promo_annuel != null)) {
          const coutAnnuelNormal = prixMensuel * 12
          promo = {
            label: o.promo_label || 'Offre spéciale',
            fin: dateCourte(o.promo_fin),
            mensuel: o.promo_mensuel != null ? {
              prix: fnum(o.promo_mensuel),
              economie: fnum(prixMensuel - o.promo_mensuel),
              pourcent: Math.round(100 * (prixMensuel - o.promo_mensuel) / prixMensuel),
            } : null,
            annuel: o.promo_annuel != null ? {
              prix: fnum(o.promo_annuel),
              economie: fnum(coutAnnuelNormal - o.promo_annuel),
              pourcent: Math.round(100 * (coutAnnuelNormal - o.promo_annuel) / coutAnnuelNormal),
            } : null,
          }
        }
        return {
          name: o.label, price: fnum(prixMensuel), desc: o.description || '',
          bg: o.mise_en_avant_vitrine ? 'var(--nuit)' : 'var(--brume)', fg: o.mise_en_avant_vitrine ? '#fff' : 'var(--nuit)',
          badge: o.mise_en_avant_vitrine, lift: o.mise_en_avant_vitrine,
          items: o.points_forts_vitrine?.length ? o.points_forts_vitrine : PLANS.find(p => p.name === o.label)?.items || [],
          promo,
        }
      })
    : PLANS
  return (
    <section id="tarifs" style={{ background: '#fff' }}>
      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '110px 28px', display: 'flex', flexDirection: 'column', gap: 36 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 680 }}>
          <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--vert-texte)' }}>Tarifs</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(30px, 3.6vw, 46px)', letterSpacing: '-0.03em', lineHeight: 1.02, margin: 0 }}>Une offre adaptée à votre station.</h2>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--foret)', margin: 0 }}>Abonnement mensuel, sans engagement, payable par Mobile Money. Tarifs par station. Plusieurs stations : tarif réseau sur demande.</p>
        </div>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
            <style>{'@keyframes pump-skel-pulse{0%,100%{opacity:.5}50%{opacity:1}}'}</style>
            {[0, 1, 2].map(i => (
              <div key={i} style={{ background: 'var(--brume)', borderRadius: 32, padding: 32, display: 'flex', flexDirection: 'column', gap: 18, animation: 'pump-skel-pulse 1.4s ease-in-out infinite', animationDelay: `${i * 0.12}s` }}>
                <div style={{ width: '55%', height: 26, borderRadius: 8, background: 'var(--filet)' }} />
                <div style={{ width: '85%', height: 15, borderRadius: 6, background: 'var(--filet)' }} />
                <div style={{ width: '45%', height: 38, borderRadius: 8, background: 'var(--filet)' }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  {[0, 1, 2, 3].map(j => <div key={j} style={{ width: `${80 - j * 8}%`, height: 14, borderRadius: 6, background: 'var(--filet)' }} />)}
                </div>
                <div style={{ height: 48, borderRadius: 999, background: 'var(--filet)' }} />
              </div>
            ))}
          </div>
        ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, alignItems: 'stretch' }}>
          {plans.map(p => (
            <div key={p.name} style={{ position: 'relative', background: p.bg, color: p.fg, borderRadius: 32, padding: 32, display: 'flex', flexDirection: 'column', gap: 18, transform: p.lift ? 'translateY(-12px)' : 'none',
              boxShadow: p.promo ? '0 0 0 3px var(--vert-pump)' : 'none' }}>
              {p.promo && (
                <div style={{ position: 'absolute', top: -14, left: 24, right: 24, display: 'flex', justifyContent: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', background: 'var(--vert-pump)', color: 'var(--nuit)', padding: '7px 16px', borderRadius: 999, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(0,0,0,.18)' }}>
                    ⚡ {p.promo.label}
                  </span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: p.promo ? 10 : 0 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 30 }}>{p.name}</span>
                {p.badge && <span style={{ fontSize: 12, fontWeight: 700, background: 'var(--citron)', color: 'var(--nuit)', padding: '5px 11px', borderRadius: 999 }}>Le plus choisi</span>}
              </div>
              <span style={{ fontSize: 15, lineHeight: 1.5, opacity: 0.85 }}>{p.desc}</span>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {p.promo?.mensuel ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 18, opacity: 0.55, textDecoration: 'line-through' }}>{p.price} {devise}</span>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 42, letterSpacing: '-0.03em', color: 'var(--vert-pump)' }}>{p.promo.mensuel.prix}</span>
                      <span style={{ fontSize: 15, opacity: 0.8 }}>{devise} / mois</span>
                    </div>
                    <span style={{ alignSelf: 'flex-start', fontSize: 13, fontWeight: 700, background: 'rgba(63,214,129,0.16)', color: 'var(--vert-pump)', padding: '4px 10px', borderRadius: 999 }}>
                      Vous économisez {p.promo.mensuel.economie} F / mois (-{p.promo.mensuel.pourcent}%)
                    </span>
                  </>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 40, letterSpacing: '-0.03em' }}>{p.price}</span>
                    <span style={{ fontSize: 15, opacity: 0.8 }}>{devise} / mois</span>
                  </div>
                )}
                {p.promo?.annuel && (
                  <div style={{ marginTop: p.promo?.mensuel ? 4 : 0, padding: '12px 14px', borderRadius: 16, background: 'rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontSize: 14 }}>Ou <b style={{ fontSize: 17 }}>{p.promo.annuel.prix} {devise} / an</b> payable en une fois</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--citron)' }}>Économisez {p.promo.annuel.economie} {devise} sur l'année (-{p.promo.annuel.pourcent}%)</span>
                  </div>
                )}
                {p.promo?.fin && (
                  <span style={{ fontSize: 13, opacity: 0.75 }}>Offre valable jusqu'au {p.promo.fin}</span>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                {p.items.map(it => (
                  <span key={it} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 15 }}><span style={{ color: 'var(--vert-pump)', fontWeight: 700 }}>✓</span>{it}</span>
                ))}
              </div>
              <a href="#demo" className="btn-primary" style={{ textAlign: 'center', background: 'var(--vert-pump)', color: 'var(--nuit)', fontWeight: 700, fontSize: 15, padding: '14px 20px', borderRadius: 999 }}>
                {p.promo ? "J'en profite" : 'Demander une démo'}
              </a>
            </div>
          ))}
        </div>
        )}
      </div>
    </section>
  )
}
