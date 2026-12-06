
import { useEffect, useState } from "react";

function ProviderRegister() {
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [servicesError, setServicesError] = useState("");

  const [formLoading, setFormLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    services: [],
    experienceYears: "",
    city: "",
    serviceAreas: "",
    description: "",
  });

  // Fetch available services from backend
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
      } catch (err) {
        setServicesError(err.message);
      } finally {
        setLoadingServices(false);
      }
    }

    fetchServices();
  }, []);

  // Handle normal input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Handle service checkbox selection
  function handleServiceChange(serviceId) {
    setFormData((previous) => ({
      ...previous,
      services: previous.services.includes(serviceId)
        ? previous.services.filter((id) => id !== serviceId)
        : [...previous.services, serviceId],
    }));
  }

  // Submit registration form
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");
    setFormLoading(true);

    const registrationData = {
      ...formData,
      experienceYears: Number(formData.experienceYears),
      serviceAreas: formData.serviceAreas
        .split(",")
        .map((area) => area.trim())
        .filter(Boolean),
    };

    try {
      const response = await fetch(
        "http://localhost:5000/api/providers/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(registrationData),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Registration failed");
      }

      setMessage(data.message);

      setFormData({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        services: [],
        experienceYears: "",
        city: "",
        serviceAreas: "",
        description: "",
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  }

  return (
    <div className="provider-register-page">
      <div className="provider-register-container">

        <div className="register-heading">
          <span className="eyebrow">JOIN SERVICESPOT</span>

          <h1>Become a Service Provider</h1>

          <p>
            Register your professional services and connect
            with customers in your city.
          </p>
        </div>

        {message && (
          <p className="success-message" role="status">
            {message}
          </p>
        )}

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="provider-register-form">

          <h3>Personal Information</h3>

          <label>
            Full Name
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              minLength="3"
              maxLength="50"
              required
            />
          </label>

          <label>
            Email Address
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </label>

          <label>
            Phone Number
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              pattern="\+?[0-9]{10,15}"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              minLength="8"
              required
            />
          </label>

          <h3>Professional Information</h3>

          <label>
            Select Services You Provide
          </label>

          {loadingServices && (
            <p>Loading available services...</p>
          )}

          {servicesError && (
            <p className="error-message">
              {servicesError}
            </p>
          )}

          {!loadingServices && !servicesError && (
            <div className="provider-service-options">
              {services.map((service) => (
                <label
                  className="provider-service-option"
                  key={service._id}
                >
                  <input
                    type="checkbox"
                    checked={formData.services.includes(service._id)}
                    onChange={() => handleServiceChange(service._id)}
                  />

                  {service.name}
                </label>
              ))}
            </div>
          )}

          <label>
            Years of Experience
            <input
              type="number"
              name="experienceYears"
              value={formData.experienceYears}
              onChange={handleChange}
              placeholder="Example: 3"
              min="0"
              max="60"
              step="1"
              required
            />
          </label>

          <label>
            City
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Example: Bengaluru"
              required
            />
          </label>

          <label>
            Service Areas
            <input
              type="text"
              name="serviceAreas"
              value={formData.serviceAreas}
              onChange={handleChange}
              placeholder="Whitefield, Marathahalli, Indiranagar"
            />
            <small>Separate multiple areas with commas.</small>
          </label>

          <label>
            About Your Services
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your experience and services..."
              rows="4"
              maxLength="500"
            />
          </label>

          <button
            type="submit"
            className="search-button"
            disabled={
              formLoading ||
              loadingServices ||
              !!servicesError ||
              services.length === 0
            }
          >
            {formLoading
              ? "Registering..."
              : "Submit Registration"}
          </button>

        </form>

        <p className="registration-note">
          Your account will remain pending until an admin
          reviews and approves your application.
        </p>

      </div>
    </div>
  );
}

export default ProviderRegister;
