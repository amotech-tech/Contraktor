
import { useEffect, useState } from 'react'
import { apiRequest } from '../../api'

const initialForm = {
  business_name: '',
  phone_number: '',
  bio: '',
  service_areas: '',
  years_experience: '',
}

const placeholderImage =
  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=85'

function ProviderProfile() {
  const [form, setForm] = useState(initialForm)
  const [categories, setCategories] = useState([])
  const [selectedCategories, setSelectedCategories] = useState([])
  const [hasProfile, setHasProfile] = useState(false)

  const [accountProfile, setAccountProfile] = useState(null)
  const [selectedPicture, setSelectedPicture] = useState(null)
  const [picturePreview, setPicturePreview] = useState('')
  const [pictureSaving, setPictureSaving] = useState(false)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true

    async function loadProfile() {
      setLoading(true)
      setError('')

      const [profileResult, categoriesResult, accountResult] =
        await Promise.allSettled([
          apiRequest('/providers/profile/'),
          apiRequest('/services/categories/'),
          apiRequest('/auth/me/'),
        ])

      if (!active) return

      if (accountResult.status === 'fulfilled') {
        setAccountProfile(accountResult.value)
      } else {
        setError('Unable to load your account information.')
      }

      if (categoriesResult.status === 'fulfilled') {
        const data = categoriesResult.value
        setCategories(Array.isArray(data) ? data : data?.results || [])
      } else {
        setError('Unable to load service categories. Please refresh the page.')
      }

      if (profileResult.status === 'fulfilled') {
        const profile = profileResult.value

        setHasProfile(true)

        setForm({
          business_name: profile.business_name || '',
          phone_number: profile.phone_number || '',
          bio: profile.bio || '',
          service_areas: profile.service_areas || '',
          years_experience:
            profile.years_experience != null
              ? String(profile.years_experience)
              : '',
        })

        const existingServices = Array.isArray(profile.services)
          ? profile.services
          : []

        const existingIds = existingServices
          .map((service) =>
            service.category_id ??
            service.category?.id ??
            service.category
          )
          .filter((id) => id != null)
          .map(String)

        setSelectedCategories(
          profile.service_categories
            ? profile.service_categories.map(String)
            : existingIds
        )
      } else {
        const status = profileResult.reason?.status

        if (status === 404) {
          setHasProfile(false)
          setForm(initialForm)
          setSelectedCategories([])
        } else {
          setError(
            profileResult.reason?.message ||
              'Unable to load your business profile.'
          )
        }
      }

      setLoading(false)
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!picturePreview) return

    return () => URL.revokeObjectURL(picturePreview)
  }, [picturePreview])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
    setSuccess('')
  }

  const handlePictureChange = (event) => {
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

    setSelectedPicture(file)
    setPicturePreview(URL.createObjectURL(file))
    event.target.value = ''
  }

  const handlePictureSave = async () => {
    if (!selectedPicture) {
      setError('Please choose a picture first.')
      return
    }

    setPictureSaving(true)
    setError('')
    setSuccess('')

    try {
      const body = new FormData()
      body.append('profile_picture', selectedPicture)

      const updatedProfile = await apiRequest('/auth/me/', {
        method: 'PATCH',
        body,
      })

      setAccountProfile(updatedProfile)
      setSelectedPicture(null)
      setPicturePreview('')

      setSuccess('Your photograph has been updated successfully.')

      window.dispatchEvent(new Event('profileUpdated'))
    } catch (err) {
      setError(err.message || 'Unable to update your photograph.')
    } finally {
      setPictureSaving(false)
    }
  }

  const toggleCategory = (categoryId) => {
    const id = String(categoryId)

    setSelectedCategories((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )

    setError('')
    setSuccess('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!form.phone_number.trim()) {
      setError('Please enter your business contact phone number.')
      return
    }

    if (!form.service_areas.trim()) {
      setError('Please enter the areas where you provide services.')
      return
    }

    if (selectedCategories.length === 0) {
      setError('Please select at least one service category.')
      return
    }

    const years =
      form.years_experience.trim() === ''
        ? null
        : Number(form.years_experience)

    if (
      years !== null &&
      (!Number.isInteger(years) || years < 0 || years > 100)
    ) {
      setError('Enter a valid number of years of experience.')
      return
    }

    const payload = {
      business_name: form.business_name.trim(),
      phone_number: form.phone_number.trim(),
      bio: form.bio.trim(),
      service_areas: form.service_areas.trim(),
      years_experience: years,
      service_categories: selectedCategories.map(Number),
    }

    try {
      setSaving(true)

      if (hasProfile) {
        await apiRequest('/providers/profile/', {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
      } else {
        await apiRequest('/providers/profile/', {
          method: 'POST',
          body: JSON.stringify(payload),
        })

        setHasProfile(true)
      }

      setSuccess('Your business profile has been saved successfully.')
    } catch (err) {
      setError(err.message || 'Unable to save your business profile.')
    } finally {
      setSaving(false)
    }
  }

  const initials =
    `${accountProfile?.first_name?.charAt(0) || ''}${accountProfile?.last_name?.charAt(0) || ''}`
      .toUpperCase() || 'P'

  const displayedImage =
    picturePreview ||
    accountProfile?.profile_picture ||
    placeholderImage

  if (loading) {
    return (
      <div className="provider-profile-loading">
        Loading your profile...
      </div>
    )
  }

  return (
    <div className="container py-4" style={{ maxWidth: '1100px' }}>
      {/* Page heading */}
      <div className="mb-4">
        <p className="text-success fw-semibold small mb-2">
          ACCOUNT SETTINGS
        </p>
        <h1 className="fw-bold mb-2">My Profile</h1>
        <p className="text-muted mb-0">
          Manage your photograph, business information and services.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      )}

      {/* provider photograph */}
      <section className="card border-0 shadow-sm mb-4 overflow-hidden">
        <div className="row g-0 align-items-center">
          <div className="col-md-4">
            <div
              style={{
                height: '260px',
                background: '#edf1f5',
                overflow: 'hidden',
              }}
            >
              <img
                src={displayedImage}
                alt="Your provider photograph"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </div>
          </div>

          <div className="col-md-8">
            <div className="card-body p-4 p-lg-5">
              <p className="text-success fw-semibold small mb-2">
                YOUR PHOTOGRAPH
              </p>

              <h2 className="h4 fw-bold mb-2">
                Make a good first impression.
              </h2>

              <p className="text-muted mb-3">
                Use one clear photograph to represent you and your
                business throughout Contraktor.
              </p>

              <div className="d-flex flex-wrap align-items-center gap-2">
                <label className="btn btn-outline-dark mb-0">
                  Choose photograph
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handlePictureChange}
                  />
                </label>

                <button
                  type="button"
                  className="btn btn-contraktor"
                  onClick={handlePictureSave}
                  disabled={!selectedPicture || pictureSaving}
                >
                  {pictureSaving ? 'Uploading...' : 'Save photograph'}
                </button>
              </div>

              <p className="small text-muted mt-3 mb-1">
                JPG, PNG or another supported image format. Maximum 5 MB.
              </p>

              {selectedPicture && (
                <p className="small text-success mb-0">
                  Selected: {selectedPicture.name}
                </p>
              )}

              {!accountProfile?.profile_picture && !selectedPicture && (
                <p className="small text-muted mb-0">
                  The current image is a temporary placeholder.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Business profile heading */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <p className="text-success fw-semibold small mb-1">
            BUSINESS INFORMATION
          </p>
          <h2 className="h4 fw-bold mb-1">
            {hasProfile ? 'Update your business details' : 'Create your business profile'}
          </h2>
          <p className="text-muted mb-0">
            Keep your information accurate so customers know what to expect.
          </p>
        </div>

        <span className="badge bg-light text-dark border px-3 py-2">
          {hasProfile ? 'Existing profile' : 'New profile'}
        </span>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Business details */}
        <section className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <h3 className="h5 fw-bold mb-1">Business details</h3>
            <p className="text-muted small mb-4">
              Basic information about your business.
            </p>

            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="business_name" className="form-label">
                  Business name
                </label>
                <input
                  id="business_name"
                  name="business_name"
                  type="text"
                  className="form-control"
                  placeholder="Enter your business or trading name"
                  value={form.business_name}
                  onChange={handleChange}
                  maxLength={150}
                />
                <div className="form-text">
                  If you work independently, you can use your own name.
                </div>
              </div>

              <div className="col-md-6">
                <label htmlFor="phone_number" className="form-label">
                  Business contact phone number *
                </label>
                <input
                  id="phone_number"
                  name="phone_number"
                  type="tel"
                  className="form-control"
                  placeholder="e.g. 07XXXXXXXX"
                  value={form.phone_number}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-12">
                <label htmlFor="bio" className="form-label">
                  About your business
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  className="form-control"
                  rows="5"
                  maxLength={2000}
                  placeholder="Describe your business, your experience and the quality of work you provide..."
                  value={form.bio}
                  onChange={handleChange}
                />
                <div className="form-text">
                  Explain what makes your services useful to customers.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Service information */}
        <section className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <h3 className="h5 fw-bold mb-1">Service information</h3>
            <p className="text-muted small mb-4">
              Tell customers where you work and what you offer.
            </p>

            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="service_areas" className="form-label">
                  Areas you serve *
                </label>
                <input
                  id="service_areas"
                  name="service_areas"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Kutus, Kerugoya, Kagio"
                  value={form.service_areas}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="years_experience" className="form-label">
                  Years of experience
                </label>
                <input
                  id="years_experience"
                  name="years_experience"
                  type="number"
                  className="form-control"
                  placeholder="e.g. 5"
                  min="0"
                  max="100"
                  value={form.years_experience}
                  onChange={handleChange}
                />
              </div>
            </div>

            <hr className="my-4" />

            <h4 className="h6 fw-bold mb-1">Services you offer *</h4>
            <p className="text-muted small mb-3">
              Select all the categories that apply to your business.
            </p>

            {categories.length === 0 ? (
              <div className="alert alert-light border mb-0">
                No service categories are currently available.
              </div>
            ) : (
              <div className="row g-3">
                {categories.map((category) => {
                  const isSelected = selectedCategories.includes(
                    String(category.id)
                  )

                  return (
                    <div className="col-md-6" key={category.id}>
                      <label
                        className={`d-flex gap-3 p-3 rounded border h-100 ${
                          isSelected
                            ? 'border-success bg-light'
                            : 'border-light-subtle'
                        }`}
                        style={{ cursor: 'pointer' }}
                      >
                        <input
                          type="checkbox"
                          className="form-check-input mt-1"
                          checked={isSelected}
                          onChange={() => toggleCategory(category.id)}
                        />

                        <span>
                          <strong className="d-block">
                            {category.name}
                          </strong>
                          <small className="text-muted">
                            {category.description ||
                              'Professional services in this category.'}
                          </small>
                        </span>
                      </label>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>

        {/* Save business information */}
        <div className="d-flex justify-content-end align-items-center gap-3 mb-5">
          <button
            type="submit"
            className="btn btn-contraktor px-4 py-2"
            disabled={saving || categories.length === 0}
          >
            {saving
              ? 'Saving...'
              : hasProfile
                ? 'Save business details'
                : 'Create business profile'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ProviderProfile
