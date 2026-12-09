
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

function RegisterPage() {
  const { role } = useParams()
  const navigate = useNavigate()

  const isProvider = role === 'provider'
  const accountType = isProvider ? 'Provider' : 'Customer'

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('The passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        `/api/auth/register/${role}/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        const message = Object.values(data).flat().join(' ')
        throw new Error(message || 'Registration failed.')
      }

      navigate('/verify-email', {
        state: {
          email: formData.email.trim().toLowerCase(),
          role,
        },
      })
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4 p-md-5">

              <div className="text-center mb-4">
                <Link to="/" className="d-inline-block">
                  <img
                    src="/contraktor-logo.png"
                    alt="Contraktor"
                    style={{
                      width: '190px',
                      maxWidth: '100%',
                      height: 'auto',
                      objectFit: 'contain',
                    }}
                  />
                </Link>

                <h2 className="mt-3">
                  Create {accountType} Account
                </h2>

                <p className="text-muted">
                  Register using your email address and password.
                </p>
              </div>

              {error && (
                <div className="alert alert-danger">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">
                    Email address
                  </label>

                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    Password
                  </label>

                  <input
                    type="password"
                    name="password"
                    className="form-control"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength="8"
                    autoComplete="new-password"
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label">
                    Confirm password
                  </label>

                  <input
                    type="password"
                    name="confirmPassword"
                    className="form-control"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    autoComplete="new-password"
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-success w-100"
                  disabled={loading}
                >
                  {loading ? 'Creating account...' : 'Register'}
                </button>
              </form>

              <p className="text-center mt-4 mb-0">
                Already have an account?{' '}
                <Link to={`/${role}/login`}>
                  Login
                </Link>
              </p>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
