
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { apiRequest } from '../../api'

function MyRequests() {
  const location = useLocation()

  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(location.state?.success || '')

  const loadRequests = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await apiRequest('/requests/')
      setRequests(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(err.message || 'Unable to load your service requests.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRequests()
  }, [loadRequests])

  function statusClass(status) {
    const classes = {
      PENDING: 'bg-warning-subtle text-warning-emphasis',
      ACCEPTED: 'bg-success-subtle text-success',
      DECLINED: 'bg-danger-subtle text-danger',
      IN_PROGRESS: 'bg-primary-subtle text-primary',
      COMPLETED: 'bg-success text-white',
      CANCELLED: 'bg-secondary-subtle text-secondary',
    }

    return classes[status] || 'bg-light text-dark'
  }

  function formatStatus(status) {
    return (status || 'PENDING')
      .replaceAll('_', ' ')
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  }

  function formatDate(date) {
    if (!date) return 'Not specified'

    return new Date(`${date}T00:00:00`).toLocaleDateString()
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">My Service Requests</h2>
          <p className="text-muted mb-0">
            Track your requests and view provider responses.
          </p>
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-success"
            onClick={loadRequests}
            disabled={loading}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            Refresh
          </button>

          <Link to="/customer/services" className="btn btn-success">
            <i className="bi bi-plus-lg me-2"></i>
            New Request
          </Link>
        </div>
      </div>

      {success && (
        <div className="alert alert-success alert-dismissible fade show">
          {success}
          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccess('')}
            aria-label="Close"
          ></button>
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-success"></div>
          <p className="text-muted mt-3">Loading your requests...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
            <i className="bi bi-clipboard-x display-4 text-muted"></i>
            <h5 className="fw-bold mt-3">No service requests yet</h5>
            <p className="text-muted">
              When you request a service, it will appear here.
            </p>
            <Link to="/customer/services" className="btn btn-success">
              Browse Service Providers
            </Link>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {requests.map((request) => (
            <div className="col-12" key={request.id}>
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
                    <div>
                      <span className="text-muted small">
                        REQUEST #{request.id}
                      </span>
                      <h5 className="fw-bold mt-1 mb-1">
                        {request.category_name}
                      </h5>
                      <p className="text-muted mb-0">
                        {request.provider_name}
                      </p>
                    </div>

                    <span className={`badge rounded-pill px-3 py-2 ${statusClass(request.status)}`}>
                      {formatStatus(request.status)}
                    </span>
                  </div>

                  <p className="mb-3">{request.description}</p>

                  <div className="row g-3 small">
                    <div className="col-md-4">
                      <span className="text-muted d-block">Service location</span>
                      <strong>
                        <i className="bi bi-geo-alt me-1 text-success"></i>
                        {request.service_location}
                      </strong>
                    </div>

                    <div className="col-md-4">
                      <span className="text-muted d-block">Contact number</span>
                      <strong>
                        <i className="bi bi-telephone me-1 text-success"></i>
                        {request.contact_phone}
                      </strong>
                    </div>

                    <div className="col-md-4">
                      <span className="text-muted d-block">Preferred date</span>
                      <strong>
                        <i className="bi bi-calendar me-1 text-success"></i>
                        {formatDate(request.preferred_date)}
                      </strong>
                    </div>
                  </div>

                  {request.provider_response && (
                    <div className="alert alert-light border mt-4 mb-0">
                      <strong>
                        <i className="bi bi-chat-left-text me-2 text-success"></i>
                        Provider response
                      </strong>
                      <p className="mb-0 mt-2">
                        {request.provider_response}
                      </p>
                    </div>
                  )}

                  <div className="text-muted small mt-3">
                    Submitted: {new Date(request.created_at).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyRequests
