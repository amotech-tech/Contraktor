
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../../api'

function ProviderDashboard() {
  const [requests, setRequests] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    setLoading(true)
    setError('')

    const [requestsResult, profileResult] = await Promise.allSettled([
      apiRequest('/requests/'),
      apiRequest('/auth/me/'),
    ])

    if (requestsResult.status === 'fulfilled') {
      const data = requestsResult.value
      setRequests(Array.isArray(data) ? data : data.results || [])
    } else {
      setError(
        requestsResult.reason?.message ||
          'Unable to load customer requests.'
      )
    }

    if (profileResult.status === 'fulfilled') {
      setProfile(profileResult.value)
    }

    setLoading(false)
  }

  const pendingCount = requests.filter(
    (request) => request.status === 'PENDING'
  ).length

  const activeCount = requests.filter(
    (request) =>
      request.status === 'ACCEPTED' ||
      request.status === 'IN_PROGRESS'
  ).length

  const completedCount = requests.filter(
    (request) => request.status === 'COMPLETED'
  ).length

  const initials =
    `${profile?.first_name?.charAt(0) || ''}${profile?.last_name?.charAt(0) || ''}`
      .toUpperCase() || 'P'

  return (
    <div className="container py-4" style={{ maxWidth: '1150px' }}>

      {/* Dashboard introduction */}
      <section className="card border-0 shadow-sm mb-5 overflow-hidden">
        <div className="row g-0 align-items-center">

          <div className="col-md-8">
            <div className="card-body p-4 p-lg-5">
              <p className="text-success fw-semibold small mb-2">
                PROVIDER DASHBOARD
              </p>

              <h1 className="fw-bold mb-3">
                Manage your service business.
              </h1>

              <p className="text-muted mb-4">
                Keep your business information up to date, manage
                customer requests and stay informed about your work.
              </p>

              <div className="d-flex flex-wrap gap-2">
                <Link
                  to="/provider/profile"
                  className="btn btn-contraktor px-4"
                >
                  Manage My Profile
                </Link>

                <Link
                  to="/provider/requests"
                  className="btn btn-outline-dark px-4"
                >
                  View Requests
                </Link>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div
              className="d-flex align-items-center justify-content-center p-4"
              style={{
                minHeight: '280px',
                background: '#f4f6f8',
              }}
            >
              {profile?.profile_picture ? (
                <img
                  src={profile.profile_picture}
                  alt="Your provider profile"
                  style={{
                    width: '210px',
                    height: '210px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '5px solid white',
                    boxShadow: '0 4px 18px rgba(0,0,0,0.10)',
                  }}
                />
              ) : (
                <div
                  className="d-flex align-items-center justify-content-center rounded-circle bg-white"
                  style={{
                    width: '210px',
                    height: '210px',
                    border: '5px solid white',
                    boxShadow: '0 4px 18px rgba(0,0,0,0.08)',
                    color: '#26364a',
                    fontSize: '64px',
                    fontWeight: '700',
                  }}
                >
                  {initials}
                </div>
              )}
            </div>
          </div>

        </div>
      </section>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
          <button
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={loadDashboard}
          >
            Try Again
          </button>
        </div>
      )}

      {/* Work overview */}
      <section className="mb-5">
        <div className="mb-3">
          <p className="text-success fw-semibold small mb-1">
            YOUR ACTIVITY
          </p>
          <h2 className="h4 fw-bold mb-1">Your work overview</h2>
          <p className="text-muted mb-0">
            A summary of the customer requests assigned to you.
          </p>
        </div>

        <div className="row g-3">

          <div className="col-md-4">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-4">
                <p className="text-muted mb-2">Pending requests</p>
                <h3 className="display-6 fw-bold mb-0">
                  {loading ? '—' : pendingCount}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-4">
                <p className="text-muted mb-2">Active jobs</p>
                <h3 className="display-6 fw-bold mb-0">
                  {loading ? '—' : activeCount}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-4">
                <p className="text-muted mb-2">Completed jobs</p>
                <h3 className="display-6 fw-bold mb-0">
                  {loading ? '—' : completedCount}
                </h3>
              </div>
            </div>
          </div>

        </div>
      </section>


      {/* Latest requests */}
      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <p className="text-success fw-semibold small mb-1">
              RECENT ACTIVITY
            </p>
            <h2 className="h4 fw-bold mb-1">
              Latest customer requests
            </h2>
            <p className="text-muted mb-0">
              Your most recent work enquiries.
            </p>
          </div>

          <Link
            to="/provider/requests"
            className="text-success fw-semibold text-decoration-none"
          >
            View all requests
          </Link>
        </div>

        {loading ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4 text-muted">
              Loading customer requests...
            </div>
          </div>
        ) : requests.length === 0 ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body p-5 text-center">
              <h3 className="h5 fw-bold">No customer requests yet</h3>
              <p className="text-muted mb-0">
                New requests from customers will appear here.
              </p>
            </div>
          </div>
        ) : (
          <div className="card border-0 shadow-sm">
            <div className="list-group list-group-flush">
              {requests.slice(0, 4).map((request) => (
                <div
                  className="list-group-item p-4"
                  key={request.id}
                >
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                    <div>
                      <h3 className="h6 fw-bold mb-1">
                        {request.category_name || 'Service request'}
                      </h3>

                      <p className="text-muted small mb-0">
                        {request.customer_email} · {request.service_location}
                      </p>
                    </div>

                    <span
                      className={`badge rounded-pill px-3 py-2 ${
                        request.status === 'COMPLETED'
                          ? 'bg-success'
                          : request.status === 'DECLINED' ||
                              request.status === 'CANCELLED'
                            ? 'bg-secondary'
                            : request.status === 'PENDING'
                              ? 'bg-warning text-dark'
                              : 'bg-primary'
                      }`}
                    >
                      {(request.status || 'PENDING').replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

    </div>
  )
}

export default ProviderDashboard
