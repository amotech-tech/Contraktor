
import { useState } from 'react'
import {
  Link,
  useNavigate,
  useParams,
  useLocation,
} from 'react-router-dom'

function LoginPage() {
  const { role } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const validRole = ['customer', 'provider'].includes(role)
  const accountType = role === 'provider' ? 'Provider' : 'Customer'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!validRole) {
      setError('Invalid login page.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail ||
          'Invalid email or password. Check your details and try again.'
        )
      }

      if (data.role !== role.toUpperCase()) {
        throw new Error(
          `This account is not registered as a ${accountType.toLowerCase()}.`
        )
      }

      localStorage.setItem('accessToken', data.access)
      localStorage.setItem('refreshToken', data.refresh)
      localStorage.setItem('userRole', data.role)

      if (data.role === 'CUSTOMER') {
        navigate('/customer/dashboard')
      } else if (data.role === 'PROVIDER') {
        navigate('/provider/dashboard')
      }
    } catch (err) {
      setError(err.message || 'Unable to log in.')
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
                  {accountType} Login
                </h2>

                <p className="text-muted">
                  Sign in to your Contraktor account.
                </p>
              </div>

              {location.state?.message && (
                <div className="alert alert-success" role="alert">
                  {location.state.message}
                </div>
              )}

              {error && (
                <div className="alert alert-danger" role="alert">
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
                    className="form-control"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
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
                    className="form-control"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    autoComplete="current-password"
                  />
                </div>

                <div className="text-end mb-3">
                  <Link
                    to={`/forgot-password?role=${role}`}
                    className="text-decoration-none"
                  >
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  className="btn btn-success w-100"
                  disabled={loading}
                >
                  {loading ? 'Signing in...' : 'Login'}
                </button>
              </form>

              <p className="text-center mt-4 mb-0">
                Don't have an account?{' '}
                <Link to={`/${role}/register`}>
                  Register
                </Link>
              </p>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
