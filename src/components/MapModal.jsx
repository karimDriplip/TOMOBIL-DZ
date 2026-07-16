import { createPortal } from 'react-dom'
import WhatsAppButton from './WhatsAppButton.jsx'

const CATEGORY_EMOJI = {
  suv: '🚙', berline: '🚗', coupe: '🏎️', citadine: '🚘',
  sportive: '🏁', electrique: '⚡', cabriolet: '🚗',
  pickup: '🛻', '4x4': '🏔️', utilitaire: '🚐', prestige: '💎',
}

export default function MapModal({ concession, onClose }) {
  if (!concession) return null

  const emoji = CATEGORY_EMOJI[(concession.category || '').toLowerCase()] || '🚗'
  const tier = (concession.tier || '').toLowerCase()
  const isFeatured = ['gold', 'silver'].includes(tier)

  return createPortal(
    <div
      style={{
        position:'fixed', inset:0, zIndex:9999,
        background:'rgba(0,0,0,0.82)', backdropFilter:'blur(10px)',
        display:'flex', alignItems:'center', justifyContent:'center',
        padding:20,
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background:'var(--dark)',
        border:'1px solid var(--border)',
        borderRadius:'var(--radius)',
        width:'100%', maxWidth:420,
        overflow:'hidden',
        animation:'fadeUp .3s ease',
      }}>

        {/* Photo + overlay */}
        <div style={{position:'relative', height:180, overflow:'hidden', background:'#111'}}>
          {concession.image_url
            ? <img src={concession.image_url} alt={concession.name}
                style={{width:'100%', height:'100%', objectFit:'cover', display:'block'}} />
            : <div style={{width:'100%', height:'100%', display:'flex', alignItems:'center',
                justifyContent:'center', fontSize:'4rem', background:'#1A1209'}}>{emoji}</div>
          }
          <div style={{
            position:'absolute', inset:0,
            background:'linear-gradient(to top, rgba(26,18,9,0.95) 0%, rgba(26,18,9,0.3) 60%, transparent 100%)',
          }}/>
          {isFeatured && (
            <div style={{position:'absolute', top:12, left:12, fontSize:'1.2rem'}}>💛</div>
          )}
          <button onClick={onClose} style={{
            position:'absolute', top:12, right:12,
            width:30, height:30, borderRadius:'50%',
            background:'rgba(0,0,0,0.6)', backdropFilter:'blur(6px)',
            border:'1px solid rgba(255,255,255,0.15)',
            color:'#fff', fontSize:'1rem', cursor:'pointer',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontFamily:'inherit',
          }}>×</button>
          {/* Nom sur la photo */}
          <div style={{position:'absolute', bottom:14, left:16, right:16}}>
            <div style={{fontFamily:'Bebas Neue', fontSize:'1.8rem', letterSpacing:'.05em', lineHeight:1}}>
              {concession.name}
            </div>
            <div style={{fontSize:'.78rem', color:'rgba(245,245,245,0.6)', marginTop:2}}>
              {emoji} {concession.category}
            </div>
          </div>
        </div>

        {/* Infos */}
        <div style={{padding:'20px 20px 0'}}>

          {/* Adresse */}
          <div style={{
            display:'flex', alignItems:'flex-start', gap:10,
            background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:'var(--radius-sm)', padding:'12px 14px', marginBottom:10,
          }}>
            <span style={{fontSize:'1.1rem', flexShrink:0, marginTop:1}}>📍</span>
            <div>
              <div style={{fontSize:'.72rem', fontWeight:700, color:'var(--text-muted)',
                textTransform:'uppercase', letterSpacing:'.1em', marginBottom:3}}>Adresse</div>
              <div style={{fontSize:'.9rem', fontWeight:600}}>{concession.address}</div>
            </div>
          </div>

          {/* Téléphone si Bronze */}
          {tier === 'bronze' && concession.phone && (
            <div style={{
              display:'flex', alignItems:'center', gap:10,
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:'var(--radius-sm)', padding:'12px 14px', marginBottom:10,
            }}>
              <span style={{fontSize:'1.1rem'}}>📞</span>
              <div>
                <div style={{fontSize:'.72rem', fontWeight:700, color:'var(--text-muted)',
                  textTransform:'uppercase', letterSpacing:'.1em', marginBottom:3}}>Téléphone</div>
                <div style={{fontSize:'.9rem', fontWeight:600}}>+{concession.phone}</div>
              </div>
            </div>
          )}

          {/* Note */}
          {concession.rating > 0 && (
            <div style={{
              display:'flex', alignItems:'center', gap:6,
              fontSize:'.85rem', color:'var(--text-muted)', marginBottom:20,
            }}>
              {[1,2,3,4,5].map(i => (
                <span key={i} style={{color: i <= Math.round(concession.rating) ? '#C9A96E' : '#333', fontSize:'1rem'}}>★</span>
              ))}
              <span style={{fontWeight:700, color:'#C9A96E'}}>{Number(concession.rating).toFixed(1)}</span>
              <span>· {concession.review_count || 0} avis</span>
            </div>
          )}
        </div>

        {/* CTA */}
        <div style={{padding:'0 20px 20px'}}>
          {tier === 'bronze'
            ? <a href={`tel:+${concession.phone}`} className="detail-wa-btn"
                style={{display:'flex',alignItems:'center',justifyContent:'center',
                  gap:10,background:'#8B6914',boxShadow:'0 4px 20px rgba(139,105,20,0.3)',
                  textDecoration:'none',color:'#fff',borderRadius:'var(--radius)',
                  padding:'16px 32px',fontWeight:700,fontSize:'1rem'}}>
                📞 Appeler le concession
              </a>
            : <WhatsAppButton
                number={concession.whatsapp_number}
                name={concession.name}
                className="detail-wa-btn"
                label="Contacter sur WhatsApp"
              />
          }
        </div>

      </div>
    </div>,
    document.body
  )
}
