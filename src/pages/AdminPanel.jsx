import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { supabase } from '../lib/supabase.js'

const EMPTY_FORM = {
  name: '', category: 'Berline', address: '', phone: '',
  whatsapp_number: '', instagram: '', image_url: '',
  description: '', tier: 'FREE', is_listed: false,
  rating: '', review_count: '',
}

const EMPTY_REVIEW_FORM = { concession_id: '', author_name: '', rating: 5, comment: '' }

const CATEGORIES = ['SUV','Berline','Coupe','Citadine','Sportive','Electrique','Cabriolet','Pickup','4x4','Utilitaire','Prestige']
const TIERS = ['FREE','BRONZE','SILVER','GOLD']

// Liste blanche : seuls ces emails peuvent accéder au panel admin, même avec un compte Supabase valide
const ADMIN_EMAILS = ['karim.b@big4pm.com']

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setLoading(false); setError('Email ou mot de passe incorrect.'); return }
    if (!ADMIN_EMAILS.includes(data.user?.email)) {
      await supabase.auth.signOut()
      setLoading(false)
      setError("Cet accès est réservé à l'équipe TOMOBIL DZ.")
      return
    }
    setLoading(false)
    onLogin()
  }

  return (
    <div className="page-enter light-theme">
      <Navbar />
      <div style={{
        minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
        padding:'104px 24px 24px', background:'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(201,169,110,0.08) 0%, transparent 70%), var(--black)',
      }}>
        <div style={{width:'100%',maxWidth:420}}>
          <div style={{textAlign:'center',marginBottom:40}}>
            <h1 style={{fontFamily:'Bebas Neue',fontSize:'2.4rem',letterSpacing:'.06em',marginBottom:8,color:'var(--text)'}}>
              Panel Admin
            </h1>
            <p style={{color:'var(--text-muted)',fontSize:'.9rem'}}>
              Accès réservé à l'équipe TOMOBIL DZ
            </p>
          </div>

          <form onSubmit={handleLogin} style={{
            background:'var(--card)', border:'1px solid var(--border)',
            borderRadius:'var(--radius)', padding:32,
          }}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                placeholder="admin@tomobildz.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <input
                className="form-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div style={{
                background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)',
                borderRadius:8, padding:'10px 14px', fontSize:'.85rem', color:'#EF4444', marginBottom:16,
              }}>{error}</div>
            )}

            <button type="submit" className="btn-submit" disabled={loading} style={{marginTop:8}}>
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

