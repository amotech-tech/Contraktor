
import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../../api'

function ManageRequests() {
  const [requests, setRequests] = useState([])
  const [responses, setResponses] = useState({})
  const [quotations, setQuotations] = useState({})
  const [quoteAmounts, setQuoteAmounts] = useState({})
  const [quoteDescriptions, setQuoteDescriptions] = useState({})
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadRequests = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await apiRequest('/requests/')
      setRequests(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(err.message || 'Unable to load customer requests.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRequests()
  }, [loadRequests])

  function updateResponse(requestId, value) {
    setResponses((previous) => ({
      ...previous,
      [requestId]: value,
    }))
  }

  function updateQuoteAmount(requestId, value) {
    setQuoteAmounts((previous) => ({
      ...previous,
      [requestId]: value,
    }))
  }

  function updateQuoteDescription(requestId, value) {
    setQuoteDescriptions((previous) => ({
      ...previous,
      [requestId]: value,
    }))
  }

  function submitQuotation(event, request) {
    event.preventDefault()

    const amount = Number(quoteAmounts[request.id])
    const description = (quoteDescriptions[request.id] || '').trim()

    if (!amount || amount <= 0) {
      setError('Enter a valid quotation amount greater than zero.')
      return
    }

    if (!description) {
      setError('Please explain what the quotation covers.')
      return
    }

    setError('')
    setSuccess('Quotation prepared successfully for demonstration.')

    setQuotations((previous) => ({
      ...previous,
      [request.id]: {
        amount,
        description,
        submittedAt: new Date().toISOString(),
        status: 'AWAITING_CUSTOMER',
      },
    }))
  }

  async function updateRequest(request, newStatus) {
    setProcessingId(request.id)
    setError('')
    setSuccess('')

    try {
      await apiRequest(`/requests/${request.id}/action/`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: newStatus,
          provider_response: responses[request.id] || '',
        }),
      })

      const messages = {
        ACCEPTED: 'Request accepted successfully.',
        DECLINED: 'Request declined.',
        IN_PROGRESS: 'Request marked as in progress.',
        COMPLETED: 'Job marked as completed.',
        CANCELLED: 'Request cancelled.',
      }

      setSuccess(messages[newStatus] || 'Request updated successfully.')
      await loadRequests()
    } catch (err) {
      setError(err.message || 'Unable to update this request.')
    } finally {
      setProcessingId(null)
    }
  }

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
    return (status || '')
      .replaceAll('_', ' ')
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  }

  function formatDate(date) {
    if (!date) return 'Not specified'
    return new Date(`${date}T00:00:00`).toLocaleDateString()
  }

  function formatAmount(amount) {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      maximumFractionDigits: 2,
    }).format(amount)
  }

  function renderActions(request) {
    const busy = processingId === request.id

    if (request.status === 'PENDING') {
      return (
        <button
          className="btn btn-outline-danger"
          disabled={busy}
          onClick={() => updateRequest(request, 'DECLINED')}
        >
          Decline Request
        </button>
      )
    }

    if (request.status === 'ACCEPTED') {
      return (
        <div className="d-flex flex-wrap gap-2">
          <button
            className="btn btn-primary"
            disabled={busy}
            onClick={() => updateRequest(request, 'IN_PROGRESS')}
          >
            Start Job
          </button>

          <button
            className="btn btn-outline-danger"
            disabled={busy}
            onClick={() => updateRequest(request, 'CANCELLED')}
          >
            Cancel Request
          </button>
        </div>
      )
    }

    if (request.status === 'IN_PROGRESS') {
      return (
        <div className="d-flex flex-wrap gap-2">
          <button
            className="btn btn-success"
            disabled={busy}
            onClick={() => updateRequest(request, 'COMPLETED')}
          >
            Mark as Completed
          </button>

          <button
            className="btn btn-outline-danger"
            disabled={busy}
            onClick={() => updateRequest(request, 'CANCELLED')}
          >
            Cancel Job
          </button>
        </div>
      )
    }

    return (
      <span className="text-muted small">
        No further actions available for this request.
      </span>
    )
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Customer Requests</h2>
          <p className="text-muted mb-0">
            Review customer requests, submit quotations and manage your jobs.
          </p>
        </div>

        <button
          className="btn btn-outline-success"
          onClick={loadRequests}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      <div className="alert alert-info border-0">
        <strong>Quotation process:</strong> Review the customer's request and
        submit your estimated price before work begins. The customer will
        review and approve the quotation before the job can proceed.
      </div>

      <div className="alert alert-warning small">
        Quotation submission is currently a frontend demonstration. It is not
        yet saved to the backend or delivered to the customer.
      </div>

      {success && (
        <div className="alert alert-success alert-dismissible">
          {success}
          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccess('')}
            aria-label="Close"
          />
        </div>
      )}

      {error && (
        <div className="alert alert-danger alert-dismissible">
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError('')}
            aria-label="Close"
          />
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-success" />
          <p className="text-muted mt-3">Loading customer requests...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
            <h5 className="fw-bold mt-3">No customer requests yet</h5>
            <p className="text-muted mb-0">
              New requests from customers will appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {requests.map((request) => {
            const quotation = quotations[request.id]

            return (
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
                          Customer: {request.customer_email}
                        </p>
                      </div>

                      <span
                        className={`badge rounded-pill px-3 py-2 ${statusClass(request.status)}`}
                      >
                        {formatStatus(request.status)}
                      </span>
                    </div>

                    <div className="mb-3">
                      <h6 className="fw-bold">Service description</h6>
                      <p className="mb-0">{request.description}</p>
                    </div>

                    <div className="row g-3 small mb-3">
                      <div className="col-md-4">
                        <span className="text-muted d-block">Location</span>
                        <strong>{request.service_location}</strong>
                      </div>

                      <div className="col-md-4">
                        <span className="text-muted d-block">
                          Customer phone
                        </span>
                        <strong>{request.contact_phone}</strong>
                      </div>

                      <div className="col-md-4">
                        <span className="text-muted d-block">
                          Preferred date
                        </span>
                        <strong>
                          {formatDate(request.preferred_date)}
                        </strong>
                      </div>
                    </div>

                    {request.status === 'PENDING' && !quotation && (
                      <div className="border rounded-3 p-3 p-md-4 mb-4">
                        <h5 className="fw-bold mb-1">Submit your quotation</h5>
                        <p className="text-muted small mb-3">
                          Enter the total amount you propose for completing
                          this service.
                        </p>

                        <form
                          onSubmit={(event) =>
                            submitQuotation(event, request)
                          }
                        >
                          <div className="mb-3">
                            <label
                              className="form-label fw-semibold"
                              htmlFor={`quote-amount-${request.id}`}
                            >
                              Total quotation amount (KSh)
                            </label>

                            <input
                              id={`quote-amount-${request.id}`}
                              type="number"
                              min="1"
                              step="0.01"
                              className="form-control"
                              placeholder="e.g. 3500"
                              value={quoteAmounts[request.id] || ''}
                              onChange={(event) =>
                                updateQuoteAmount(
                                  request.id,
                                  event.target.value
                                )
                              }
                              required
                            />
                          </div>

                          <div className="mb-3">
                            <label
                              className="form-label fw-semibold"
                              htmlFor={`quote-description-${request.id}`}
                            >
                              Quotation details
                            </label>

                            <textarea
                              id={`quote-description-${request.id}`}
                              className="form-control"
                              rows="3"
                              placeholder="Explain the work, materials and services covered by this amount..."
                              value={quoteDescriptions[request.id] || ''}
                              onChange={(event) =>
                                updateQuoteDescription(
                                  request.id,
                                  event.target.value
                                )
                              }
                              required
                            />
                          </div>

                          <button
                            type="submit"
                            className="btn btn-success"
                          >
                            Submit Quotation
                          </button>
                        </form>
                      </div>
                    )}

                    {quotation && (
                      <div className="border border-success rounded-3 p-3 p-md-4 mb-4">
                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                          <h5 className="fw-bold mb-0">Your quotation</h5>
                          <span className="badge bg-warning-subtle text-warning-emphasis">
                            Awaiting customer review
                          </span>
                        </div>

                        <h3 className="fw-bold text-success mb-2">
                          {formatAmount(quotation.amount)}
                        </h3>

                        <p className="text-muted mb-2">
                          {quotation.description}
                        </p>

                        <small className="text-muted">
                          Prepared: {new Date(
                            quotation.submittedAt
                          ).toLocaleString()}
                        </small>
                      </div>
                    )}

                    {request.provider_response && (
                      <div className="alert alert-light border">
                        <strong>Previous response</strong>
                        <p className="mb-0 mt-1">
                          {request.provider_response}
                        </p>
                      </div>
                    )}

                    {['PENDING', 'ACCEPTED', 'IN_PROGRESS'].includes(
                      request.status
                    ) && (
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          Response to customer (optional)
                        </label>

                        <textarea
                          className="form-control"
                          rows="2"
                          placeholder="Write a message for the customer..."
                          value={responses[request.id] || ''}
                          onChange={(event) =>
                            updateResponse(request.id, event.target.value)
                          }
                        />
                      </div>
                    )}

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                      <span className="text-muted small">
                        Submitted:{' '}
                        {new Date(request.created_at).toLocaleString()}
                      </span>

                      {renderActions(request)}
                    </div>

                    {processingId === request.id && (
                      <div className="text-success small mt-3">
                        <span className="spinner-border spinner-border-sm me-2" />
                        Updating request...
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ManageRequests
