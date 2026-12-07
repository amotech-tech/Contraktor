import { Link, useLocation } from 'react-router-dom'

function AccessPage() {
  const location = useLocation()

  const pageNames = {
    '/customer/login': 'Customer Login',
    '/provider/login': 'Provider Login',
    '/admin/login': 'Administrator Login',
  }

  const pageTitle = pageNames[location.pathname] || 'Account Access'

  return (
    <div className="container py-5 text-center">
      <h2>{pageTitle}</h2>

      <p className="text-muted">
        This page is under development.
      </p>

      <Link to="/" className="btn btn-success">
        Return to Home
      </Link>
    </div>
  )
}

export default AccessPage