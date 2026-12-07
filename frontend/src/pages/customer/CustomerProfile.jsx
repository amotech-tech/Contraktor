
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../../api'

function CustomerProfile() {
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    phone_number: '',
  })

  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    loadProfile()
  }, [])

  useEffect(() => {
    if (!previewUrl) return

    return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  async function loadProfile() {
    setLoading(true)
    setError('')

    try {
      const data = await apiRequest('/auth/me/')

      setProfile(data)
      setForm({
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        phone_number: data.phone_number || '',
      })
    } catch (err) {
      setError(err.message || 'Unable to load your profile.')
    } finally {
      setLoading(false)
    }
  }

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0]

    if (!file) return

    setError('')
    setSuccess('')

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Your image must not exceed 5 MB.')
      event.target.value = ''
      return
    }

    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    event.target.value = ''
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      let body

      if (selectedFile) {
        body = new FormData()
        body.append('first_name', form.first_name)
        body.append('last_name', form.last_name)
        body.append('phone_number', form.phone_number)
        body.append('profile_picture', selectedFile)
      } else {
        body = form
      }

      const updatedProfile = await apiRequest('/auth/me/', {
        method: 'PATCH',
        body: selectedFile ? body : JSON.stringify(body),
      })

      setProfile(updatedProfile)
      setForm({
        first_name: updatedProfile.first_name || '',
        last_name: updatedProfile.last_name || '',
        phone_number: updatedProfile.phone_number || '',
      })

      setSelectedFile(null)
      setPreviewUrl('')
      setSuccess('Your profile has been updated successfully.')
    } catch (err) {
      setError(err.message || 'Unable to update your profile.')
    } finally {
      setSaving(false)
    }
  }

  const displayedPicture =
    previewUrl || profile?.profile_picture || ''

  const initials = `${form.first_name?.charAt(0) || ''}${form.last_name?.charAt(0) || ''}`.toUpperCase() || 'C'

  if (loading) {
    return <div className="py-5 text-center">Loading your profile...</div>
  }

  if (!profile) {
    return (
      <div className="alert alert-danger">
        {error || 'Your profile could not be loaded.'}
        <button className="btn btn-sm btn-outline-danger ms-3" onClick={loadProfile}>
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="container py-3" style={{ maxWidth: '900px' }}>
      <div className="mb-4">
        <Link to="/customer/dashboard" className="text-decoration-none">
          Back to dashboard
        </Link>

        <h1 className="mt-3 mb-2">My Profile</h1>
        <p className="text-muted">
          View and update your personal account information.
        </p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <h2 className="h5 mb-4">Profile picture</h2>

            <div className="d-flex align-items-center flex-wrap gap-4">
              <div
                style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  background: '#edf1f5',
                  border: '1px solid #dee2e6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#26364a',
                  fontSize: '36px',
                  fontWeight: '600',
                }}
              >
                {displayedPicture ? (
                  <img
                    src={displayedPicture}
                    alt="Your profile"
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

              <div>
                <label className="btn btn-outline-dark">
                  Choose picture
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleFileChange}
                  />
                </label>

                <p className="small text-muted mt-2 mb-0">
                  JPG, PNG or another supported image format. Maximum 5 MB.
                </p>

                {selectedFile && (
                  <p className="small text-muted mt-1 mb-0">
                    Selected: {selectedFile.name}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <h2 className="h5 mb-4">Personal information</h2>

            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="first_name">
                  First name
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  className="form-control"
                  value={form.first_name}
                  onChange={handleChange}
                  maxLength={150}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="last_name">
                  Last name
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  className="form-control"
                  value={form.last_name}
                  onChange={handleChange}
                  maxLength={150}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="email">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  value={profile.email || ''}
                  readOnly
                  disabled
                />
                <div className="form-text">
                  This is your account login email.
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="phone_number">
                  Phone number
                </label>
                <input
                  id="phone_number"
                  name="phone_number"
                  type="tel"
                  className="form-control"
                  value={form.phone_number}
                  onChange={handleChange}
                  maxLength={20}
                  placeholder="e.g. 07XXXXXXXX"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2 mb-5">
          <Link to="/customer/dashboard" className="btn btn-outline-secondary">
            Cancel
          </Link>

          <button
            type="submit"
            className="btn btn-contraktor"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CustomerProfile
