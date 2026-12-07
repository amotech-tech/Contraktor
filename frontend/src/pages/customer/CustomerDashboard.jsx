
import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiRequest } from '../../api'

const categoryImages = {
  plumbing:
    'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=85',
  'electrical services':
    'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=85',
  cleaning:
    'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=85',
}

function CustomerDashboard() {
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [requests, setRequests] = useState([])
  const [profile, setProfile] = useState(null)

  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')
  const [uploadError, setUploadError] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadDashboard()
  }, [])

  useEffect(() => {
    if (!previewUrl) return

    return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  async function loadDashboard() {
    setLoading(true)
    setError('')

    try {
      const [categoryData, requestData, profileData] = await Promise.all([
        apiRequest('/services/categories/'),
        apiRequest('/requests/'),
        apiRequest('/auth/me/'),
      ])

      setCategories(
        Array.isArray(categoryData)
          ? categoryData
          : categoryData.results || []
      )

      setRequests(
        Array.isArray(requestData)
          ? requestData
          : requestData.results || []
      )

      setProfile(profileData)
    } catch (err) {
      setError(err.message || 'Unable to load dashboard information.')
    } finally {
      setLoading(false)
    }
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0]

    if (!file) return

    setUploadError('')
    setUploadMessage('')

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('The image must not exceed 5 MB.')
      event.target.value = ''
      return
    }

    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    event.target.value = ''
  }

  async function uploadProfilePicture() {
    if (!selectedFile) return

    setUploading(true)
    setUploadError('')
    setUploadMessage('')

    try {
      const formData = new FormData()
      formData.append('profile_picture', selectedFile)

      const updatedProfile = await apiRequest('/auth/me/', {
        method: 'PATCH',
        body: formData,
      })

      setProfile(updatedProfile)
      setSelectedFile(null)
      setPreviewUrl('')
      setUploadMessage('Your profile picture has been updated.')
    } catch (err) {
      setUploadError(
        err.message || 'Unable to upload your profile picture.'
      )
    } finally {
      setUploading(false)
    }
  }

  function cancelPictureSelection() {
    setSelectedFile(null)
    setPreviewUrl('')
    setUploadError('')
    setUploadMessage('')
  }

  function getStatusClass(status) {
    const styles = {
      PENDING: 'status-pending',
      ACCEPTED: 'status-accepted',
      DECLINED: 'status-declined',
      IN_PROGRESS: 'status-progress',
      COMPLETED: 'status-completed',
      CANCELLED: 'status-cancelled',
    }

    return styles[status] || 'status-pending'
  }

  const displayedPicture =
    previewUrl || profile?.profile_picture || ''

  const profileInitial = profile?.email
    ? profile.email.charAt(0).toUpperCase()
    : 'C'

  return (
    <div className="customer-dashboard">

      <section className="customer-dashboard-hero mb-4">
        <div>
          <span className="dashboard-eyebrow">CUSTOMER DASHBOARD</span>
          <h1>What do you need help with?</h1>
          <p>
            Find local professionals for repairs, maintenance
            and other services.
          </p>

          <button
            className="btn btn-contraktor"
            onClick={() => navigate('/customer/services')}
          >
            Browse Services
          </button>
        </div>

        <div className="customer-dashboard-hero-image">
          <img
            src="https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1000&q=85"
            alt="Professional working on a home repair"
          />
        </div>
      </section>

      {error && (
        <div className="alert alert-danger">
          {error}
          <button
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={loadDashboard}
          >
            Try Again
          </button>
        </div>
      )}

      {/* Customer profile picture */}
      {/*<section className="card border-0 shadow-sm mb-5">*/}
      {/*  <div className="card-body p-4">*/}
      {/*    <div className="row align-items-center g-4">*/}
      {/*      <div className="col-auto">*/}
      {/*        <div*/}
      {/*          style={{*/}
      {/*            width: '112px',*/}
      {/*            height: '112px',*/}
      {/*            borderRadius: '50%',*/}
      {/*            overflow: 'hidden',*/}
      {/*            background: '#edf1f5',*/}
      {/*            display: 'flex',*/}
      {/*            alignItems: 'center',*/}
      {/*            justifyContent: 'center',*/}
      {/*            border: '1px solid #dee2e6',*/}
      {/*            fontSize: '36px',*/}
      {/*            fontWeight: '600',*/}
      {/*            color: '#26364a',*/}
      {/*          }}*/}
      {/*        >*/}
      {/*          {displayedPicture ? (*/}
      {/*            <img*/}
      {/*              src={displayedPicture}*/}
      {/*              alt="Customer profile"*/}
      {/*              style={{*/}
      {/*                width: '100%',*/}
      {/*                height: '100%',*/}
      {/*                objectFit: 'cover',*/}
      {/*              }}*/}
      {/*            />*/}
      {/*          ) : (*/}
      {/*            profileInitial*/}
      {/*          )}*/}
      {/*        </div>*/}
      {/*      </div>*/}

      {/*      <div className="col">*/}
      {/*        <span className="dashboard-eyebrow">*/}
      {/*          YOUR ACCOUNT*/}
      {/*        </span>*/}

      {/*        <h2 className="h4 mb-1">Your profile picture</h2>*/}

      {/*        <p className="text-muted mb-2">*/}
      {/*          {profile?.email || 'Manage your customer profile'}*/}
      {/*        </p>*/}

      {/*        <p className="small text-muted mb-3">*/}
      {/*          Upload a clear picture so your account has a*/}
      {/*          recognisable profile image. Maximum file size: 5 MB.*/}
      {/*        </p>*/}

      {/*        <div className="d-flex flex-wrap gap-2">*/}
      {/*          <label className="btn btn-outline-dark mb-0">*/}
      {/*            {profile?.profile_picture*/}
      {/*              ? 'Change picture'*/}
      {/*              : 'Choose picture'}*/}

      {/*            <input*/}
      {/*              type="file"*/}
      {/*              accept="image/*"*/}
      {/*              onChange={handleFileChange}*/}
      {/*              hidden*/}
      {/*            />*/}
      {/*          </label>*/}

      {/*          {selectedFile && (*/}
      {/*            <>*/}
      {/*              <button*/}
      {/*                className="btn btn-contraktor"*/}
      {/*                onClick={uploadProfilePicture}*/}
      {/*                disabled={uploading}*/}
      {/*              >*/}
      {/*                {uploading ? 'Uploading...' : 'Save picture'}*/}
      {/*              </button>*/}

      {/*              <button*/}
      {/*                className="btn btn-outline-secondary"*/}
      {/*                onClick={cancelPictureSelection}*/}
      {/*                disabled={uploading}*/}
      {/*              >*/}
      {/*                Cancel*/}
      {/*              </button>*/}
      {/*            </>*/}
      {/*          )}*/}
      {/*        </div>*/}

      {/*        {selectedFile && (*/}
      {/*          <p className="small text-muted mt-2 mb-0">*/}
      {/*            Previewing: {selectedFile.name}*/}
      {/*          </p>*/}
      {/*        )}*/}

      {/*        {uploadMessage && (*/}
      {/*          <p className="text-success small mt-2 mb-0">*/}
      {/*            {uploadMessage}*/}
      {/*          </p>*/}
      {/*        )}*/}

      {/*        {uploadError && (*/}
      {/*          <p className="text-danger small mt-2 mb-0">*/}
      {/*            {uploadError}*/}
      {/*          </p>*/}
      {/*        )}*/}
      {/*      </div>*/}
      {/*    </div>*/}
      {/*  </div>*/}
      {/*</section>*/}

      <section className="mb-5">
        <div className="dashboard-section-header">
          <div>
            <h2>Explore services</h2>
            <p>Choose the type of professional you are looking for.</p>
          </div>

          <Link to="/customer/services" className="section-text-link">
            View all services
          </Link>
        </div>

        {loading ? (
          <p className="text-muted">Loading services...</p>
        ) : categories.length === 0 ? (
          <div className="dashboard-empty">
            No service categories are available yet.
          </div>
        ) : (
          <div className="row g-4">
            {categories.map((category) => {
              const image =
                categoryImages[category.name.toLowerCase()] ||
                'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=85'

              return (
                <div className="col-md-6 col-lg-4" key={category.id}>
                  <button
                    className="dashboard-category-card"
                    onClick={() =>
                      navigate(
                        `/customer/services?category=${encodeURIComponent(category.slug)}`
                      )
                    }
                  >
                    <div className="dashboard-category-image">
                      <img src={image} alt={category.name} />
                    </div>

                    <div className="dashboard-category-content">
                      <h3>{category.name}</h3>
                      <p>
                        {category.description ||
                          'Find professionals in this category.'}
                      </p>
                      <span>Browse providers</span>
                    </div>
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="dashboard-requests-section">
        <div className="dashboard-section-header">
          <div>
            <h2>Recent service requests</h2>
            <p>Keep track of the services you have requested.</p>
          </div>

          <Link to="/customer/requests" className="section-text-link">
            View all requests
          </Link>
        </div>

        {loading ? (
          <p className="text-muted">Loading your requests...</p>
        ) : requests.length === 0 ? (
          <div className="dashboard-empty">
            <h3>No service requests yet</h3>
            <p>
              When you request a service, its progress will appear here.
            </p>
            <Link to="/customer/services" className="btn btn-contraktor">
              Find a Service
            </Link>
          </div>
        ) : (
          <div className="dashboard-request-list">
            {requests.slice(0, 4).map((request) => (
              <div className="dashboard-request-row" key={request.id}>
                <div>
                  <h3>{request.category_name || 'Service request'}</h3>
                  <p>
                    {request.provider_name || 'Service provider'} ·{' '}
                    {request.service_location}
                  </p>
                </div>

                <span className={`request-status ${getStatusClass(request.status)}`}>
                  {(request.status || 'PENDING').replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  )
}

export default CustomerDashboard
