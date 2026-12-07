
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../api'

const emptyProfile = {
  business_name: '',
  phone_number: '',
  bio: '',
  service_areas: '',
  years_experience: '',
  service_categories: [],
}

function ProviderDashboard() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(emptyProfile)
  const [categories, setCategories] = useState([])
  const [hasProfile, setHasProfile] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function loadDashboard() {
    setLoading(true)
    setError('')

    try {
      const categoryData = await apiRequest('/services/categories/')
      setCategories(
        Array.isArray(categoryData)
          ? categoryData
          : categoryData.results || []
      )

      try {
        const profileData = await apiRequest('/providers/profile/')

        setProfile({
          business_name: profileData.business_name || '',
          phone_number: profileData.phone_number || '',
          bio: profileData.bio || '',
          service_areas: profileData.service_areas || '',
          years_experience: profileData.years_experience ?? '',
          service_categories: (profileData.services || []).map(
            (service) => service.category
          ),
        })

        setHasProfile(true)
      } catch (profileError) {
        if (profileError.status === 404) {
          setProfile(emptyProfile)
          setHasProfile(false)
        } else {
          throw profileError
        }
      }
    } catch (err) {
      setError(err.message || 'Unable to load your provider dashboard.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setProfile((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function handleCategoryChange(categoryId) {
    setProfile((current) => {
      const selected = current.service_categories
      const alreadySelected = selected.includes(categoryId)

      return {
        ...current,
        service_categories: alreadySelected
          ? selected.filter((id) => id !== categoryId)
          : [...selected, categoryId],
      }
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setSaving(true)

    const payload = {
      ...profile,
      years_experience:
        profile.years_experience === ''
          ? null
          : Number(profile.years_experience),
      service_categories: profile.service_categories,
    }

    try {
      const result = await apiRequest('/providers/profile/', {
        method: hasProfile ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
      })

      setHasProfile(true)
      setMessage('Your professional profile has been saved.')

      setProfile({
        business_name: result.business_name || '',
        phone_number: result.phone_number || '',
        bio: result.bio || '',
        service_areas: result.service_areas || '',
        years_experience: result.years_experience ?? '',
        service_categories: (result.services || []).map(
          (service) => service.category
        ),
      })
    } catch (err) {
      setError(err.message || 'Unable to save your profile.')
    } finally {
      setSaving(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('userRole')
    navigate('/provider/login')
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
              Provider Account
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
        <section className="dashboard-welcome mb-4">
          <span className="text-success fw-semibold">PROVIDER DASHBOARD</span>
          <h1 className="mt-2">Manage your services</h1>
          <p className="text-muted">
            Build your professional profile and connect with customers in Kutus.
          </p>
        </section>

        {loading && (
          <p className="text-muted">Loading your provider information...</p>
        )}

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {!loading && (
          <>
            <section className="dashboard-panel mb-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <h2 className="section-heading mb-1">
                    Professional profile
                  </h2>
                  <p className="text-muted mb-0">
                    Provide accurate details so customers can understand your services.
                  </p>
                </div>

                <span className={`badge ${hasProfile ? 'text-bg-success' : 'text-bg-warning'}`}>
                  {hasProfile ? 'Profile created' : 'Profile not created'}
                </span>
              </div>

              {message && (
                <div className="alert alert-success">{message}</div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Business or professional name</label>
                    <input
                      type="text"
                      name="business_name"
                      className="form-control"
                      value={profile.business_name}
                      onChange={handleChange}
                      placeholder="e.g. Kamau Plumbing Services"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Phone number</label>
                    <input
                      type="tel"
                      name="phone_number"
                      className="form-control"
                      value={profile.phone_number}
                      onChange={handleChange}
                      placeholder="e.g. 07XXXXXXXX"
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">About your services</label>
                    <textarea
                      name="bio"
                      className="form-control"
                      rows="3"
                      value={profile.bio}
                      onChange={handleChange}
                      placeholder="Describe your skills and the services you provide."
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Service areas</label>
                    <input
                      type="text"
                      name="service_areas"
                      className="form-control"
                      value={profile.service_areas}
                      onChange={handleChange}
                      placeholder="e.g. Kutus, Kerugoya"
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Years of experience</label>
                    <input
                      type="number"
                      name="years_experience"
                      className="form-control"
                      min="0"
                      value={profile.years_experience}
                      onChange={handleChange}
                      placeholder="e.g. 5"
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold">
                      Services you offer
                    </label>

                    <p className="text-muted small">
                      Select all the categories that apply to your work.
                    </p>

                    <div className="row g-2">
                      {categories.map((category) => (
                        <div className="col-md-4" key={category.id}>
                          <label className="border rounded p-3 d-flex align-items-center gap-2 h-100">
                            <input
                              type="checkbox"
                              className="form-check-input mt-0"
                              checked={profile.service_categories.includes(category.id)}
                              onChange={() => handleCategoryChange(category.id)}
                            />
                            <span>{category.name}</span>
                          </label>
                        </div>
                      ))}
                    </div>

                    {categories.length === 0 && (
                      <p className="text-muted">
                        No active service categories are available yet.
                      </p>
                    )}
                  </div>

                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-success"
                      disabled={saving || categories.length === 0}
                    >
                      {saving
                        ? 'Saving profile...'
                        : hasProfile
                          ? 'Update profile'
                          : 'Create profile'}
                    </button>
                  </div>
                </div>
              </form>
            </section>

            <section className="dashboard-panel mb-4">
              <h2 className="section-heading">Incoming service requests</h2>
              <p className="text-muted mb-0">
                Customer requests will appear here once the service-request API is implemented.
              </p>
              <div className="empty-dashboard-state mt-3">
                <i className="bi bi-inbox"></i>
                <p>Incoming requests are not connected yet.</p>
              </div>
            </section>

            <section className="dashboard-panel">
              <h2 className="section-heading">Listing status</h2>
              <p className="text-muted">
                Creating your profile does not automatically publish your listing.
                Provider payment and administrator approval will be handled in a
                separate milestone.
              </p>
              <span className="badge text-bg-secondary">
                Listing activation not yet connected
              </span>
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default ProviderDashboard
