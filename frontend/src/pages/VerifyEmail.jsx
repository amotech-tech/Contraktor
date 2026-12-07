
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

function VerifyEmail() {
  const location = useLocation()
  const navigate = useNavigate()

  const email = location.state?.email || ''
  const role = location.state?.role || 'customer'

  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleVerify(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/verify-email/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, code }),
      })

      const data = await response.json()

      if (!response.ok) {
        const errorMessage = Object.values(data).flat().join(' ')
        throw new Error(errorMessage || 'Verification failed.')
      }

      setMessage('Your email has been verified successfully.')

      setTimeout(() => {
        navigate(`/${role}/login`)
      }, 1500)
    } catch (err) {
      setError(err.message || 'Verification failed.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setError('')
    setMessage('')

    try {
      const response = await fetch('/api/auth/resend-verification/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        const errorMessage = Object.values(data).flat().join(' ')
        throw new Error(errorMessage || 'Could not resend the code.')
      }

      setMessage(data.detail || 'If the account is eligible, a new code has been sent.')
    } catch (err) {
      setError(err.message || 'Could not resend the code.')
    }
  }

  if (!email) {
    return (
      <div className="container py-5 text-center">
        <h2>Email verification</h2>
        <p>Please register first to receive a verification code.</p>
        <Link to="/" className="btn btn-success">
          Return home
        </Link>
      </div>
    )
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4 p-md-5">
              <h2 className="text-center mb-3">Verify your email</h2>

              <p className="text-muted text-center">
                Enter the six-digit verification code sent to:
              </p>

              <p className="text-center fw-bold">{email}</p>

              {error && (
                <div className="alert alert-danger">{error}</div>
              )}

              {message && (
                <div className="alert alert-success">{message}</div>
              )}

              <form onSubmit={handleVerify}>
                <div className="mb-4">
                  <label className="form-label">
                    Six-digit verification code
                  </label>

                  <input
                    type="text"
                    className="form-control text-center fs-4"
                    value={code}
                    onChange={(event) =>
                      setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    placeholder="000000"
                    inputMode="numeric"
                    maxLength="6"
                    pattern="[0-9]{6}"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-success w-100"
                  disabled={loading || code.length !== 6}
                >
                  {loading ? 'Verifying...' : 'Verify email'}
                </button>
              </form>

              <div className="text-center mt-3">
                <button
                  type="button"
                  className="btn btn-link"
                  onClick={handleResend}
                >
                  Resend verification code
                </button>
              </div>

              <p className="text-center mt-2 mb-0">
                <Link to="/">Return to home</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VerifyEmail
