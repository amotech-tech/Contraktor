
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { apiRequest } from '../api'

function ForgotPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const requestedRole = searchParams.get('role')
  const role = ['customer', 'provider'].includes(requestedRole)
    ? requestedRole
    : 'customer'

  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRequestCode(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const response = await apiRequest('/auth/forgot-password/', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      })

      setMessage(response.detail)
      setStep('reset')
    } catch (err) {
      setError(err.message || 'Unable to request a password-reset code.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (code.length !== 6 || !/^\d{6}$/.test(code)) {
      setError('Enter the six-digit verification code.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('The passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await apiRequest('/auth/reset-password/', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      })

      setMessage(response.detail)

      setTimeout(() => {
        navigate(`/${role}/login`, {
          state: { message: 'Password reset successfully. Please log in.' },
        })
      }, 1800)
    } catch (err) {
      setError(err.message || 'Unable to reset your password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-5">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4 p-md-5">

              <div className="text-center mb-4">
                <Link
                  to="/"
                  className="text-decoration-none fw-bold fs-3"
                  style={{ color: '#12304a' }}
                >
                  Contraktor
                </Link>

                <h2 className="mt-3">
                  {step === 'email'
                    ? 'Forgot your password?'
                    : 'Reset your password'}
                </h2>

                <p className="text-muted">
                  {step === 'email'
                    ? 'Enter your registered email address and we will send you a password-reset code.'
                    : 'Enter the six-digit code sent to your email and choose a new password.'}
                </p>
              </div>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              {message && (
                <div className="alert alert-success" role="alert">
                  {message}
                </div>
              )}

              {step === 'email' && (
                <form onSubmit={handleRequestCode}>
                  <div className="mb-4">
                    <label className="form-label">
                      Email address
                    </label>

                    <input
                      type="email"
                      className="form-control"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="Enter your registered email"
                      autoComplete="email"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-success w-100"
                    disabled={loading}
                  >
                    {loading ? 'Sending code...' : 'Send reset code'}
                  </button>
                </form>
              )}

              {step === 'reset' && (
                <form onSubmit={handleResetPassword}>
                  <div className="mb-3">
                    <label className="form-label">
                      Email address
                    </label>

                    <input
                      type="email"
                      className="form-control"
                      value={email}
                      disabled
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Six-digit verification code
                    </label>

                    <input
                      type="text"
                      className="form-control"
                      value={code}
                      onChange={(event) => {
                        const value = event.target.value
                          .replace(/\D/g, '')
                          .slice(0, 6)

                        setCode(value)
                      }}
                      placeholder="Enter your six-digit code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      New password
                    </label>

                    <input
                      type="password"
                      className="form-control"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      placeholder="Enter your new password"
                      autoComplete="new-password"
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label">
                      Confirm new password
                    </label>

                    <input
                      type="password"
                      className="form-control"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder="Confirm your new password"
                      autoComplete="new-password"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-success w-100"
                    disabled={loading}
                  >
                    {loading ? 'Resetting password...' : 'Reset password'}
                  </button>

                  <div className="text-center mt-3">
                    <button
                      type="button"
                      className="btn btn-link text-decoration-none"
                      onClick={() => {
                        setStep('email')
                        setCode('')
                        setNewPassword('')
                        setConfirmPassword('')
                        setMessage('')
                        setError('')
                      }}
                    >
                      Change email address
                    </button>
                  </div>
                </form>
              )}

              <div className="text-center mt-4">
                <Link
                  to={`/${role}/login`}
                  className="text-decoration-none"
                >
                  Back to login
                </Link>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
