
import { useEffect, useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { apiRequest } from '../../api'

function CreateRequest() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const providerId = searchParams.get('provider')
  const categoryId = searchParams.get('category')

  const [provider, setProvider] = useState(null)
  const [categoryName, setCategoryName] = useState('')

  const [form, setForm] = useState({
    description: '',
    service_location: '',
    contact_phone: '',
    preferred_date: '',
  })

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDetails() {
      try {
        if (!providerId || !categoryId) {
          throw new Error('Please select a provider and service first.')
        }

        const [providerData, categoryData] = await Promise.all([
          apiRequest('/providers/'),
          apiRequest('/services/categories/'),
        ])

        const providers = Array.isArray(providerData)
          ? providerData
          : providerData.results || []

        const categories = Array.isArray(categoryData)
          ? categoryData
          : categoryData.results || []

        const selectedProvider = providers.find(
          (item) => String(item.id) === String(providerId)
        )

        const selectedCategory = categories.find(
          (item) => String(item.id) === String(categoryId)
        )

        if (!selectedProvider || !selectedCategory) {
          throw new Error('The selected provider or service is unavailable.')
        }

        const offersService = (selectedProvider.services || []).some(
          (service) =>
            String(service.category) === String(categoryId) &&
            service.is_active
        )

        if (!offersService) {
          throw new Error('This provider does not offer the selected service.')
        }

        setProvider(selectedProvider)
        setCategoryName(selectedCategory.name)
      } catch (err) {
        setError(err.message || 'Unable to load request details.')
      } finally {
        setLoading(false)
      }
    }

    loadDetails()
  }, [providerId, categoryId])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSubmitting(true)

    try {
      const requestData = {
        provider: Number(providerId),
        category: Number(categoryId),
        description: form.description.trim(),
        service_location: form.service_location.trim(),
        contact_phone: form.contact_phone.trim(),
        preferred_date: form.preferred_date || null,
      }

      await apiRequest('/requests/', {
        method: 'POST',
        body: JSON.stringify(requestData),
      })

      navigate('/customer/requests', {
        state: { success: 'Your service request was submitted successfully.' },
      })
    } catch (err) {
      setError(err.message || 'Unable to submit your request.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success"></div>
        <p className="text-muted mt-3">Preparing your request form...</p>
      </div>
    )
  }

  if (error && !provider) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
        <Link to="/customer/services" className="btn btn-success">
          Browse Providers
        </Link>
      </div>
    )
  }

  return (
    <div className="container py-4">
      <div className="mb-4">
        <Link to="/customer/services" className="text-success text-decoration-none">
          <i className="bi bi-arrow-left me-2"></i>
          Back to providers
        </Link>

        <h2 className="fw-bold mt-3">Request a Service</h2>
        <p className="text-muted">
          Tell the provider what you need. They will review your request.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <span className="text-success fw-semibold small">
                SELECTED PROVIDER
              </span>

              <h5 className="fw-bold mt-2">
                {provider?.business_name || 'Service Provider'}
              </h5>

              <p className="text-muted mb-2">
                <i className="bi bi-geo-alt me-2 text-success"></i>
                {provider?.service_areas}
              </p>

              <p className="mb-0">
                <i className="bi bi-tools me-2 text-success"></i>
                {categoryName}
              </p>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Describe the service you need
                  </label>

                  <textarea
                    className="form-control"
                    name="description"
                    rows="4"
                    placeholder="Explain the problem or work required..."
                    value={form.description}
                    onChange={handleChange}
                    required
                    minLength={10}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Service location
                  </label>

                  <input
                    className="form-control"
                    name="service_location"
                    placeholder="e.g. Kutus, Kirinyaga County"
                    value={form.service_location}
                    onChange={handleChange}
                    required
                    maxLength={255}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Contact phone number
                  </label>

                  <input
                    className="form-control"
                    type="tel"
                    name="contact_phone"
                    placeholder="e.g. 0712345678"
                    value={form.contact_phone}
                    onChange={handleChange}
                    required
                    maxLength={20}
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    Preferred service date
                  </label>

                  <input
                    className="form-control"
                    type="date"
                    name="preferred_date"
                    min={new Date().toLocaleDateString('en-CA')}
                    value={form.preferred_date}
                    onChange={handleChange}
                  />

                  <small className="text-muted">
                    Optional. The provider can confirm arrangements with you.
                  </small>
                </div>

                {error && (
                  <div className="alert alert-danger">{error}</div>
                )}

                <button
                  type="submit"
                  className="btn btn-success w-100"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send me-2"></i>
                      Submit Service Request
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateRequest
