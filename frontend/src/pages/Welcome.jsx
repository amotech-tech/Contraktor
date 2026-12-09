
import { Link } from 'react-router-dom'

const services = [
  {
    name: 'Plumbing',
    description: 'Repairs, installations and water systems.',
    image:
      'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=85',
    category: 'plumbing',
  },
  {
    name: 'Electrical Services',
    description: 'Electrical repairs, fittings and installations.',
    image:
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=85',
    category: 'electrical-services',
  },
  {
    name: 'Cleaning',
    description: 'Professional home and workplace cleaning.',
    image:
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=85',
    category: 'cleaning',
  },
]

function Welcome() {
  return (
    <div className="welcome-page">

      <nav className="navbar navbar-expand-lg welcome-navbar">
        <div className="container">
          <Link
            to="/"
            className="d-inline-flex align-items-center"
            aria-label="Contraktor home"
          >
            <img
  src="/contraktor-logo.png"
  alt="Contraktor"
  style={{ width: '190px', height: 'auto' }}
/>
          </Link>

          <div className="d-flex align-items-center gap-3">
            <Link
              to="/customer/login"
              className="welcome-login-link d-none d-sm-inline"
            >
              Login
            </Link>

            <Link
              to="/customer/register"
              className="btn btn-contraktor btn-sm"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <main>

        {/* Main introduction */}
        <section className="welcome-main-hero">
          <div className="container">
            <div className="row align-items-center g-5">

              <div className="col-lg-6">
                <span className="welcome-label">
                  Home services made easier
                </span>

                <h1 className="welcome-title mt-4">
                  Find the right professional for your <span>next job.</span>
                </h1>

                <p className="welcome-description">
                  From home repairs to everyday maintenance, Contraktor
                  connects you with local service professionals who can
                  get the job done.
                </p>

                <div className="d-flex flex-wrap gap-3 mt-4">
                  <Link
                    to="/customer/login"
                    className="btn btn-contraktor btn-lg"
                  >
                    Find a Service
                  </Link>

                  <Link
                    to="/provider/register"
                    className="btn btn-outline-contraktor btn-lg"
                  >
                    Join as a Provider
                  </Link>
                </div>

                <p className="welcome-location mt-4">
                  Starting in Kutus, Kirinyaga County
                </p>
              </div>

              <div className="col-lg-6">
                <div className="welcome-hero-image">
                  <img
                    src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1400&q=90"
                    alt="Professional cleaning a modern home"
                  />

                  <div className="welcome-image-caption">
                    <strong>Help for your home and business</strong>
                    <span>Find professionals for everyday jobs.</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Services */}
        <section className="welcome-services section-padding">
          <div className="container">

            <div className="welcome-section-heading">
              <span>WHAT WE HELP WITH</span>
              <h2>Services for the jobs that matter</h2>
              <p>
                Find professionals for repairs, maintenance and
                everyday services.
              </p>
            </div>

            <div className="row g-4 mt-3">
              {services.map((service) => (
                <div className="col-md-4" key={service.name}>
                  <Link
                    to="/customer/login"
                    className="welcome-service-card"
                  >
                    <img src={service.image} alt={service.name} />

                    <div className="welcome-service-content">
                      <h3>{service.name}</h3>
                      <p>{service.description}</p>
                      <span>Explore service</span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* How it works */}
        <section className="welcome-how section-padding">
          <div className="container">

            <div className="welcome-section-heading">
              <span>SIMPLE PROCESS</span>
              <h2>Getting help is straightforward</h2>
              <p>
                A simple way to connect customers with local professionals.
              </p>
            </div>

            <div className="row g-4 mt-3">

              <div className="col-md-4">
                <div className="welcome-step">
                  <span className="step-number">01</span>
                  <h3>Find a service</h3>
                  <p>
                    Browse service categories and discover professionals
                    offering the work you need.
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="welcome-step">
                  <span className="step-number">02</span>
                  <h3>Send a request</h3>
                  <p>
                    Describe your job, provide your location and send
                    a request to a suitable provider.
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="welcome-step">
                  <span className="step-number">03</span>
                  <h3>Connect with a provider</h3>
                  <p>
                    Follow your request and receive updates from
                    the service provider.
                  </p>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Join Contraktor */}
        <section className="welcome-join section-padding">
          <div className="container">

            <div className="welcome-section-heading">
              <span>JOIN CONTRAKTOR</span>
              <h2>Are you looking for work or looking for help?</h2>
            </div>

            <div className="row g-4 mt-3">

              <div className="col-md-6">
                <div className="welcome-join-card">
                  <h3>Find a professional</h3>
                  <p>
                    Browse local service providers and send requests
                    for the work you need done.
                  </p>
                  <Link to="/customer/register" className="btn btn-contraktor">
                    Create Customer Account
                  </Link>
                </div>
              </div>

              <div className="col-md-6">
                <div className="welcome-join-card">
                  <h3>Grow your service business</h3>
                  <p>
                    Create a professional profile, showcase your services
                    and connect with potential customers.
                  </p>
                  <Link
                    to="/provider/register"
                    className="btn btn-outline-contraktor"
                  >
                    Register as a Provider
                  </Link>
                </div>
              </div>

            </div>
          </div>
        </section>

      </main>

      <footer className="welcome-footer">
        <div className="container">
          <div className="row align-items-center g-3">

            <div className="col-md-6">
              <img
                src="/contraktor-logo.png"
                alt="Contraktor"
                style={{
                  width: '125px',
                  height: '85px',
                  objectFit: 'contain',
                  marginBottom: '8px',
                }}
              />
              <p className="mb-0">
                Connecting customers with local service professionals.
              </p>
            </div>

            <div className="col-md-6 text-md-end">
              <Link to="/admin/login" className="welcome-admin-link">
                Administrator
              </Link>
              <p className="mb-0 mt-2">
                <small>
                  © {new Date().getFullYear()} Contraktor. All rights reserved.
                </small>
              </p>
            </div>

          </div>
        </div>
      </footer>

    </div>
  )
}

export default Welcome
