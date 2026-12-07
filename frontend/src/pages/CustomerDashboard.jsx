
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../api'

const categoryIcons = {
  plumbing: 'bi-droplet',
  'electrical services': 'bi-lightning-charge',
  cleaning: 'bi-stars',
}

function CustomerDashboard() {
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadCategories() {
    setLoading(true)
    setError('')

    try {
      const data = await apiRequest('/services/categories/')
      setCategories(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(err.message || 'Unable to load service categories.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  function handleLogout() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('userRole')
    navigate('/customer/login')
  }

  return (
    <div className="dashboard-page">
      <nav className="navbar navbar-expand-lg bg-white border-bottom">
        <div className="container">
          <Link to="/" className="navbar-brand fw-bold dashboard-brand">
            <i className="bi bi-tools me-2"></i>
            Contraktor
          </Link>

          <div className="d-flex align-items-center gap-3">
            <span className="text-muted d-none d-md-inline">
              Customer Account
            </span>
            <button
              className="btn btn-outline-success btn-sm"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="container py-5">
        <section className="dashboard-welcome mb-5">
          <span className="text-success fw-semibold">CUSTOMER DASHBOARD</span>
          <h1 className="mt-2">Welcome to Contraktor</h1>
          <p className="text-muted">
            Find local professionals for your service needs in Kutus.
          </p>
        </section>

        <section className="row g-3 mb-5">
          <div className="col-md-4">
            <div className="dashboard-stat">
              <i className="bi bi-search"></i>
              <div>
                <h5>Find a service</h5>
                <p>Explore available service categories.</p>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="dashboard-stat">
              <i className="bi bi-clipboard-check"></i>
              <div>
                <h5>My requests</h5>
                <p>Your service request history will appear here.</p>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="dashboard-stat">
              <i className="bi bi-person-circle"></i>
              <div>
                <h5>My account</h5>
                <p>Manage your account information.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-5">
          <h2 className="section-heading">Explore services</h2>
          <p className="text-muted mb-3">
            Choose the type of professional you need.
          </p>

          {loading && (
            <p className="text-muted">Loading service categories...</p>
          )}

          {error && (
            <div className="alert alert-danger">
              {error}
              <button
                className="btn btn-sm btn-outline-danger ms-3"
                onClick={loadCategories}
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && categories.length === 0 && (
            <div className="alert alert-info">
              No active service categories are available yet.
            </div>
          )}

          <div className="row g-4">
            {categories.map((category) => {
              const icon =
                categoryIcons[category.name.toLowerCase()] || 'bi-tools'

              return (
                <div className="col-md-4" key={category.id}>
                  <div className="category-dashboard-card h-100">
                    <div className="category-dashboard-icon">
                      <i className={`bi ${icon}`}></i>
                    </div>

                    <h4>{category.name}</h4>

                    <p className="text-muted">
                      {category.description || 'Explore this service category.'}
                    </p>

                    <button
                      className="btn btn-outline-success"
                      onClick={() =>
                        navigate(
                          `/customer/services?category=${encodeURIComponent(category.slug)}`
                        )
                      }
                    >
                      Find providers
                      <i className="bi bi-arrow-right ms-2"></i>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="dashboard-panel">
          <h2 className="section-heading">My recent requests</h2>
          <p className="text-muted mb-3">
            Your submitted service requests will appear here once the request
            workflow is connected.
          </p>

          <div className="empty-dashboard-state">
            <i className="bi bi-clipboard2"></i>
            <p>Service request history is not connected yet.</p>
          </div>
        </section>
      </main>
    </div>
  )
}

export default CustomerDashboard
