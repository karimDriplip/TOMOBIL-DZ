import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  motion, useScroll, useTransform, useSpring,
} from 'framer-motion'
import Navbar from '../components/Navbar.jsx'
import ConcessionCard from '../components/ConcessionCard.jsx'
import WhatsAppButton from '../components/WhatsAppButton.jsx'
import MapModal from '../components/MapModal.jsx'
import { supabase } from '../lib/supabase.js'

const CATEGORIES = [
  { slug: 'suv', label: 'SUV', emoji: '🚙', img: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=200&h=200&fit=crop&q=80' },
  { slug: 'berline', label: 'Berline', emoji: '🚗', img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=200&h=200&fit=crop&q=80' },
  { slug: 'coupe', label: 'Coupé', emoji: '🏎️', img: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=200&h=200&fit=crop&q=80' },
  { slug: 'citadine', label: 'Citadine', emoji: '🚘', img: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=200&h=200&fit=crop&q=80' },
  { slug: 'sportive', label: 'Sportive', emoji: '🏁', img: 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?w=200&h=200&fit=crop&q=80' },
  { slug: 'electrique', label: 'Électrique', emoji: '⚡', img: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=200&h=200&fit=crop&q=80' },
  { slug: 'cabriolet', label: 'Cabriolet', emoji: '🚗', img: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=200&h=200&fit=crop&q=80' },
  { slug: 'pickup', label: 'Pick-up', emoji: '🛻', img: 'https://images.unsplash.com/photo-1571127236794-81c0bbfe1ce3?w=200&h=200&fit=crop&q=80' },
  { slug: '4x4', label: '4x4', emoji: '🏔️', img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=200&h=200&fit=crop&q=80' },
  { slug: 'utilitaire', label: 'Utilitaire', emoji: '🚐', img: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=200&h=200&fit=crop&q=80' },
  { slug: 'prestige', label: 'Prestige', emoji: '💎', img: 'https://images.unsplash.com/photo-1542362567-b07e54358753?w=200&h=200&fit=crop&q=80' },
]

// Visuels "véhicules en mouvement" pour le hero parallax (distincts des photos
// de devanture des concessions, utilisées elles sur les fiches/cartes).
// 11 photos distinctes, distribuées par position pour limiter les doublons
// dans une même rangée du parallax.
const CAR_IMAGES = [
  '/cars/bentayga.jpg',
  '/cars/cayenne.jpg',
  '/cars/ferrari.jpg',
  '/cars/g-class.jpg',
  '/cars/gle.jpg',
  '/cars/gt3-rs.jpg',
  '/cars/purosangue.jpg',
  '/cars/rs5.jpg',
  '/cars/svr.jpg',
  '/cars/urus.jpg',
  '/cars/xm.jpg',
]

const CAT_GRADIENT = {
  suv:        'linear-gradient(135deg,#1E3A5F,#0F1E33)',
  berline:    'linear-gradient(135deg,#374151,#111827)',
  coupe:      'linear-gradient(135deg,#7C2D12,#3F1208)',
  citadine:   'linear-gradient(135deg,#0E7490,#0C4A6E)',
  sportive:   'linear-gradient(135deg,#B91C1C,#450A0A)',
  electrique: 'linear-gradient(135deg,#047857,#022C22)',
  cabriolet:  'linear-gradient(135deg,#9333EA,#3B0764)',
  pickup:     'linear-gradient(135deg,#92400E,#451A03)',
  '4x4':      'linear-gradient(135deg,#15803D,#052E16)',
  utilitaire: 'linear-gradient(135deg,#4B5563,#1F2937)',
  prestige:   'linear-gradient(135deg,#B8860B,#3F2E08)',
  default:    'linear-gradient(135deg,#B8860B,#1A1209)',
}

const DEMO_CONCESSIONS = [
  { id: 'd1', name: 'Mercedes Hydra Showroom', category: 'Berline', address: 'Hydra, Alger', rating: 4.8, review_count: 124, tier: 'GOLD', image_url: '' },
  { id: 'd2', name: 'BMW Premium Alger', category: 'Sportive', address: 'El Biar, Alger', rating: 4.7, review_count: 98, tier: 'GOLD', image_url: '' },
  { id: 'd3', name: 'Audi Center El Biar', category: 'SUV', address: 'El Biar, Alger', rating: 4.3, review_count: 67, tier: 'SILVER', image_url: '' },
  { id: 'd4', name: 'Range Rover Gallery', category: '4x4', address: 'Cheraga, Alger', rating: 4.5, review_count: 54, tier: 'GOLD', image_url: '' },
  { id: 'd5', name: 'Porsche Boutique Alger', category: 'Coupe', address: 'Hydra, Alger', rating: 4.9, review_count: 43, tier: 'GOLD', image_url: '' },
  { id: 'd6', name: 'Tesla Store DZ', category: 'Electrique', address: 'Bab Ezzouar, Alger', rating: 4.6, review_count: 31, tier: 'SILVER', image_url: '' },
  { id: 'd7', name: 'Volkswagen Plaza', category: 'Citadine', address: 'Kouba, Alger', rating: 4.2, review_count: 88, tier: 'BRONZE', image_url: '' },
  { id: 'd8', name: 'Toyota Prestige', category: 'SUV', address: 'Dely Ibrahim, Alger', rating: 4.4, review_count: 55, tier: 'SILVER', image_url: '' },
  { id: 'd9', name: 'Jeep 4x4 Center', category: '4x4', address: 'Birkhadem, Alger', rating: 4.3, review_count: 72, tier: 'BRONZE', image_url: '' },
  { id: 'd10', name: 'Fiat Utility Pro', category: 'Utilitaire', address: 'Bordj El Kiffan, Alger', rating: 4.0, review_count: 41, tier: 'FREE', image_url: '' },
  { id: 'd11', name: 'Land Cruiser House', category: 'Pickup', address: 'Zeralda, Alger', rating: 4.7, review_count: 103, tier: 'GOLD', image_url: '' },
  { id: 'd12', name: 'Mini Cooper Alger', category: 'Cabriolet', address: 'Ben Aknoun, Alger', rating: 4.1, review_count: 28, tier: 'BRONZE', image_url: '' },
]

const SLIDE_INTERVAL = 5000

// ── ParallaxCard ─────────────────────────────────────────────────────────────
function ParallaxCard({ concession, translate, onClick, imgIndex = 0 }) {
  const carImg = CAR_IMAGES[((imgIndex % CAR_IMAGES.length) + CAR_IMAGES.length) % CAR_IMAGES.length]

  return (
    <motion.div
      style={{
        x: translate, flexShrink: 0, width: 280, height: 380,
        position:'relative', cursor:'pointer', borderRadius:20, overflow:'hidden',
      }}
      whileHover={{ y: -12, scale: 1.03 }}
      transition={{ type:'spring', stiffness:400, damping:25 }}
      onClick={onClick}
    >
      <img src={carImg} alt={concession.category || concession.name}
        style={{width:'100%', height:'100%', objectFit:'cover', display:'block'}} />

      {/* Overlay */}
      <div style={{
        position:'absolute', inset:0,
        background:'linear-gradient(to top, rgba(26,18,9,0.97) 0%, rgba(26,18,9,0.4) 50%, transparent 80%)',
      }} />

      {/* Info */}
      <div style={{position:'absolute', bottom:0, left:0, right:0, padding:'20px 16px'}}>
        <div style={{
          fontSize:'.65rem', fontWeight:800, letterSpacing:'.14em',
          textTransform:'uppercase', color:'#C9A96E', marginBottom:4,
        }}>{concession.category}</div>
        <div style={{
          fontFamily:'Bebas Neue', fontSize:'1.3rem', letterSpacing:'.04em',
          color:'#fff', lineHeight:1.1, marginBottom:6,
          display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden',
        }}>{concession.name}</div>
        <div style={{display:'flex', alignItems:'center', gap:6}}>
          <span style={{color:'#C9A96E', fontSize:'.8rem', fontWeight:700}}>
            ★ {Number(concession.rating||0).toFixed(1)}
          </span>
          {concession.address && (
            <span style={{
              color:'rgba(255,255,255,0.45)', fontSize:'.72rem',
              overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
            }}>· 📍 {concession.address}</span>
          )}
        </div>
      </div>

      {/* Hover glow border */}
      <motion.div
        initial={{opacity:0}} whileHover={{opacity:1}}
        style={{
          position:'absolute', inset:0, borderRadius:20,
          border:'2px solid #C9A96E', pointerEvents:'none',
        }}
      />
    </motion.div>
  )
}

// ── HeroParallax ─────────────────────────────────────────────────────────────
function HeroParallax({ concessions, onCardClick }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const spring = { stiffness: 280, damping: 32, bounce: 0 }

  const translateX        = useSpring(useTransform(scrollYProgress, [0,1], [0,  900]), spring)
  const translateXReverse = useSpring(useTransform(scrollYProgress, [0,1], [0, -900]), spring)
  const rotateX           = useSpring(useTransform(scrollYProgress, [0,0.22], [14, 0]), spring)
  const opacity           = useSpring(useTransform(scrollYProgress, [0,0.22], [0.15, 1]), spring)
  const rotateZ           = useSpring(useTransform(scrollYProgress, [0,0.22], [18, 0]), spring)
  const translateY        = useSpring(useTransform(scrollYProgress, [0,0.22], [-680, 100]), spring)

  // On répète/cycle les concessions pour que chaque rangée soit assez large
  // et ne révèle jamais le fond derrière elle, même avec le décalage parallax.
  const ROW_SIZE = 11
  const buildRow = (start) => {
    if (concessions.length === 0) return []
    return Array.from({ length: ROW_SIZE }, (_, i) => concessions[(start + i) % concessions.length])
  }
  const row1 = buildRow(0)
  const row2 = buildRow(5)
  const row3 = buildRow(10)
  const row4 = buildRow(2)

  return (
    <div ref={ref} style={{
      height:'300vh', overflow:'hidden', position:'relative',
      display:'flex', flexDirection:'column',
      perspective:'1200px',
    }}>
      {/* HEADER STICKY */}
      <div style={{
        position:'sticky', top:0, zIndex:10,
        padding:'clamp(60px,10vh,120px) 24px 40px',
        maxWidth:900, margin:'0 auto', width:'100%',
        pointerEvents:'none',
      }}>
        {/* Backdrop sombre pour lisibilité du texte (gauche→droite) */}
        <div style={{
          position:'absolute', inset:0,
          background:'linear-gradient(to right, rgba(26,18,9,0.94) 0%, rgba(26,18,9,0.8) 40%, rgba(26,18,9,0.25) 70%, rgba(26,18,9,0) 100%)',
          pointerEvents:'none', zIndex:-1,
        }} />

        {/* Badge */}
        <motion.div
          initial={{opacity:0, y:20}} animate={{opacity:1, y:0}}
          transition={{delay:0.1, duration:0.6}}
          style={{
            display:'inline-flex', alignItems:'center', gap:8,
            background:'rgba(201,169,110,0.12)',
            border:'1px solid rgba(201,169,110,0.28)',
            borderRadius:100, padding:'6px 18px', marginBottom:28,
            fontSize:'.72rem', fontWeight:800, letterSpacing:'.18em',
            textTransform:'uppercase', color:'#C9A96E',
            pointerEvents:'auto',
          }}>🚗 Alger · Concessions de Luxe</motion.div>

        {/* Titre */}
        <div style={{overflow:'hidden'}}>
          <motion.h1
            initial={{y:'100%', opacity:0}}
            animate={{y:0, opacity:1}}
            transition={{delay:0.2, duration:0.7, ease:[0.22,1,0.36,1]}}
            style={{
              fontFamily:'Bebas Neue',
              fontSize:'clamp(3.6rem, 11vw, 8.5rem)',
              letterSpacing:'.02em', lineHeight:.9,
              marginBottom:20, color:'#fff',
            }}>
            Les meilleures<br />
            <span style={{
              background:'linear-gradient(135deg, #E8E0D0, #C9A96E, #8B6914)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
              backgroundClip:'text',
            }}>concessions d'Alger</span>
          </motion.h1>
        </div>

        <motion.p
          initial={{opacity:0, y:16}} animate={{opacity:1, y:0}}
          transition={{delay:0.45, duration:0.6}}
          style={{
            fontSize:'clamp(.95rem, 2vw, 1.15rem)',
            color:'rgba(245,245,245,0.55)', lineHeight:1.7,
            maxWidth:560, marginBottom:36, fontWeight:300,
          }}>
          Les meilleures concessions automobiles d'Alger. Photos réelles, avis vérifiés, contact direct en un clic.
        </motion.p>

        {/* Stats */}
        <motion.div
          initial={{opacity:0, y:16}} animate={{opacity:1, y:0}}
          transition={{delay:0.6, duration:0.6}}
          style={{display:'flex', gap:40, flexWrap:'wrap', marginBottom:16}}>
          {[['15+','Concessions'],['500+','Avis clients'],['100%','Contacts directs']].map(([num, label]) => (
            <div key={label}>
              <div style={{fontFamily:'Bebas Neue', fontSize:'2rem', color:'#C9A96E', letterSpacing:'.06em'}}>{num}</div>
              <div style={{fontSize:'.7rem', color:'rgba(245,245,245,0.38)', textTransform:'uppercase', letterSpacing:'.14em'}}>{label}</div>
            </div>
          ))}
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          initial={{opacity:0}} animate={{opacity:1}}
          transition={{delay:1, duration:0.8}}
          style={{
            display:'flex', alignItems:'center', gap:10, marginTop:8,
            color:'rgba(245,245,245,0.35)', fontSize:'.75rem',
            letterSpacing:'.12em', textTransform:'uppercase',
          }}>
          <motion.div
            animate={{x:[0,8,0]}}
            transition={{repeat:Infinity, duration:1.6, ease:'easeInOut'}}
          >→</motion.div>
          Faites défiler pour explorer
        </motion.div>
      </div>

      {/* GRILLE PARALLAX */}
      <motion.div style={{ rotateX, rotateZ, translateY, opacity }}>
        {/* Rangée 1 */}
        <div style={{display:'flex', gap:20, marginBottom:20, paddingLeft:24, flexDirection:'row-reverse'}}>
          {row1.map((r, i) => (
            <ParallaxCard key={`r1-${r.id}-${i}`} concession={r} translate={translateX} imgIndex={i} onClick={() => onCardClick(r.id)} />
          ))}
        </div>
        {/* Rangée 2 */}
        <div style={{display:'flex', gap:20, marginBottom:20, paddingLeft:24}}>
          {row2.map((r, i) => (
            <ParallaxCard key={`r2-${r.id}-${i}`} concession={r} translate={translateXReverse} imgIndex={i + 4} onClick={() => onCardClick(r.id)} />
          ))}
        </div>
        {/* Rangée 3 */}
        {row3.length > 0 && (
          <div style={{display:'flex', gap:20, marginBottom:20, paddingLeft:24, flexDirection:'row-reverse'}}>
            {row3.map((r, i) => (
              <ParallaxCard key={`r3-${r.id}-${i}`} concession={r} translate={translateX} imgIndex={i + 8} onClick={() => onCardClick(r.id)} />
            ))}
          </div>
        )}
        {/* Rangée 4 */}
        {row4.length > 0 && (
          <div style={{display:'flex', gap:20, paddingLeft:24}}>
            {row4.map((r, i) => (
              <ParallaxCard key={`r4-${r.id}-${i}`} concession={r} translate={translateXReverse} imgIndex={i + 1} onClick={() => onCardClick(r.id)} />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}

// ── Page principale ──────────────────────────────────────────────────────────
export default function Home() {
  const [goldConcessions, setGoldConcessions] = useState([])
  const [concessions, setConcessions] = useState([])
  const [allConcessions, setAllConcessions] = useState([])  // pour le parallax
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState(null)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [activeSlide, setActiveSlide] = useState(0)
  const [mapConcession, setMapConcession] = useState(null)
  const navigate = useNavigate()

  const fetchConcessions = useCallback(async () => {
    setLoading(true)
    try {
      // Tous les concessions pour le parallax (jusqu'à 15, triés par note)
      const { data: allData } = await supabase
        .from('concessions').select('*').eq('is_listed', true)
        .order('rating', { ascending: false }).limit(15)

      const { data: gold } = await supabase
        .from('concessions').select('*').eq('tier', 'GOLD').eq('is_listed', true).limit(6)

      let query = supabase.from('concessions').select('*').eq('is_listed', true)
        .order('tier', { ascending: false }).order('rating', { ascending: false })
      if (activeCategory) query = query.ilike('category', `%${activeCategory}%`)
      if (search) query = query.ilike('name', `%${search}%`)
      const { data: list } = await query.limit(40)

      if (allData?.length || gold?.length || list?.length) {
        setAllConcessions(allData || [])
        setGoldConcessions(gold || [])
        setConcessions(list || [])
      } else {
        setAllConcessions(DEMO_CONCESSIONS)
        setGoldConcessions(DEMO_CONCESSIONS.filter(r => r.tier === 'GOLD'))
        setConcessions(DEMO_CONCESSIONS)
      }
    } catch {
      setAllConcessions(DEMO_CONCESSIONS)
      setGoldConcessions(DEMO_CONCESSIONS.filter(r => r.tier === 'GOLD'))
      setConcessions(DEMO_CONCESSIONS)
    }
    setLoading(false)
  }, [activeCategory, search])

  useEffect(() => { fetchConcessions() }, [fetchConcessions])

  // Auto-rotate GOLD banner
  useEffect(() => {
    if (goldConcessions.length <= 1) return
    const t = setInterval(() => setActiveSlide(s => (s + 1) % goldConcessions.length), SLIDE_INTERVAL)
    return () => clearInterval(t)
  }, [goldConcessions.length])

  function handleSearch(e) {
    e.preventDefault()
    setSearch(searchInput)
    setTimeout(() => {
      document.getElementById('concessions-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 300)
  }

  const currentGold = goldConcessions[activeSlide]

  return (
    <div className="page-enter">
      <Navbar />

      {/* ══ HERO PARALLAX ══ */}
      <div style={{
        background:'linear-gradient(160deg, #1A1209 0%, #120C05 40%, var(--black) 100%)',
        position:'relative', overflow:'hidden',
      }}>
        {/* Blobs décoratifs */}
        <motion.div
          animate={{ scale:[1,1.15,1], x:[0,30,0], y:[0,-20,0] }}
          transition={{ duration:12, repeat:Infinity, ease:'easeInOut' }}
          style={{
            position:'absolute', top:'-15%', right:'-10%', width:600, height:600,
            borderRadius:'50%', pointerEvents:'none', zIndex:0,
            background:'radial-gradient(circle, rgba(201,169,110,0.12) 0%, transparent 70%)',
          }}
        />
        <motion.div
          animate={{ scale:[1,1.2,1], x:[0,-25,0], y:[0,30,0] }}
          transition={{ duration:9, repeat:Infinity, ease:'easeInOut', delay:2 }}
          style={{
            position:'absolute', bottom:'-10%', left:'-8%', width:500, height:500,
            borderRadius:'50%', pointerEvents:'none', zIndex:0,
            background:'radial-gradient(circle, rgba(139,105,20,0.1) 0%, transparent 70%)',
          }}
        />

        {allConcessions.length > 0
          ? <HeroParallax concessions={allConcessions} onCardClick={id => navigate(`/concession/${id}`)} />
          : (
            /* Fallback statique pendant le chargement */
            <section style={{
              minHeight:'100vh', display:'flex', flexDirection:'column',
              alignItems:'center', justifyContent:'center',
              textAlign:'center', padding:'120px 24px 80px',
              position:'relative', zIndex:1,
            }}>
              <motion.h1
                initial={{opacity:0, y:40}} animate={{opacity:1, y:0}}
                transition={{duration:0.7}}
                style={{
                  fontFamily:'Bebas Neue', fontSize:'clamp(4rem,12vw,9rem)',
                  color:'#fff', letterSpacing:'.03em', lineHeight:.9,
                }}>
                Les meilleures<br />
                <span style={{
                  background:'linear-gradient(135deg,#E8E0D0,#C9A96E,#8B6914)',
                  WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
                }}>concessions d'Alger</span>
              </motion.h1>
            </section>
          )
        }
      </div>

      {/* ══ GOLD HERO BANNER ══ */}
      {goldConcessions.length > 0 && currentGold && (
        <div style={{position:'relative', width:'100%', height:'100vh', minHeight:520, overflow:'hidden'}}>
          {/* Background image */}
          <div style={{
            position:'absolute', inset:0,
            backgroundImage: currentGold.image_url ? `url(${currentGold.image_url})` : 'none',
            backgroundColor: currentGold.image_url ? 'transparent' : '#1A1209',
            backgroundSize:'cover', backgroundPosition:'center',
            transition:'opacity .8s ease',
          }} />
          {!currentGold.image_url && (
            <div style={{
              position:'absolute', inset:0,
              background: CAT_GRADIENT[(currentGold.category||'').toLowerCase()] || CAT_GRADIENT.default,
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              <span style={{fontSize:'8rem', opacity:.2}}>
                {CATEGORIES.find(c => c.slug === (currentGold.category||'').toLowerCase())?.emoji || '🚗'}
              </span>
            </div>
          )}
          {/* Dark overlays */}
          <div style={{
            position:'absolute', inset:0,
            background:'linear-gradient(to right, rgba(26,18,9,0.92) 0%, rgba(26,18,9,0.7) 50%, rgba(26,18,9,0.3) 100%)',
          }} />
          <div style={{
            position:'absolute', inset:0,
            background:'linear-gradient(to top, rgba(26,18,9,1) 0%, transparent 40%)',
          }} />

          {/* Content */}
          <div style={{
            position:'absolute', zIndex:1, inset:0,
            display:'flex', flexDirection:'column', justifyContent:'space-between',
            padding:'90px 32px 60px', maxWidth:1200, margin:'0 auto', left:0, right:0,
          }}>
            {/* Badge */}
            <div style={{
              display:'inline-flex', alignItems:'center', gap:8,
              background:'linear-gradient(135deg, rgba(201,169,110,0.25), rgba(232,224,208,0.1))',
              border:'1px solid rgba(201,169,110,0.4)',
              borderRadius:100, padding:'6px 16px', width:'fit-content',
              fontSize:'.7rem', fontWeight:800, letterSpacing:'.16em',
              textTransform:'uppercase', color:'#E8E0D0',
            }}>💛 Nos Coups de Cœur</div>

            {/* Bottom content */}
            <div>
              <h1 style={{
                fontFamily:'Bebas Neue', letterSpacing:'.04em', lineHeight:1.05,
                fontSize:'clamp(2.8rem, 7vw, 5.5rem)', marginBottom:12, maxWidth:700,
                display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden',
              }}>{currentGold.name}</h1>

              <div style={{display:'flex', alignItems:'center', gap:12, marginBottom:16, flexWrap:'wrap'}}>
                <span style={{display:'flex', alignItems:'center', gap:4, fontFamily:'Bebas Neue', fontSize:'1.4rem', color:'#C9A96E', letterSpacing:'.05em'}}>
                  ★ {Number(currentGold.rating||0).toFixed(1)}
                </span>
                <span style={{color:'var(--text-muted)', fontSize:'.85rem'}}>·</span>
                <span style={{color:'var(--text-muted)', fontSize:'.85rem'}}>{currentGold.category}</span>
                <span style={{color:'var(--text-muted)', fontSize:'.85rem'}}>·</span>
                <button
                  onClick={e => { e.stopPropagation(); setMapConcession(currentGold) }}
                  style={{color:'var(--text-muted)',fontSize:'.85rem',background:'none',border:'none',
                    borderBottom:'1px dashed rgba(201,169,110,0.4)',cursor:'pointer',fontFamily:'inherit',padding:0}}
                  onMouseOver={e=>e.currentTarget.style.color='#C9A96E'}
                  onMouseOut={e=>e.currentTarget.style.color='var(--text-muted)'}
                >📍 {currentGold.address}</button>
              </div>

              <div style={{display:'flex', gap:12, flexWrap:'wrap', marginBottom:24}}>
                <WhatsAppButton
                  number={currentGold.whatsapp_number}
                  name={currentGold.name}
                  className="detail-wa-btn"
                  label="Contacter sur WhatsApp"
                  style={{width:'auto', maxWidth:280}}
                />
                <button
                  onClick={() => navigate(`/concession/${currentGold.id}`)}
                  style={{
                    padding:'14px 24px', borderRadius:'var(--radius)',
                    background:'rgba(0,0,0,0.5)',
                    border:'1px solid rgba(255,255,255,0.4)',
                    color:'#fff', fontWeight:700, fontSize:'.95rem',
                    cursor:'pointer', fontFamily:'inherit', backdropFilter:'blur(12px)',
                  }}
                  onMouseOver={e=>{e.currentTarget.style.background='rgba(0,0,0,0.7)';e.currentTarget.style.borderColor='rgba(255,255,255,0.7)'}}
                  onMouseOut={e=>{e.currentTarget.style.background='rgba(0,0,0,0.5)';e.currentTarget.style.borderColor='rgba(255,255,255,0.4)'}}
                >Voir la fiche →</button>
              </div>

              {/* Slide dots */}
              {goldConcessions.length > 1 && (
                <div style={{display:'flex', gap:8, marginTop:16}}>
                  {goldConcessions.map((_, i) => (
                    <button key={i} onClick={() => setActiveSlide(i)} style={{
                      width: i === activeSlide ? 28 : 8, height:8, borderRadius:4,
                      background: i === activeSlide ? '#C9A96E' : 'rgba(255,255,255,0.3)',
                      border:'none', cursor:'pointer', transition:'all .3s', padding:0,
                    }} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Thumbnails sidebar */}
          {goldConcessions.length > 1 && (
            <div className="gold-thumbs" style={{
              position:'absolute', right:32, top:'50%', transform:'translateY(-50%)',
              display:'flex', flexDirection:'column', gap:12, zIndex:2,
            }}>
              {goldConcessions.map((r, i) => (
                <button key={r.id} onClick={() => setActiveSlide(i)} style={{
                  width:72, height:72, borderRadius:12, overflow:'hidden',
                  border:`2px solid ${i === activeSlide ? '#C9A96E' : 'transparent'}`,
                  cursor:'pointer', padding:0, transition:'border-color .3s',
                  background:'#1A1209',
                }}>
                  {r.image_url
                    ? <img src={r.image_url} alt={r.name} style={{width:'100%',height:'100%',objectFit:'cover'}} />
                    : <span style={{fontSize:'1.8rem',display:'flex',alignItems:'center',justifyContent:'center',height:'100%'}}>🚗</span>
                  }
                </button>
              ))}
            </div>
          )}

          {/* Scroll hint */}
          <div style={{
            position:'absolute', bottom:32, left:'50%', transform:'translateX(-50%)',
            display:'flex', flexDirection:'column', alignItems:'center', gap:6, zIndex:2,
            animation:'bounce 2s ease-in-out infinite',
          }}>
            <span style={{fontSize:'.7rem', color:'rgba(255,255,255,0.4)', letterSpacing:'.1em', textTransform:'uppercase'}}>Découvrir</span>
            <span style={{color:'rgba(255,255,255,0.4)', fontSize:'1.2rem'}}>↓</span>
          </div>
        </div>
      )}

      {/* ══ SEARCH BAR ══ */}
      <div style={{
        background:'var(--dark)', borderBottom:'1px solid var(--border)',
        padding:'20px 24px', position:'sticky', top:0, zIndex:50,
        backdropFilter:'blur(20px)',
      }}>
        <div style={{maxWidth:600, margin:'0 auto'}}>
          <form className="hero-search" onSubmit={handleSearch} style={{margin:0, background:'var(--surface)'}}>
            <input type="text" placeholder="Rechercher une concession…" value={searchInput} onChange={e => setSearchInput(e.target.value)} />
            <button type="submit" className="btn-search">Rechercher</button>
          </form>
        </div>
      </div>

      {/* ══ CATEGORIES ══ */}
      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Par <span className="dot">Catégorie</span></h2>
        </div>
        <div className="cat-grid">
          {CATEGORIES.map(c => (
            <button
              key={c.slug}
              className={`cat-card ${activeCategory === c.slug ? 'active' : ''}`}
              onClick={() => {
                setActiveCategory(activeCategory === c.slug ? null : c.slug)
                setTimeout(() => document.getElementById('concessions-section')?.scrollIntoView({ behavior:'smooth', block:'start' }), 300)
              }}
            >
              <img className="cat-img" src={c.img} alt={c.label} loading="lazy" />
              <span className="cat-name">{c.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ══ CONCESSIONS GRID ══ */}
      <section id="concessions-section" className="section" style={{paddingTop:0}}>
        <div className="section-header">
          <h2 className="section-title">
            {activeCategory
              ? <>{CATEGORIES.find(c=>c.slug===activeCategory)?.emoji} <span className="dot">{CATEGORIES.find(c=>c.slug===activeCategory)?.label}</span></>
              : <>Tous les <span className="dot">Concessions</span></>
            }
          </h2>
          {activeCategory && (
            <button className="section-link" onClick={() => setActiveCategory(null)}>Tout voir →</button>
          )}
        </div>
        {loading
          ? <div className="loading"><div className="spinner" />Chargement…</div>
          : concessions.length === 0
            ? <div className="empty-state"><span className="emoji">🚗</span>Aucune concession trouvée</div>
            : (() => {
                const silverList = concessions.filter(r => r.tier === 'SILVER')
                const otherList = concessions.filter(r => r.tier !== 'SILVER')
                return (
                  <>
                    {activeCategory && silverList.length > 0 && (
                      <div style={{marginBottom:28}}>
                        <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:14}}>
                          <span style={{
                            background:'rgba(201,169,110,0.1)', border:'1px solid rgba(201,169,110,0.25)',
                            borderRadius:100, padding:'4px 12px',
                            fontSize:'.68rem', fontWeight:800, letterSpacing:'.14em',
                            textTransform:'uppercase', color:'#C9A96E',
                          }}>💛 Sélection TOMOBIL DZ</span>
                        </div>
                        {silverList.map(r => (
                          <div key={r.id} onClick={() => navigate(`/concession/${r.id}`)} style={{
                            background:'var(--card)', border:'1px solid rgba(107,114,128,0.3)',
                            borderRadius:'var(--radius)', overflow:'hidden', cursor:'pointer',
                            display:'flex', marginBottom:12,
                            transition:'transform .25s, box-shadow .25s',
                          }}
                          onMouseOver={e=>e.currentTarget.style.transform='translateY(-2px)'}
                          onMouseOut={e=>e.currentTarget.style.transform='translateY(0)'}
                          >
                            <div style={{position:'relative', flexShrink:0, width:140}}>
                              {r.image_url
                                ? <img src={r.image_url} alt={r.name}
                                    style={{width:140, height:'100%', minHeight:110, objectFit:'cover', display:'block'}} />
                                : <div style={{
                                    width:140, minHeight:110, height:'100%',
                                    background: CAT_GRADIENT[(r.category||'').toLowerCase()] || CAT_GRADIENT.default,
                                    display:'flex', alignItems:'center', justifyContent:'center',
                                  }}>
                                    <span style={{fontSize:'2rem'}}>
                                      {CATEGORIES.find(c=>c.slug===(r.category||'').toLowerCase())?.emoji || '🚗'}
                                    </span>
                                  </div>
                              }
                              <span style={{
                                position:'absolute', top:10, left:10,
                                background:'rgba(0,0,0,0.55)', backdropFilter:'blur(6px)',
                                fontSize:'1rem', padding:'4px 8px', borderRadius:8,
                              }}>💛</span>
                            </div>
                            <div style={{padding:'14px 16px', flex:1, display:'flex', flexDirection:'column', justifyContent:'space-between'}}>
                              <div>
                                <div style={{fontWeight:700, fontSize:'1rem', marginBottom:4}}>{r.name}</div>
                                <div style={{fontSize:'.8rem', color:'var(--text-muted)', marginBottom:8}}>
                                  {r.category} ·{' '}
                                  <button
                                    onClick={e => { e.stopPropagation(); setMapConcession(r) }}
                                    style={{color:'var(--text-muted)',background:'none',border:'none',
                                      borderBottom:'1px dashed rgba(201,169,110,0.4)',cursor:'pointer',
                                      fontFamily:'inherit',fontSize:'inherit',padding:0}}
                                    onMouseOver={e=>e.currentTarget.style.color='#C9A96E'}
                                    onMouseOut={e=>e.currentTarget.style.color='var(--text-muted)'}
                                  >📍 {r.address}</button>
                                </div>
                                <div style={{display:'flex', alignItems:'center', gap:4, fontSize:'.82rem', color:'#C9A96E', fontWeight:700}}>
                                  ★ {Number(r.rating||0).toFixed(1)}
                                  <span style={{color:'var(--text-muted)', fontWeight:400}}>({r.review_count||0} avis)</span>
                                </div>
                              </div>
                              <div style={{marginTop:10}}>
                                <WhatsAppButton number={r.whatsapp_number} name={r.name} className="resto-wa" label="WhatsApp" />
                              </div>
                            </div>
                          </div>
                        ))}
                        {otherList.length > 0 && (
                          <div style={{height:1, background:'var(--border)', margin:'20px 0'}} />
                        )}
                      </div>
                    )}
                    <div className="concessions-grid">
                      {(activeCategory ? otherList : concessions).map(r => (
                        <ConcessionCard key={r.id} concession={r} />
                      ))}
                    </div>
                  </>
                )
              })()
        }
      </section>

      {/* ══ CTA RESTAURATEURS ══ */}
      <section style={{
        margin:'0 24px 64px',
        borderRadius:'var(--radius)',
        background:'linear-gradient(135deg, rgba(201,169,110,0.12), rgba(139,105,20,0.08))',
        border:'1px solid rgba(201,169,110,0.25)',
        padding:'40px 32px',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        flexWrap:'wrap', gap:24,
      }}>
        <div>
          <div style={{fontSize:'.7rem',fontWeight:800,letterSpacing:'.14em',textTransform:'uppercase',color:'#C9A96E',marginBottom:8}}>🚗 Vous êtes concessionnaire ?</div>
          <h3 style={{fontFamily:'Bebas Neue',fontSize:'2rem',letterSpacing:'.06em',marginBottom:6}}>Rejoignez TOMOBIL DZ</h3>
          <p style={{color:'var(--text-muted)',fontSize:'.88rem',maxWidth:420,lineHeight:1.6}}>
            Des milliers d'Algérois cherchent leur prochain véhicule chaque jour. Inscrivez votre concession et soyez visible dès aujourd'hui.
          </p>
        </div>
        <button
          onClick={() => navigate('/concessionnaires')}
          style={{
            background:'linear-gradient(135deg,#E8E0D0,#C9A96E)',
            color:'#000', border:'none', borderRadius:'var(--radius-sm)',
            padding:'14px 32px', fontWeight:800, fontSize:'1rem',
            cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap',
          }}
          onMouseOver={e=>{e.currentTarget.style.opacity='.9';e.currentTarget.style.transform='translateY(-1px)'}}
          onMouseOut={e=>{e.currentTarget.style.opacity='1';e.currentTarget.style.transform='translateY(0)'}}
        >Voir nos offres →</button>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-logo">TOMOBIL <span>DZ</span></div>
        <div className="footer-sub">Les meilleures concessions automobiles d'Alger</div>
        <div className="footer-links">
          <a href="#" onClick={e=>{e.preventDefault();navigate('/concessionnaires')}}>Espace Concessionnaires</a>
          <a href="#" onClick={e=>{e.preventDefault();navigate('/dashboard')}}>Mon espace</a>
          <a href="#" onClick={e=>{e.preventDefault();navigate('/admin')}} style={{color:'rgba(245,245,245,0.25)',fontSize:'.75rem'}}>Admin</a>
        </div>
        <div className="footer-copy">© 2026 TOMOBIL DZ — Tous droits réservés</div>
      </footer>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50% { transform: translateX(-50%) translateY(8px); }
        }
      `}</style>

      {mapConcession && <MapModal concession={mapConcession} onClose={() => setMapConcession(null)} />}
    </div>
  )
}
