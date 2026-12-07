import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    setMenuOpen(false)
    navigate('/')
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-cvsu-green shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link to="/" onClick={closeMenu} className="flex items-center gap-2">
            <span className="text-cvsu-gold font-bold text-xl tracking-wide">
              CVSU Lost &amp; Found
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <Link to="/" className="text-white hover:text-cvsu-gold transition-colors font-medium">Home</Link>
                <Link to="/post" className="text-white hover:text-cvsu-gold transition-colors font-medium">Post Item</Link>
                <Link to="/my-posts" className="text-white hover:text-cvsu-gold transition-colors font-medium">My Posts</Link>
                {isAdmin() && (
                  <Link to="/admin" className="text-white hover:text-cvsu-gold transition-colors font-medium">Admin</Link>
                )}
                <span className="text-white/60 text-sm">Hi, {user.name || user.email}</span>
                <button
                  onClick={handleLogout}
                  className="bg-cvsu-gold text-cvsu-green font-semibold px-4 py-1.5 rounded-md hover:bg-yellow-400 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-white hover:text-cvsu-gold transition-colors font-medium">Login</Link>
                <Link
                  to="/register"
                  className="bg-cvsu-gold text-cvsu-green font-semibold px-4 py-1.5 rounded-md hover:bg-yellow-400 transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(o => !o)}
            className="md:hidden text-white focus:outline-none"
            aria-label="Toggle menu"
          >
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-cvsu-green border-t border-green-700 px-4 pb-4 flex flex-col gap-3">
          {user ? (
            <>
              <span className="text-white/60 text-sm pt-2">Hi, {user.name || user.email}</span>
              <Link to="/" onClick={closeMenu} className="text-white hover:text-cvsu-gold font-medium">Home</Link>
              <Link to="/post" onClick={closeMenu} className="text-white hover:text-cvsu-gold font-medium">Post Item</Link>
              <Link to="/my-posts" onClick={closeMenu} className="text-white hover:text-cvsu-gold font-medium">My Posts</Link>
              {isAdmin() && (
                <Link to="/admin" onClick={closeMenu} className="text-white hover:text-cvsu-gold font-medium">Admin</Link>
              )}
              <button
                onClick={handleLogout}
                className="bg-cvsu-gold text-cvsu-green font-semibold px-4 py-2 rounded-md hover:bg-yellow-400 transition-colors w-full text-left"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu} className="text-white hover:text-cvsu-gold font-medium">Login</Link>
              <Link to="/register" onClick={closeMenu} className="text-white hover:text-cvsu-gold font-medium">Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
