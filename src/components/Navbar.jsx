import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <nav className={`nav ${scrolled ? 'scrolled' : ''}`} style={{
      background: scrolled ? 'rgba(26,18,9,0.95)' : 'linear-gradient(to bottom, rgba(26,18,9,0.85), transparent)',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(255,255,255,0.07)' : 'none',
      justifyContent: 'center',
    }}>
      <Link to="/" className="nav-logo" style={{
        fontFamily:'Bebas Neue',
        fontSize:'clamp(1.6rem, 4vw, 2.2rem)',
        letterSpacing:'.12em',
      }}>TOMOBIL <span>DZ</span></Link>
    </nav>
  )
}
