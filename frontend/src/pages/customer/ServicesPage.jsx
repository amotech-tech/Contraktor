
import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { apiRequest } from '../../api'

const placeholderImages = {
  plumbing:
    'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=85',
  'electrical services':
    'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=85',
  cleaning:
    'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=85',
}

const defaultImage =
  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=85'

function getCategoryFallback(provider) {
  const firstService = (provider.services || []).find(
    (service) => service.is_active
  )

  const categoryName = firstService?.category_name?.toLowerCase()

  return placeholderImages[categoryName] || defaultImage
}

function getProviderImage(provider) {
  // Prefer the provider's uploaded account photograph.
  if (provider.profile_picture) {
    return provider.profile_picture
  }

  // Use a category photograph if no photograph exists.
  return getCategoryFallback(provider)
}

function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('name')

  const selectedCategory = searchParams.get('category') || ''

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    loadProviders()
  }, [selectedCategory])

  async function loadCategories() {
    try {
      const data = await apiRequest('/services/categories/')
      setCategories(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(err.message || 'Unable to load service categories.')
    }
  }

  async function loadProviders(searchTerm = search) {
    setLoading(true)
    setError('')

    try {
      const query = new URLSearchParams()

      if (selectedCategory) {
        query.set('category', selectedCategory)
      }

      if (searchTerm.trim()) {
        query.set('q', searchTerm.trim())
      }

      const queryString = query.toString()
      const endpoint = `/providers/${queryString ? `?${queryString}` : ''}`

      const data = await apiRequest(endpoint)

      setProviders(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(err.message || 'Unable to load service providers.')
    } finally {
      setLoading(false)
    }
  }

  function handleSearch(event) {
    event.preventDefault()
    loadProviders(search)
  }

  function handleCategoryChange(categorySlug) {
    if (categorySlug) {
      setSearchParams({ category: categorySlug })
    } else {
      setSearchParams({})
    }
  }

  function requestService(provider, service) {
    navigate(
      `/customer/request?provider=${provider.id}&category=${service.category}`
    )
  }

  const sortedProviders = [...providers].sort((a, b) => {
    if (sortBy === 'experience') {
      return (b.years_experience || 0) - (a.years_experience || 0)
    }

    return (a.business_name || '').localeCompare(
      b.business_name || ''
    )
  })

  return (
    <div className="services-page">

      {/* Page heading */}
      <div className="services-page-heading">
        <div>
          <p className="services-breadcrumb">
            Dashboard / <span>Find Services</span>
          </p>

          <h1>Find Service Providers</h1>

          <p>
            Discover local professionals for your home and business needs.
          </p>
        </div>
      </div>

      <div className="services-layout">

        {/* Filter sidebar */}
        <aside className="services-sidebar">

          <div className="services-filter-heading">
            <h2>Filter services</h2>

            <button
              type="button"
              onClick={() => {
                setSearch('')
                setSearchParams({})
                loadProviders('')
              }}
            >
              Clear all
            </button>
          </div>

          <div className="filter-group">
            <h3>Categories</h3>

            <label className="filter-option">
              <input
                type="radio"
                name="category"
                checked={!selectedCategory}
                onChange={() => handleCategoryChange('')}
              />

              <span>All services</span>
            </label>

            {categories.map((category) => (
              <label className="filter-option" key={category.id}>
                <input
                  type="radio"
                  name="category"
                  checked={selectedCategory === category.slug}
                  onChange={() => handleCategoryChange(category.slug)}
                />

                <span>{category.name}</span>
              </label>
            ))}
          </div>

          <div className="filter-group">
            <h3>Location</h3>

            <p className="filter-note">
              Provider service areas are shown on each listing.
            </p>
          </div>

        </aside>

        {/* Provider listings */}
        <section className="services-results">

          {/* Search and sorting */}
          <div className="services-toolbar">

            <form className="services-search" onSubmit={handleSearch}>
              <input
                type="search"
                placeholder="Search providers or services..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <button type="submit" disabled={loading}>
                Search
              </button>
            </form>

            <div className="services-sort">
              <label htmlFor="provider-sort">Sort by</label>

              <select
                id="provider-sort"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="name">Business name</option>
                <option value="experience">Most experienced</option>
              </select>
            </div>

          </div>

          {/* Active filters */}
          <div className="services-active-filters">
            <span>Showing providers</span>

            {selectedCategory && (
              <button
                type="button"
                onClick={() => handleCategoryChange('')}
              >
                {categories.find(
                  (category) => category.slug === selectedCategory
                )?.name || selectedCategory}

                <span> ×</span>
              </button>
            )}
          </div>

          {/* Error message */}
          {error && (
            <div className="alert alert-danger">
              {error}

              <button
                type="button"
                className="btn btn-sm btn-outline-danger ms-3"
                onClick={() => loadProviders()}
              >
                Try Again
              </button>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="services-loading">
              <div
                className="spinner-border text-success"
                role="status"
              />

              <p>Finding available providers...</p>
            </div>

          ) : sortedProviders.length === 0 ? (

            /* Empty state */
            <div className="services-empty">
              <h2>No providers found</h2>

              <p>
                Try another category or search using a different term.
              </p>

              <button
                type="button"
                className="btn btn-contraktor"
                onClick={() => {
                  setSearch('')
                  setSearchParams({})
                  loadProviders('')
                }}
              >
                View all providers
              </button>
            </div>

          ) : (

            /* Provider cards */
            <div className="provider-listing-grid">

              {sortedProviders.map((provider) => {
                const activeServices = (provider.services || []).filter(
                  (service) => service.is_active
                )

                return (
                  <article
                    className="provider-listing-card"
                    key={provider.id}
                  >

                    {/* Provider photograph */}
                    <div className="provider-listing-image">
                      <img
                        src={getProviderImage(provider)}
                        alt={
                          provider.business_name || 'Service provider'
                        }
                        loading="lazy"
                        onError={(event) => {
                          // Prevent an infinite image-error loop.
                          event.currentTarget.onerror = null

                          // Fall back to the category photograph.
                          event.currentTarget.src =
                            getCategoryFallback(provider)
                        }}
                      />
                    </div>

                    {/* Provider information */}
                    <div className="provider-listing-content">

                      <h2>
                        {provider.business_name ||
                          'Local Service Provider'}
                      </h2>

                      <p className="provider-listing-location">
                        {provider.service_areas ||
                          'Location not specified'}
                      </p>

                      <p className="provider-listing-description">
                        {provider.bio ||
                          'Contact this provider to learn more about their services.'}
                      </p>

                      {provider.years_experience ? (
                        <p className="provider-experience">
                          {provider.years_experience} years of experience
                        </p>
                      ) : null}

                      {/* Services offered */}
                      <div className="provider-service-tags">
                        {activeServices.map((service) => (
                          <span key={service.id}>
                            {service.category_name}
                          </span>
                        ))}
                      </div>

                      {/* Provider actions */}
                      <div className="provider-listing-actions">

                        {activeServices.map((service) => (
                          <button
                            key={service.id}
                            type="button"
                            className="btn btn-contraktor"
                            onClick={() =>
                              requestService(provider, service)
                            }
                          >
                            Request service
                          </button>
                        ))}

                        {provider.phone_number && (
                          <a
                            href={`tel:${provider.phone_number}`}
                            className="provider-contact-link"
                          >
                            Contact provider
                          </a>
                        )}

                      </div>

                    </div>
                  </article>
                )
              })}

            </div>
          )}

        </section>

      </div>
    </div>
  )
}

export default ServicesPage
