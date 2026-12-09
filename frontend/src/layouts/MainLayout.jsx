
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { apiRequest } from '../api'

function MainLayout() {
  const navigate = useNavigate()
  const userRole = localStorage.getItem('userRole')

  const isCustomer = userRole === 'CUSTOMER'

  const dashboardPath = isCustomer
    ? '/customer/dashboard'
    : '/provider/dashboard'

  const profilePath = isCustomer
    ? '/customer/profile'
    : '/provider/profile'

  const [profile, setProfile] = useState(null)

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await apiRequest('/auth/me/')
        setProfile(data)
      } catch (error) {
        console.error('Unable to load account profile:', error)
      }
    }

    loadProfile()
  }, [])

  const handleLogout = async () => {
    const accessToken = localStorage.getItem('accessToken')
    const refreshToken = localStorage.getItem('refreshToken')

    try {
      await fetch('/api/auth/logout/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ refresh: refreshToken }),
      })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('userRole')
      navigate('/', { replace: true })
    }
  }

  const navClass = ({ isActive }) =>
    `nav-link ${isActive ? 'active' : ''}`

  const initials =
    `${profile?.first_name?.charAt(0) || ''}${profile?.last_name?.charAt(0) || ''}`.toUpperCase() ||
    (isCustomer ? 'C' : 'P')

  return (
    <div className="main-layout">

      <nav className="navbar navbar-expand-lg main-navbar">
        <div className="container">

          <Link
            className="navbar-brand d-inline-flex align-items-center"
            to={dashboardPath}
            aria-label="Contraktor dashboard"
          >
           <img
  src="/contraktor-logo.png"
  alt="Contraktor"
  style={{ width: '190px', height: 'auto' }}
/>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNavbar"
            aria-controls="mainNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="mainNavbar">

            <ul className="navbar-nav me-auto mb-2 mb-lg-0">

              <li className="nav-item">
                <NavLink to={dashboardPath} className={navClass}>
                  Dashboard
                </NavLink>
              </li>

              {isCustomer ? (
                <>
                  <li className="nav-item">
                    <NavLink
                      to="/customer/services"
                      className={navClass}
                    >
                      Find Services
                    </NavLink>
                  </li>

                  <li className="nav-item">
                    <NavLink
                      to="/customer/requests"
                      className={navClass}
                    >
                      My Requests
                    </NavLink>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item">
                    <NavLink
                      to="/provider/requests"
                      className={navClass}
                    >
                      Customer Requests
                    </NavLink>
                  </li>
                </>
              )}

            </ul>

            <div className="d-flex align-items-center gap-3 mt-3 mt-lg-0">

              <span className="account-label">
                {isCustomer ? 'Customer Account' : 'Service Provider'}
              </span>

              <NavLink
                to={profilePath}
                className={({ isActive }) =>
                  `d-flex align-items-center gap-2 text-decoration-none ${
                    isActive ? 'text-success' : 'text-dark'
                  }`
                }
                title="View and edit your profile"
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    background: '#edf1f5',
                    border: '1px solid #dee2e6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#26364a',
                    fontSize: '14px',
                    fontWeight: '600',
                    flexShrink: 0,
                  }}
                >
                  {profile?.profile_picture ? (
                    <img
                      src={profile.profile_picture}
                      alt="Profile"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  ) : (
                    initials
                  )}
                </div>

                <span className="fw-medium">Profile</span>
              </NavLink>

              <button
                className="btn btn-outline-secondary btn-sm px-3"
                onClick={handleLogout}
              >
                Logout
              </button>

            </div>

          </div>
        </div>
      </nav>

      <main className="container py-4 flex-grow-1">
        <Outlet />
      </main>

      <footer className="main-footer">
        <div className="container text-center py-3">
          <p className="mb-0">
            © {new Date().getFullYear()} Contraktor.
            Connecting customers with trusted local service providers.
          </p>
        </div>
      </footer>

    </div>
  )
}

export default MainLayout
