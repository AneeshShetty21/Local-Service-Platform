
import { useState, useEffect } from "react";
import "./App.css";

const providers = [
  {
    name: "Ravi Kumar",
    service: "Plumbing",
    category: "Home Maintenance",
    rating: "4.9",
    price: "From ₹299",
    initials: "RK",
  },
  {
    name: "Priya Services",
    service: "Home Cleaning",
    category: "Cleaning Services",
    rating: "4.8",
    price: "From ₹499",
    initials: "PS",
  },
  {
    name: "Arun Electricals",
    service: "Electrical Repair",
    category: "Home Maintenance",
    rating: "4.9",
    price: "From ₹249",
    initials: "AE",
  },
];

const categoryIcons = {
  "Home Maintenance": "🔧",
  "Cleaning Services": "🧹",
  "Appliance Repair": "🛠️",
  "Moving and Relocation": "🚚",
  "Other Local Services": "🏠",
};

function App() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedService, setSelectedService] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null);

  const [showBooking, setShowBooking] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");

  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");

  // Fetch services from MongoDB
  useEffect(() => {
    async function fetchServices() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/services"
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load services");
        }

        setServices(data.services);
      } catch (error) {
        setServicesError(error.message);
      } finally {
        setServicesLoading(false);
      }
    }

    fetchServices();
  }, []);

  // Generate categories dynamically
  const categories = [
    ...new Set(services.map((service) => service.category)),
  ].map((category) => ({
    name: category,
    icon: categoryIcons[category] || "🛠️",
    description: `${services.filter(
      (service) => service.category === category
    ).length} services available`,
  }));

  // Filter categories
  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase())
  );

  // Filter individual services by selected category
  const filteredServices = services.filter(
    (service) =>
      service.category === selectedCategory &&
      (
        service.name.toLowerCase().includes(search.toLowerCase()) ||
        service.description.toLowerCase().includes(search.toLowerCase())
      )
  );

  // Filter providers
  const filteredProviders = providers.filter((provider) => {
    const matchesSearch =
      provider.name.toLowerCase().includes(search.toLowerCase()) ||
      provider.service.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      provider.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  function handleSearch(event) {
    event.preventDefault();
    setSelectedCategory("All");
    setSelectedService(null);
    setSelectedProvider(null);
  }

  // Select a category
  function handleCategoryClick(categoryName) {
    setSearch("");
    setSelectedCategory(categoryName);
    setSelectedService(null);
    setSelectedProvider(null);
  }

  // Select an individual service
  function handleServiceClick(service) {
    setSelectedService(service);
    setSelectedProvider(null);
  }

  return (
    <div className="app">
      {/* Navbar */}
      <header className="navbar">
        <a className="brand" href="#home">
          <span className="brand-icon">S</span>
          <span>
            Service<span className="brand-accent">Spot</span>
          </span>
        </a>

        <nav className="nav-links">
          <a href="#services">Services</a>
          <a href="#providers">Find providers</a>
        </nav>

        <button
          className="provider-button"
          onClick={() =>
            alert("Provider registration will be added in a future step!")
          }
        >
          Become a provider
        </button>
      </header>

      <main>
        {/* Hero Section */}
        <section className="hero" id="home">
          <span className="eyebrow">
            YOUR NEIGHBOURHOOD, MADE EASIER
          </span>

          <h1>
            Local help.
            <br />
            <span>Right when you need it.</span>
          </h1>

          <p className="hero-description">
            Discover trusted professionals for everyday tasks, home repairs
            and more, all in one place.
          </p>

          <form className="search-form" onSubmit={handleSearch}>
            <label className="search-box">
              <span>⌕</span>

              <input
                type="search"
                placeholder="Try plumbing, cleaning..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>

            <button type="submit" className="search-button">
              Search services
            </button>
          </form>

          <p className="search-note">
            Simple booking · Local professionals · Convenient service
          </p>
        </section>

        {/* Services Section */}
        <section className="section" id="services">
          <div className="section-heading">
            <div>
              <span className="eyebrow">WHAT DO YOU NEED?</span>
              <h2>Explore services</h2>
              <p>Find the right person for the job.</p>
            </div>

            <span className="section-count">
              {services.length} services
            </span>
          </div>

          {servicesLoading && (
            <p className="empty-state">Loading services...</p>
          )}

          {servicesError && (
            <p className="empty-state" role="alert">
              {servicesError}
            </p>
          )}

          {!servicesLoading && !servicesError && (
            <>
              {/* Category Cards */}
              <div className="category-grid">
                {filteredCategories.map((category) => (
                  <button
                    className="category-card"
                    key={category.name}
                    onClick={() =>
                      handleCategoryClick(category.name)
                    }
                  >
                    <span className="category-icon">
                      {category.icon}
                    </span>

                    <span className="category-name">
                      {category.name}
                    </span>

                    <span className="category-description">
                      {category.description}
                    </span>
                  </button>
                ))}
              </div>

              {filteredCategories.length === 0 &&
                selectedCategory === "All" && (
                  <p className="empty-state">
                    No categories match your search. Try another keyword.
                  </p>
                )}

              {/* Individual Services */}
              {selectedCategory !== "All" && (
                <div className="service-list">
                  <div className="section-heading">
                    <div>
                      <span className="eyebrow">
                        AVAILABLE SERVICES
                      </span>

                      <h2>{selectedCategory}</h2>

                      <p>
                        Choose the service you need.
                      </p>
                    </div>

                    <button
                      className="text-button"
                      onClick={() => {
                        setSelectedCategory("All");
                        setSelectedService(null);
                        setSearch("");
                      }}
                    >
                      Back to categories ↗
                    </button>
                  </div>

                  <div className="category-grid">
                    {filteredServices.map((service) => (
                      <button
                        className="category-card"
                        key={service._id}
                        onClick={() => handleServiceClick(service)}
                      >
                        <span className="category-icon">
                          🛠️
                        </span>

                        <span className="category-name">
                          {service.name}
                        </span>

                        <span className="category-description">
                          {service.description ||
                            "Professional local service"}
                        </span>
                      </button>
                    ))}
                  </div>

                  {filteredServices.length === 0 && (
                    <p className="empty-state">
                      No services found in this category.
                    </p>
                  )}

                  {/* Selected Service Details */}
                  {selectedService && (
                    <div className="provider-details">
                      <h2>{selectedService.name}</h2>

                      <p>
                        Category: {selectedService.category}
                      </p>

                      <p>
                        {selectedService.description}
                      </p>

                      <button
                        className="search-button"
                        onClick={() => {
                          document
                            .getElementById("providers")
                            ?.scrollIntoView({ behavior: "smooth" });
                        }}
                      >
                        Explore providers
                      </button>

                      <button
                        className="view-button"
                        onClick={() => setSelectedService(null)}
                      >
                        Back to services
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </section>

        {/* Providers Section */}
        <section
          className="section providers-section"
          id="providers"
        >
          <div className="section-heading">
            <div>
              <span className="eyebrow">MEET THE PROFESSIONALS</span>
              <h2>Featured providers</h2>
              <p>
                Discover professionals for your everyday needs.
              </p>
            </div>

            <button
              className="text-button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
                setSelectedService(null);
                setSelectedProvider(null);
              }}
            >
              Clear filters ↗
            </button>
          </div>

          {selectedCategory !== "All" && (
            <p className="filter-note">
              Showing providers for:{" "}
              <strong>{selectedCategory}</strong>
            </p>
          )}

          <div className="provider-grid">
            {filteredProviders.map((provider) => (
              <article
                className="provider-card"
                key={provider.name}
              >
                <div className="provider-top">
                  <div className="provider-avatar">
                    {provider.initials}
                  </div>

                  <span className="rating">
                    ★ {provider.rating}
                  </span>
                </div>

                <h3>{provider.name}</h3>

                <p className="provider-service">
                  {provider.service}
                </p>

                <div className="provider-bottom">
                  <span>{provider.price}</span>

                  <button
                    className="view-button"
                    onClick={() => setSelectedProvider(provider)}
                  >
                    View
                  </button>
                </div>
              </article>
            ))}
          </div>

          {filteredProviders.length === 0 && (
            <p className="empty-state">
              No providers found. Try another search or clear your filters.
            </p>
          )}

          {/* Provider Details */}
          {selectedProvider && (
            <div className="provider-details">
              <h2>Provider Details</h2>

              <h3>{selectedProvider.name}</h3>

              <p>Service: {selectedProvider.service}</p>

              <p>Rating: ★ {selectedProvider.rating}</p>

              <p>{selectedProvider.price}</p>

              <button
                className="search-button"
                onClick={() => setShowBooking(true)}
              >
                Book Service
              </button>

              <button
                className="view-button"
                onClick={() => setSelectedProvider(null)}
              >
                Back to providers
              </button>
            </div>
          )}

          {/* Booking Form */}
          {showBooking && selectedProvider && (
            <div className="provider-details">
              <h2>Book a Service</h2>

              <p>
                Provider:{" "}
                <strong>{selectedProvider.name}</strong>
              </p>

              <p>Service: {selectedProvider.service}</p>

              <form
                onSubmit={async (event) => {
                  event.preventDefault();

                  setBookingLoading(true);
                  setBookingError("");

                  const form = event.currentTarget;
                  const formData = new FormData(form);

                  const bookingData = {
                    customerName: formData.get("customerName"),
                    address: formData.get("address"),
                    service: selectedProvider.service,
                    bookingDate: formData.get("date"),
                    requirements: formData.get("requirements"),
                  };

                  try {
                    const response = await fetch(
                      "http://localhost:5000/api/bookings",
                      {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                        },
                        body: JSON.stringify(bookingData),
                      }
                    );

                    const data = await response.json();

                    if (!response.ok || !data.success) {
                      throw new Error(
                        data.message || "Booking failed."
                      );
                    }

                    alert("Booking saved successfully!");

                    form.reset();
                    setShowBooking(false);
                  } catch (error) {
                    setBookingError(
                      error.message ||
                        "Could not connect to the backend."
                    );
                  } finally {
                    setBookingLoading(false);
                  }
                }}
              >
                <label>
                  Your name

                  <input
                    type="text"
                    name="customerName"
                    placeholder="Enter your full name"
                    required
                  />
                </label>

                <label>
                  Service address

                  <input
                    type="text"
                    name="address"
                    placeholder="Enter your address"
                    required
                  />
                </label>

                <label>
                  Preferred date

                  <input
                    type="date"
                    name="date"
                    min={new Date().toLocaleDateString("en-CA")}
                    required
                  />
                </label>

                <label>
                  Additional requirements

                  <textarea
                    name="requirements"
                    placeholder="Describe what you need (optional)"
                    rows="3"
                  />
                </label>

                {bookingError && (
                  <p role="alert" style={{ color: "red" }}>
                    {bookingError}
                  </p>
                )}

                <button
                  type="submit"
                  className="search-button"
                  disabled={bookingLoading}
                >
                  {bookingLoading
                    ? "Submitting..."
                    : "Submit Booking"}
                </button>

                <button
                  type="button"
                  className="view-button"
                  onClick={() => {
                    setShowBooking(false);
                    setBookingError("");
                  }}
                >
                  Cancel
                </button>
              </form>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <a className="brand" href="#home">
          <span className="brand-icon">S</span>

          <span>
            Service<span className="brand-accent">Spot</span>
          </span>
        </a>

        <p>Making local services easier to find.</p>

        <span>© 2026 ServiceSpot · Project prototype</span>
      </footer>
    </div>
  );
}

export default App;
