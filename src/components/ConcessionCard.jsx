import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Stars } from './StarRating.jsx'
import WhatsAppButton from './WhatsAppButton.jsx'
import MapModal from './MapModal.jsx'

const CATEGORY_EMOJI = {
  suv: '🚙', berline: '🚗', coupe: '🏎️', citadine: '🚘',
  sportive: '🏁', electrique: '⚡', cabriolet: '🚗',
  pickup: '🛻', '4x4': '🏔️', utilitaire: '🚐', prestige: '💎',
}

const CATEGORY_IMG = {
  suv: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&q=80',
  berline: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400&q=80',
  coupe: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=400&q=80',
  citadine: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400&q=80',
  sportive: 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?w=400&q=80',
  electrique: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=400&q=80',
  cabriolet: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=400&q=80',
  pickup: 'https://images.unsplash.com/photo-1571127236794-81c0bbfe1ce3?w=400&q=80',
  '4x4': 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400&q=80',
  utilitaire: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&q=80',
  prestige: 'https://images.unsplash.com/photo-1542362567-b07e54358753?w=400&q=80',
}

function getEmoji(cat) {
  return CATEGORY_EMOJI[(cat || '').toLowerCase()] || '🚗'
}

function getCategoryImg(cat) {
  return CATEGORY_IMG[(cat || '').toLowerCase()] || 'https://images.unsplash.com/photo-1542362567-b07e54358753?w=400&q=80'
}

export default function ConcessionCard({ concession }) {
  const [mapOpen, setMapOpen] = useState(false)
  const tier = (concession.tier || 'free').toLowerCase()
  const hasTier = ['gold', 'silver', 'bronze'].includes(tier)

  return (
    <React.Fragment>
    <Link to={`/concession/${concession.id}`} className={`resto-card tier-${tier}`}>
      <div className="resto-img-wrap">
        <img
          src={concession.image_url || getCategoryImg(concession.category)}
          alt={concession.name}
          className="resto-img"
          loading="lazy"
          onError={e => { e.target.src = getCategoryImg(concession.category) }}
        />
        {hasTier && (
          <span style={{
            position:'absolute', top:10, left:10,
            background:'rgba(0,0,0,0.5)',
            backdropFilter:'blur(8px)',
            borderRadius:8, padding:'4px 8px',
            fontSize:'.9rem', lineHeight:1,
          }}>💛</span>
        )}
      </div>
      <div className="resto-body">
        <div className="resto-name">{concession.name}</div>
        <div className="resto-meta">
          <span>{getEmoji(concession.category)} {concession.category}</span>
          {concession.address && (
            <>
              <span style={{color:'var(--border)'}}>·</span>
              <button
                onClick={e => { e.preventDefault(); e.stopPropagation(); setMapOpen(true) }}
                style={{
                  overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:120,
                  color:'var(--text-muted)', background:'none', border:'none',
                  borderBottom:'1px dashed rgba(255,255,255,0.2)',
                  cursor:'pointer', fontFamily:'inherit', fontSize:'inherit',
                  padding:0, transition:'color .2s',
                }}
                onMouseOver={e => e.currentTarget.style.color='#C9A96E'}
                onMouseOut={e => e.currentTarget.style.color='var(--text-muted)'}
              >
                📍 {concession.address}
              </button>
            </>
          )}
        </div>
        <div className="resto-footer">
          <div className="resto-rating">
            <span style={{color:'var(--gold)'}}>★</span>
            {Number(concession.rating || 0).toFixed(1)}
            <span>({concession.review_count || 0})</span>
          </div>
          {tier === 'bronze'
            ? concession.phone && (
              <a href={`tel:+${concession.phone}`} className="resto-wa" style={{color:'#8B6914',background:'rgba(139,105,20,0.12)',borderColor:'rgba(139,105,20,0.2)'}}
                onClick={e => e.stopPropagation()}>
                📞 Appeler
              </a>
            )
            : <WhatsAppButton number={concession.whatsapp_number} name={concession.name} className="resto-wa" label="WhatsApp" />
          }
        </div>
      </div>
    </Link>
    {mapOpen && <MapModal concession={concession} onClose={() => setMapOpen(false)} />}
    </React.Fragment>
  )
}
