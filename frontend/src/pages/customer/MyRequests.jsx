
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { apiRequest } from '../../api'

function MyRequests() {
  const location = useLocation()

  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(location.state?.success || '')
  const [processingId, setProcessingId] = useState(null)

  const [phoneNumbers, setPhoneNumbers] = useState({})
  const [payments, setPayments] = useState({})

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

  // Automatically check pending payment statuses.
  useEffect(() => {
    const interval = setInterval(async () => {
      const pendingPayments = Object.entries(payments).filter(
        ([, payment]) =>
          payment.payment_id &&
          payment.status === 'PROCESSING'
      )

      for (const [requestId, payment] of pendingPayments) {
        try {
          const result = await apiRequest(
            `/payments/${payment.payment_id}/status/`
          )

          setPayments((previous) => ({
            ...previous,
            [requestId]: result,
          }))

          if (result.status === 'PAID') {
            setSuccess(
              `Payment successful! M-Pesa receipt: ${result.receipt_number || 'Confirmed'}`
            )
          }
        } catch (err) {
          console.error('Payment status check failed:', err.message)
        }
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [payments])

  async function respondToQuotation(quotationId, decision) {
    setProcessingId(quotationId)
    setError('')
    setSuccess('')

    try {
      await apiRequest(
        `/requests/quotations/${quotationId}/decision/`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status: decision,
          }),
        }
      )

      setSuccess(
        decision === 'ACCEPTED'
          ? 'You have accepted the provider quotation.'
          : 'You have rejected the provider quotation.'
      )

      await loadRequests()
    } catch (err) {
      setError(err.message || 'Unable to submit your decision.')
    } finally {
      setProcessingId(null)
    }
  }

  async function initiatePayment(requestId) {
    const phone = phoneNumbers[requestId]

    if (!phone || !phone.trim()) {
      setError('Please enter your M-Pesa phone number.')
      return
    }

    setError('')
    setSuccess('')

    setPayments((previous) => ({
      ...previous,
      [requestId]: {
        status: 'STARTING',
        message: 'Sending payment request...',
      },
    }))

    try {
      const result = await apiRequest(
        `/payments/service/${requestId}/initiate/`,
        {
          method: 'POST',
          body: JSON.stringify({
            phone_number: phone.trim(),
          }),
        }
      )

      setPayments((previous) => ({
        ...previous,
        [requestId]: {
          ...result,
          payment_id: result.payment_id,
          status: result.status,
        },
      }))

      setSuccess(
        'STK Push sent. Check your phone and enter your M-Pesa PIN.'
      )
    } catch (err) {
      // A previous payment may already be processing.
      if (err.data?.payment_id) {
        setPayments((previous) => ({
          ...previous,
          [requestId]: {
            payment_id: err.data.payment_id,
            status: err.data.status || 'PROCESSING',
            message: err.message,
          },
        }))
      } else {
        setPayments((previous) => ({
          ...previous,
          [requestId]: {
            status: 'FAILED',
            message: err.message || 'Unable to initiate payment.',
          },
        }))

        setError(err.message || 'Unable to initiate M-Pesa payment.')
      }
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

  function quotationStatusClass(status) {
    const classes = {
      SUBMITTED: 'bg-warning-subtle text-warning-emphasis',
      ACCEPTED: 'bg-success-subtle text-success',
      REJECTED: 'bg-danger-subtle text-danger',
      SUPERSEDED: 'bg-secondary-subtle text-secondary',
    }

    return classes[status] || 'bg-light text-dark'
  }

  function paymentStatusClass(status) {
    const classes = {
      STARTING: 'bg-info-subtle text-info-emphasis',
      PROCESSING: 'bg-warning-subtle text-warning-emphasis',
      PAID: 'bg-success-subtle text-success',
      FAILED: 'bg-danger-subtle text-danger',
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

  function formatAmount(amount) {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">My Service Requests</h2>
          <p className="text-muted mb-0">
            Track your requests, review quotations and follow your jobs.
          </p>
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-success"
            onClick={loadRequests}
            disabled={loading}
          >
            Refresh
          </button>

          <Link to="/customer/services" className="btn btn-success">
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
          />
        </div>
      )}

      {error && (
        <div className="alert alert-danger alert-dismissible fade show">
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
          <p className="text-muted mt-3">
            Loading your requests...
          </p>
        </div>
      ) : requests.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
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
          {requests.map((request) => {
            const quotations = request.quotations || []

            const acceptedQuotation = quotations.find(
              (quotation) => quotation.status === 'ACCEPTED'
            )

            const payment = payments[request.id]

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
                          {request.provider_name}
                        </p>
                      </div>

                      <span
                        className={`badge rounded-pill px-3 py-2 ${statusClass(request.status)}`}
                      >
                        {formatStatus(request.status)}
                      </span>
                    </div>

                    <p className="mb-3">{request.description}</p>

                    <div className="row g-3 small">
                      <div className="col-md-4">
                        <span className="text-muted d-block">
                          Service location
                        </span>
                        <strong>{request.service_location}</strong>
                      </div>

                      <div className="col-md-4">
                        <span className="text-muted d-block">
                          Contact number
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

                    {request.provider_response && (
                      <div className="alert alert-light border mt-4 mb-0">
                        <strong>Provider response</strong>
                        <p className="mb-0 mt-2">
                          {request.provider_response}
                        </p>
                      </div>
                    )}

                    {quotations.length > 0 && (
                      <div className="mt-4">
                        <h5 className="fw-bold mb-3">
                          Provider quotations
                        </h5>

                        {quotations.map((quotation) => (
                          <div
                            key={quotation.id}
                            className="border rounded-3 p-3 p-md-4 mb-3"
                          >
                            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                              <h6 className="fw-bold mb-0">
                                Quotation #{quotation.id}
                              </h6>

                              <span
                                className={`badge ${quotationStatusClass(quotation.status)}`}
                              >
                                {formatStatus(quotation.status)}
                              </span>
                            </div>

                            <h3 className="fw-bold text-success mb-2">
                              {formatAmount(quotation.amount)}
                            </h3>

                            <p className="mb-2">
                              {quotation.description}
                            </p>

                            <div className="text-muted small mb-3">
                              Submitted:{' '}
                              {new Date(
                                quotation.submitted_at
                              ).toLocaleString()}
                            </div>

                            {quotation.status === 'SUBMITTED' && (
                              <div className="d-flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  className="btn btn-success"
                                  disabled={processingId !== null}
                                  onClick={() =>
                                    respondToQuotation(
                                      quotation.id,
                                      'ACCEPTED'
                                    )
                                  }
                                >
                                  {processingId === quotation.id
                                    ? 'Processing...'
                                    : 'Accept Quotation'}
                                </button>

                                <button
                                  type="button"
                                  className="btn btn-outline-danger"
                                  disabled={processingId !== null}
                                  onClick={() =>
                                    respondToQuotation(
                                      quotation.id,
                                      'REJECTED'
                                    )
                                  }
                                >
                                  Reject Quotation
                                </button>
                              </div>
                            )}

                            {quotation.status === 'ACCEPTED' && (
                              <div className="alert alert-success mb-0">
                                You accepted this quotation. The agreed
                                amount is {formatAmount(quotation.amount)}.
                              </div>
                            )}

                            {quotation.status === 'REJECTED' && (
                              <p className="text-danger small mb-0">
                                You rejected this quotation. The provider
                                may submit a revised quotation.
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* M-Pesa payment section */}
                    {request.status === 'COMPLETED' && acceptedQuotation && (
                      <div className="border rounded-3 p-3 p-md-4 mt-4">
                        <h5 className="fw-bold mb-2">
                          M-Pesa Service Payment
                        </h5>

                        <p className="text-muted small">
                          Pay the agreed quotation amount using M-Pesa STK Push.
                        </p>

                        <h3 className="fw-bold text-success mb-3">
                          {formatAmount(acceptedQuotation.amount)}
                        </h3>

                        {payment?.status === 'PAID' ? (
                          <div className="alert alert-success mb-0">
                            <strong>Payment confirmed.</strong>
                            <p className="mb-1">
                              Your service payment was successful.
                            </p>
                            <span className="small">
                              M-Pesa Receipt: {payment.receipt_number || 'Confirmed'}
                            </span>
                          </div>
                        ) : (
                          <>
                            {payment && (
                              <div className="mb-3">
                                <span
                                  className={`badge ${paymentStatusClass(payment.status)}`}
                                >
                                  {formatStatus(payment.status)}
                                </span>

                                {payment.message && (
                                  <p className="small text-muted mt-2 mb-0">
                                    {payment.message}
                                  </p>
                                )}
                              </div>
                            )}

                            {payment?.status !== 'PROCESSING' &&
                              payment?.status !== 'STARTING' && (
                                <>
                                  <label
                                    className="form-label fw-semibold"
                                    htmlFor={`phone-${request.id}`}
                                  >
                                    M-Pesa Phone Number
                                  </label>

                                  <input
                                    id={`phone-${request.id}`}
                                    type="tel"
                                    className="form-control mb-3"
                                    placeholder="0712345678"
                                    value={
                                      phoneNumbers[request.id] ??
                                      request.contact_phone ??
                                      ''
                                    }
                                    onChange={(event) =>
                                      setPhoneNumbers((previous) => ({
                                        ...previous,
                                        [request.id]: event.target.value,
                                      }))
                                    }
                                  />

                                  <button
                                    type="button"
                                    className="btn btn-success"
                                    onClick={() =>
                                      initiatePayment(request.id)
                                    }
                                  >
                                    Pay Now with M-Pesa
                                  </button>
                                </>
                              )}

                            {(payment?.status === 'PROCESSING' ||
                              payment?.status === 'STARTING') && (
                              <p className="text-muted small mb-0">
                                {payment.status === 'PROCESSING'
                                  ? 'Waiting for M-Pesa confirmation. Check your phone and complete the payment.'
                                  : 'Sending your STK Push request...'}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    )}

                    {request.status === 'COMPLETED' && !acceptedQuotation && (
                      <div className="alert alert-warning mt-4 mb-0">
                        No accepted quotation was found for this request.
                        Please contact support.
                      </div>
                    )}

                    <div className="text-muted small mt-3">
                      Submitted:{' '}
                      {new Date(request.created_at).toLocaleString()}
                    </div>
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

export default MyRequests