function AdminPanelInner() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('concessions')
  const [concessions, setConcessions] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // null | 'add' | 'edit'
  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState(null)
  const [toast, setToast] = useState(null)
  const [search, setSearch] = useState('')
  const [filterTier, setFilterTier] = useState('')
  const [mapsUrl, setMapsUrl] = useState('')
  const [mapsExtracted, setMapsExtracted] = useState(null)
  const [reviewForm, setReviewForm] = useState(EMPTY_REVIEW_FORM)

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function loadConcessions() {
    setLoading(true)
    let q = supabase.from('concessions').select('*').order('created_at', { ascending: false })
    const { data } = await q
    setConcessions(data || [])
    setLoading(false)
  }

  async function loadReviews() {
    const { data } = await supabase.from('reviews').select('*, concessions(name)').order('created_at', { ascending: false }).limit(50)
    setReviews(data || [])
  }

  useEffect(() => { loadConcessions(); loadReviews() }, [])

  async function saveConcession() {
    const payload = {
      ...form,
      is_listed: Boolean(form.is_listed),
      rating: form.rating === '' ? 0 : Number(form.rating),
      review_count: form.review_count === '' ? 0 : Number(form.review_count),
    }
    if (editId) {
      const { error } = await supabase.from('concessions').update(payload).eq('id', editId)
      if (error) { showToast('Erreur', 'error'); return }
      showToast('Concession mis à jour ✓')
    } else {
      const { error } = await supabase.from('concessions').insert(payload)
      if (error) { showToast('Erreur', 'error'); return }
      showToast('Concession ajouté ✓')
    }
    setModal(null); setForm(EMPTY_FORM); setEditId(null)
    loadConcessions()
  }

  async function deleteConcession(id) {
    if (!confirm('Supprimer ce concession ?')) return
    await supabase.from('concessions').delete().eq('id', id)
    showToast('Supprimé')
    loadConcessions()
  }

  async function moderateReview(id, status) {
    await supabase.from('reviews').update({ status }).eq('id', id)
    showToast(status === 'approved' ? 'Avis approuvé ✓' : 'Avis rejeté')
    loadReviews()
  }

  async function saveReview() {
    if (!reviewForm.concession_id || !reviewForm.author_name.trim() || !reviewForm.comment.trim()) {
      showToast('Concession, auteur et commentaire requis', 'error'); return
    }
    const { error } = await supabase.from('reviews').insert({
      concession_id: reviewForm.concession_id,
      author_name: reviewForm.author_name.trim(),
      rating: Number(reviewForm.rating),
      comment: reviewForm.comment.trim(),
      status: 'approved',
    })
    if (error) {
      showToast(error.code === '23505' ? 'Cet avis existe déjà pour ce concession' : 'Erreur', 'error')
      return
    }
    showToast('Avis ajouté ✓')
    setModal(null); setReviewForm(EMPTY_REVIEW_FORM)
    loadReviews()
  }

  function openEdit(r) {
    setForm({ ...EMPTY_FORM, ...r })
    setEditId(r.id)
    setModal('edit')
  }

  function extractFromMapsUrl(url) {
    const result = { name: '', image_url: '' }
    if (!url?.trim()) return null
    try {
      const nameMatch = url.match(/\/maps\/place\/([^/@?+]+)/)
      if (nameMatch) {
        result.name = decodeURIComponent(nameMatch[1].replace(/\+/g, ' ')).trim()
      }
      const decoded = decodeURIComponent(url)
      const lh3Match = decoded.match(/https:\/\/lh3\.googleusercontent\.com\/[^\s"'&<>]+/)
      if (lh3Match) {
        result.image_url = lh3Match[0].replace(/=w\d+.*$/, '') + '=w800-h600-k-no'
      }
    } catch {}
    return (result.name || result.image_url) ? result : null
  }

  function handleMapsImport() {
    const extracted = extractFromMapsUrl(mapsUrl)
    if (!extracted) { showToast('URL non reconnue', 'error'); return }
    setMapsExtracted(extracted)
    setForm(f => ({
      ...f,
      ...(extracted.name ? { name: extracted.name } : {}),
      ...(extracted.image_url ? { image_url: extracted.image_url } : {}),
    }))
    showToast('Données extraites ✓')
  }

  const filtered = concessions.filter(r => {
    const matchSearch = r.name?.toLowerCase().includes(search.toLowerCase())
    const matchTier = !filterTier || r.tier === filterTier
    return matchSearch && matchTier
  })

  return (
    <div className="page-enter light-theme">
      <Navbar />
      <div className="admin-wrap">
        <div className="admin-header">
          <h1 className="admin-title">Panel <span>Admin</span></h1>
          <p style={{color:'var(--text-muted)',fontSize:'.9rem',marginTop:4}}>Gestion TOMOBIL DZ — {concessions.length} concessions</p>
        </div>

        {/* METRICS */}
        <div className="metrics-grid">
          <div className="metric-card"><div className="metric-label">Total</div><div className="metric-value">{concessions.length}</div><div className="metric-sub">concessions</div></div>
          <div className="metric-card"><div className="metric-label">Gold</div><div className="metric-value" style={{color:'#C9A96E'}}>{concessions.filter(r=>r.tier==='GOLD').length}</div><div className="metric-sub">partenaires</div></div>
          <div className="metric-card"><div className="metric-label">Silver</div><div className="metric-value" style={{color:'#6B7280'}}>{concessions.filter(r=>r.tier==='SILVER').length}</div><div className="metric-sub">partenaires</div></div>
          <div className="metric-card"><div className="metric-label">Bronze</div><div className="metric-value" style={{color:'#8B6914'}}>{concessions.filter(r=>r.tier==='BRONZE').length}</div><div className="metric-sub">partenaires</div></div>
          <div className="metric-card"><div className="metric-label">Avis</div><div className="metric-value">{reviews.filter(r=>r.status==='pending').length}</div><div className="metric-sub">en attente</div></div>
        </div>

        {/* TABS */}
        <div className="admin-tabs">
          <button className={`tab-btn ${tab==='concessions'?'active':''}`} onClick={()=>setTab('concessions')}>Concessions</button>
          <button className={`tab-btn ${tab==='reviews'?'active':''}`} onClick={()=>setTab('reviews')}>
            Avis {reviews.filter(r=>r.status==='pending').length > 0 && <span style={{color:'var(--gold)',marginLeft:4}}>({reviews.filter(r=>r.status==='pending').length})</span>}
          </button>
        </div>

        {tab === 'concessions' && (
          <>
            <div style={{display:'flex',gap:12,marginBottom:20,flexWrap:'wrap'}}>
              <input
                className="form-input" style={{maxWidth:280,flex:1}}
                placeholder="Rechercher un concession…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <select className="form-input" style={{maxWidth:160}} value={filterTier} onChange={e => setFilterTier(e.target.value)}>
                <option value="">Tous les tiers</option>
                {TIERS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <button className="btn-gold" onClick={() => { setForm(EMPTY_FORM); setEditId(null); setMapsUrl(''); setMapsExtracted(null); setModal('add') }}>
                + Ajouter
              </button>
            </div>
            {loading
              ? <div className="loading"><div className="spinner" />Chargement…</div>
              : <div style={{overflowX:'auto'}}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Catégorie</th>
                      <th>Tier</th>
                      <th>Statut</th>
                      <th>Note</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(r => (
                      <tr key={r.id}>
                        <td style={{fontWeight:600}}>{r.name}</td>
                        <td style={{color:'var(--text-muted)'}}>{r.category}</td>
                        <td>
                          <span style={{
                            padding:'3px 8px', borderRadius:6, fontSize:'.7rem', fontWeight:800,
                            background: r.tier==='GOLD' ? 'rgba(201,169,110,0.15)' : r.tier==='SILVER' ? 'rgba(107,114,128,0.15)' : r.tier==='BRONZE' ? 'rgba(139,105,20,0.15)' : 'rgba(255,255,255,0.05)',
                            color: r.tier==='GOLD' ? '#C9A96E' : r.tier==='SILVER' ? '#6B7280' : r.tier==='BRONZE' ? '#8B6914' : 'var(--text-dim)',
                          }}>{r.tier}</span>
                        </td>
                        <td>
                          <span className={`status-dot ${r.is_listed ? 'active' : 'inactive'}`} />
                          {r.is_listed ? 'Actif' : 'Masqué'}
                        </td>
                        <td style={{color:'#C9A96E'}}>★ {Number(r.rating||0).toFixed(1)}</td>
                        <td>
                          <div className="action-btns">
                            <button className="btn-sm btn-edit" onClick={() => openEdit(r)}>Éditer</button>
                            <button className="btn-sm btn-delete" onClick={() => deleteConcession(r.id)}>Suppr.</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && <div className="empty-state"><span className="emoji">🍴</span>Aucun concession</div>}
              </div>
            }
          </>
        )}

        {tab === 'reviews' && (
          <div style={{overflowX:'auto'}}>
            <div style={{display:'flex',justifyContent:'flex-end',marginBottom:12}}>
              <button className="btn-gold" onClick={() => { setReviewForm(EMPTY_REVIEW_FORM); setModal('add-review') }}>
                + Ajouter un avis
              </button>
            </div>
            <table className="admin-table">
              <thead>
                <tr><th>Concession</th><th>Auteur</th><th>Note</th><th>Commentaire</th><th>Statut</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {reviews.map(rv => (
                  <tr key={rv.id}>
                    <td style={{fontWeight:600}}>{rv.concessions?.name || '—'}</td>
                    <td>{rv.author_name}</td>
                    <td style={{color:'#C9A96E'}}>{'★'.repeat(rv.rating)}</td>
                    <td style={{color:'var(--text-muted)',maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{rv.comment}</td>
                    <td>
                      <span className={`status-dot ${rv.status==='approved'?'active':rv.status==='pending'?'pending':'inactive'}`} />
                      {rv.status}
                    </td>
                    <td>
                      {rv.status === 'pending' && (
                        <div className="action-btns">
                          <button className="btn-sm btn-approve" onClick={() => moderateReview(rv.id, 'approved')}>Approuver</button>
                          <button className="btn-sm btn-reject" onClick={() => moderateReview(rv.id, 'rejected')}>Rejeter</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {reviews.length === 0 && <div className="empty-state"><span className="emoji">💬</span>Aucun avis</div>}
          </div>
        )}
      </div>

      {/* MODAL ADD/EDIT */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-title">{modal === 'add' ? 'Ajouter un concession' : 'Modifier le concession'}</div>
            {modal === 'add' && (
              <div style={{
                background:'rgba(201,169,110,0.06)', border:'1px solid rgba(201,169,110,0.22)',
                borderRadius:10, padding:16, marginBottom:8,
              }}>
                <div style={{fontSize:'.72rem', fontWeight:800, letterSpacing:'.1em', textTransform:'uppercase', color:'#C9A96E', marginBottom:10}}>
                  📍 Importer depuis Google Maps
                </div>
                <div style={{display:'flex', gap:8}}>
                  <input
                    className="form-input"
                    placeholder="Coller l'URL Google Maps…"
                    value={mapsUrl}
                    onChange={e => setMapsUrl(e.target.value)}
                    style={{flex:1, fontSize:'.85rem'}}
                  />
                  <button onClick={handleMapsImport} style={{
                    padding:'10px 14px', borderRadius:8,
                    background:'linear-gradient(135deg, #C9A96E, #8B6914)',
                    color:'#000', border:'none', fontWeight:800, cursor:'pointer',
                    fontFamily:'inherit', whiteSpace:'nowrap', fontSize:'.85rem',
                  }}>Extraire</button>
                </div>
                {mapsExtracted?.image_url && (
                  <div style={{marginTop:12, display:'flex', alignItems:'center', gap:12}}>
                    <img src={mapsExtracted.image_url} alt="aperçu"
                      style={{width:100, height:72, objectFit:'cover', borderRadius:8, flexShrink:0}} />
                    <div style={{fontSize:'.8rem', color:'var(--text-muted)', lineHeight:1.5}}>
                      ✅ Photo extraite<br />
                      {mapsExtracted.name && (
                        <span style={{color:'var(--text)', fontWeight:600}}>📝 {mapsExtracted.name}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            <div style={{display:'grid',gap:12}}>
              {[
                ['name','Nom *','text'],
                ['address','Adresse','text'],
                ['phone','Téléphone','text'],
                ['whatsapp_number','Numéro WhatsApp','text'],
                ['instagram','Instagram','text'],
                ['image_url','URL Image','text'],
                ['description','Description','textarea'],
              ].map(([key,label,type]) => (
                <div key={key} className="form-group" style={{margin:0}}>
                  <label className="form-label">{label}</label>
                  {type === 'textarea'
                    ? <textarea className="form-input form-textarea" style={{minHeight:60}} value={form[key]||''} onChange={e => setForm(f=>({...f,[key]:e.target.value}))} />
                    : <input className="form-input" type="text" value={form[key]||''} onChange={e => setForm(f=>({...f,[key]:e.target.value}))} />
                  }
                </div>
              ))}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group" style={{margin:0}}>
                  <label className="form-label">Note Google (ex: 4.8)</label>
                  <input className="form-input" type="number" min="0" max="5" step="0.1"
                    value={form.rating} onChange={e => setForm(f=>({...f,rating:e.target.value}))} />
                </div>
                <div className="form-group" style={{margin:0}}>
                  <label className="form-label">Nb avis Google</label>
                  <input className="form-input" type="number" min="0" step="1"
                    value={form.review_count} onChange={e => setForm(f=>({...f,review_count:e.target.value}))} />
                </div>
              </div>
              <div className="form-group" style={{margin:0}}>
                <label className="form-label">Catégorie</label>
                <select className="form-input" value={form.category} onChange={e => setForm(f=>({...f,category:e.target.value}))}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group" style={{margin:0}}>
                <label className="form-label">Tier</label>
                <select className="form-input" value={form.tier} onChange={e => setForm(f=>({...f,tier:e.target.value}))}>
                  {TIERS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <label style={{display:'flex',alignItems:'center',gap:10,cursor:'pointer',fontSize:'.88rem'}}>
                <input type="checkbox" checked={!!form.is_listed} onChange={e => setForm(f=>({...f,is_listed:e.target.checked}))} />
                Visible sur le site
              </label>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setModal(null)}>Annuler</button>
              <button className="btn-gold" onClick={saveConcession}>{modal === 'add' ? 'Ajouter' : 'Enregistrer'}</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL — AJOUTER UN AVIS */}
      {modal === 'add-review' && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-title">Ajouter un avis</div>
            <div style={{display:'grid',gap:12}}>
              <div className="form-group" style={{margin:0}}>
                <label className="form-label">Concession *</label>
                <select className="form-input" value={reviewForm.concession_id}
                  onChange={e => setReviewForm(f=>({...f,concession_id:e.target.value}))}>
                  <option value="">— Choisir —</option>
                  {concessions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div className="form-group" style={{margin:0}}>
                <label className="form-label">Auteur *</label>
                <input className="form-input" type="text" value={reviewForm.author_name}
                  onChange={e => setReviewForm(f=>({...f,author_name:e.target.value}))} />
              </div>
              <div className="form-group" style={{margin:0}}>
                <label className="form-label">Note</label>
                <select className="form-input" value={reviewForm.rating}
                  onChange={e => setReviewForm(f=>({...f,rating:e.target.value}))}>
                  <option value="5">5 ★</option>
                  <option value="4">4 ★</option>
                  <option value="3">3 ★</option>
                  <option value="2">2 ★</option>
                  <option value="1">1 ★</option>
                </select>
              </div>
              <div className="form-group" style={{margin:0}}>
                <label className="form-label">Commentaire *</label>
                <textarea className="form-input form-textarea" style={{minHeight:90}}
                  value={reviewForm.comment} onChange={e => setReviewForm(f=>({...f,comment:e.target.value}))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setModal(null)}>Annuler</button>
              <button className="btn-gold" onClick={saveReview}>Ajouter</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  )
}

// ── GATE: protège le panel admin par authentification + liste blanche d'emails ──
export default function AdminPanel() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session && ADMIN_EMAILS.includes(session.user?.email) ? session : null)
      setChecking(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session && ADMIN_EMAILS.includes(session.user?.email) ? session : null)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (checking) return null
  if (!session) return <AdminLogin onLogin={() => {}} />
  return <AdminPanelInner />
}
