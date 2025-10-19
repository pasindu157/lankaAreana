import React, { useState, useEffect, useRef } from 'react';
import Header from './Header';
import './styles/home.css';
import cricket from '../../images/cricket.jpg';
import basketball from '../../images/basketball.jpg';
import soccer from '../../images/soccer.jpg';
import tennis from '../../images/tennis.jpg';
import volleyball from '../../images/volleyball.jpg';
import equipment from '../../images/equipment.png';
import users from '../../images/users.png';
import uniform from '../../images/uniform.png';
import match from '../../images/match.png';
import performance from '../../images/performance.png';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faLocationDot, 
  faArrowRight, 
  faStar, 
  faPlayCircle, 
  faCheckCircle, 
  faUsers, 
  faTrophy, 
  faCalendarAlt,
  faHeart,
  faShieldAlt,
  faRocket,
  faGlobe,
  faMobileAlt,
  faClock,
  faAward,
  faChartLine,
  faHandshake,
  faGamepad,
  faMedal,
  faFire,
  faThumbsUp,
  faQuoteLeft,
  faChevronRight,
  faChevronLeft
} from '@fortawesome/free-solid-svg-icons';

export default function Home() {
  const images = [cricket, basketball, soccer, tennis, volleyball];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const heroRef = useRef(null);
  const featuresRef = useRef(null);
  const statsRef = useRef(null);

  // Auto slide every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) =>
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);
    return () => clearInterval(interval);
  }, [images.length]);

  // Intersection Observer for animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (heroRef.current) {
      observer.observe(heroRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Auto-rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const stats = [
    { number: "10K+", label: "Active Users", icon: faUsers },
    { number: "500+", label: "Venues", icon: faLocationDot },
    { number: "2K+", label: "Coaches", icon: faTrophy },
    { number: "50K+", label: "Bookings", icon: faCalendarAlt }
  ];

  const features = [
    {
      icon: <FontAwesomeIcon icon={faLocationDot} size='2x' />,
      title: "Smart Venue Booking",
      description: "Discover and book premium sports facilities with real-time availability, instant confirmation, and seamless payment processing.",
      color: "var(--primary)",
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
    },
    {
      icon: <FontAwesomeIcon icon={faGamepad} size='2x' />,
      title: "Equipment Rental",
      description: "Access high-quality sports equipment and gear with flexible rental options, maintenance tracking, and delivery services.",
      color: "var(--secondary)",
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
    },
    {
      icon: <FontAwesomeIcon icon={faTrophy} size='2x' />,
      title: "Expert Coaching",
      description: "Connect with certified coaches and trainers who specialize in various sports to elevate your performance and skills.",
      color: "var(--accent)",
      gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
    },
    {
      icon: <FontAwesomeIcon icon={faMedal} size='2x' />,
      title: "Custom Uniforms",
      description: "Design and order professional team uniforms with custom logos, colors, and branding for a unified team identity.",
      color: "#ef4444",
      gradient: "linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)"
    },
    {
      icon: <FontAwesomeIcon icon={faHandshake} size='2x' />,
      title: "Smart Matchmaking",
      description: "Find opponents and teammates of similar skill levels for competitive matches and friendly games.",
      color: "#8b5cf6",
      gradient: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)"
    },
    {
      icon: <FontAwesomeIcon icon={faChartLine} size='2x' />,
      title: "Performance Analytics",
      description: "Track your progress with detailed analytics, performance metrics, and personalized insights for continuous improvement.",
      color: "#06b6d4",
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
    }
  ];

  const testimonials = [
    {
      name: "Janaka Samarasinghe",
      role: "Professional Basketball Coach",
      content: "LankaArena has revolutionized how I manage my training sessions. The venue booking system is incredibly intuitive and the real-time availability makes planning so much easier.",
      rating: 5,
      avatar: "JS",
      verified: true
    },
    {
      name: "Hemantha Bandara",
      role: "Tennis Player & Coach",
      content: "I found the perfect coach through this platform and my game has improved dramatically in just 3 months. The quality of coaches here is exceptional.",
      rating: 5,
      avatar: "HB",
      verified: true
    },
    {
      name: "Inuka Sathsara",
      role: "Sports Team Manager",
      content: "The equipment rental service saved our tournament when we had last-minute gear issues. The platform's reliability and customer support are outstanding.",
      rating: 5,
      avatar: "IS",
      verified: true
    },
    {
      name: "Priyanka Fernando",
      role: "Fitness Enthusiast",
      content: "As someone new to sports, LankaArena made it so easy to find venues and coaches. The community here is welcoming and supportive.",
      rating: 5,
      avatar: "PF",
      verified: true
    }
  ];

  const benefits = [
    { icon: faShieldAlt, text: "Secure & Reliable" },
    { icon: faMobileAlt, text: "Mobile Friendly" },
    { icon: faClock, text: "24/7 Support" },
    { icon: faGlobe, text: "Nationwide Coverage" }
  ];

  return (
    <div className="home-light-theme">
      <Header />
      <div className="home-container">
        {/* Hero Section */}
        <section className="hero-section" ref={heroRef}>
          <div className="hero-background">
            <div className="slider-container">
              <div className="slider">
                <div
                  className="slider-inner"
                  style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                >
                  {images.map((img, idx) => (
                    <div key={idx} className="slide">
                      <img src={img} alt={`sport-${idx}`} />
                      <div className="slide-overlay"></div>
                    </div>
                  ))}
                </div>
                
                {/* Navigation dots */}
                <div className="slider-dots">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      className={`dot ${currentIndex === idx ? "active" : ""}`}
                      onClick={() => setCurrentIndex(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                    />
                  ))}
                </div>

                {/* Navigation arrows */}
                <button 
                  className="slider-nav prev"
                  onClick={() => setCurrentIndex(currentIndex === 0 ? images.length - 1 : currentIndex - 1)}
                  aria-label="Previous slide"
                >
                  <FontAwesomeIcon icon={faChevronLeft} />
                </button>
                <button 
                  className="slider-nav next"
                  onClick={() => setCurrentIndex(currentIndex === images.length - 1 ? 0 : currentIndex + 1)}
                  aria-label="Next slide"
                >
                  <FontAwesomeIcon icon={faChevronRight} />
                </button>
              </div>
            </div>
          </div>

          <div className="hero-content">
            <div className="hero-badge">
              <FontAwesomeIcon icon={faRocket} />
              <span>Revolutionizing Sports in Sri Lanka</span>
            </div>
            <h1 className="hero-title">
              Your Gateway to 
              <span className="highlight"> Professional Sports</span>
            </h1>
            <p className="hero-subtitle">
              Connect, compete, and excel with LankaArena's comprehensive sports platform. 
              Book venues, find coaches, rent equipment, and join a thriving community of athletes.
            </p>
            <div className="hero-buttons">
              <button className="btn-primary">
                <FontAwesomeIcon icon={faRocket} />
                Get Started Free
                <FontAwesomeIcon icon={faArrowRight} />
              </button>
              <button className="btn-secondary">
                <FontAwesomeIcon icon={faPlayCircle} />
                Watch Demo
              </button>
            </div>
            <div className="hero-benefits">
              {benefits.map((benefit, index) => (
                <div key={index} className="benefit-item">
                  <FontAwesomeIcon icon={benefit.icon} />
                  <span>{benefit.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="stats-section" ref={statsRef}>
          <div className="container">
            <div className="stats-grid">
              {stats.map((stat, index) => (
                <div key={index} className="stat-card">
                  <div className="stat-icon">
                    <FontAwesomeIcon icon={stat.icon} />
                  </div>
                  <div className="stat-content">
                    <h3 className="stat-number">{stat.number}</h3>
                    <p className="stat-label">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="features-section" ref={featuresRef}>
          <div className="container">
            <div className="section-header">
              <div className="section-badge">
                <FontAwesomeIcon icon={faAward} />
                <span>Why Choose LankaArena</span>
              </div>
              <h2>Everything You Need for Sports Excellence</h2>
              <p>Our comprehensive platform brings together all the tools and services you need to succeed in your sporting journey</p>
            </div>
            
            <div className="features-grid">
              {features.map((feature, index) => (
                <div key={index} className="feature-card" style={{ '--delay': `${index * 0.1}s` }}>
                  <div className="feature-card-inner">
                    <div 
                      className="feature-icon"
                      style={{ 
                        background: feature.gradient,
                        color: 'white'
                      }}
                    >
                      {feature.icon}
                    </div>
                    <div className="feature-content">
                      <h3>{feature.title}</h3>
                      <p>{feature.description}</p>
                      <button className="feature-link">
                        Learn More
                        <FontAwesomeIcon icon={faArrowRight} />
                      </button>
                    </div>
                    <div className="feature-decoration"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="testimonials-section">
          <div className="container">
            <div className="section-header">
              <div className="section-badge">
                <FontAwesomeIcon icon={faHeart} />
                <span>What Our Community Says</span>
              </div>
              <h2>Trusted by Athletes & Coaches</h2>
              <p>Join thousands of satisfied users who have transformed their sports experience with LankaArena</p>
            </div>
            
            <div className="testimonials-container">
              <div className="testimonials-carousel">
                {testimonials.map((testimonial, index) => (
                  <div 
                    key={index} 
                    className={`testimonial-card ${activeTestimonial === index ? 'active' : ''}`}
                  >
                    <div className="testimonial-content">
                      <div className="quote-icon">
                        <FontAwesomeIcon icon={faQuoteLeft} />
                      </div>
                      <p className="testimonial-text">"{testimonial.content}"</p>
                      <div className="testimonial-rating">
                        {[...Array(5)].map((_, i) => (
                          <FontAwesomeIcon 
                            key={i} 
                            icon={faStar} 
                            className={i < testimonial.rating ? "star filled" : "star"} 
                          />
                        ))}
                      </div>
                    </div>
                    <div className="testimonial-author">
                      <div className="author-avatar">
                        {testimonial.avatar}
                      </div>
                      <div className="author-info">
                        <h4>{testimonial.name}</h4>
                        <span>{testimonial.role}</span>
                        {testimonial.verified && (
                          <div className="verified-badge">
                            <FontAwesomeIcon icon={faCheckCircle} />
                            <span>Verified</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="testimonial-indicators">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    className={`indicator ${activeTestimonial === index ? 'active' : ''}`}
                    onClick={() => setActiveTestimonial(index)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="cta-section">
          <div className="cta-background">
            <div className="cta-pattern"></div>
          </div>
          <div className="container">
            <div className="cta-content">
              <div className="cta-badge">
                <FontAwesomeIcon icon={faFire} />
                <span>Ready to Get Started?</span>
              </div>
              <h2>Join the Sports Revolution Today</h2>
              <p>Experience the future of sports management with LankaArena's cutting-edge platform. Start your journey towards sporting excellence.</p>
              <div className="cta-buttons">
                <button className="btn-primary large">
                  <FontAwesomeIcon icon={faRocket} />
                  Start Your Journey
                  <FontAwesomeIcon icon={faArrowRight} />
                </button>
                <button className="btn-outline large">
                  <FontAwesomeIcon icon={faHandshake} />
                  Contact Sales
                </button>
              </div>
              <div className="cta-features">
                <div className="cta-feature">
                  <FontAwesomeIcon icon={faCheckCircle} />
                  <span>Free to get started</span>
                </div>
                <div className="cta-feature">
                  <FontAwesomeIcon icon={faCheckCircle} />
                  <span>No credit card required</span>
                </div>
                <div className="cta-feature">
                  <FontAwesomeIcon icon={faCheckCircle} />
                  <span>24/7 customer support</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="footer">
          <div className="container">
            <div className="footer-content">
              <div className="footer-brand">
                <h3>LankaArena</h3>
                <p>Revolutionizing sports culture in Sri Lanka through technology and community.</p>
                <div className="footer-social">
                  <button aria-label="Facebook">
                    <FontAwesomeIcon icon={faGlobe} />
                  </button>
                  <button aria-label="Twitter">
                    <FontAwesomeIcon icon={faGlobe} />
                  </button>
                  <button aria-label="Instagram">
                    <FontAwesomeIcon icon={faGlobe} />
                  </button>
                </div>
              </div>
              <div className="footer-links">
                <div className="footer-column">
                  <h4>Platform</h4>
                  <a href="#venues">Venues</a>
                  <a href="#coaches">Coaches</a>
                  <a href="#equipment">Equipment</a>
                  <a href="#matches">Matches</a>
                </div>
                <div className="footer-column">
                  <h4>Support</h4>
                  <a href="#help">Help Center</a>
                  <a href="#contact">Contact Us</a>
                  <a href="#privacy">Privacy Policy</a>
                  <a href="#terms">Terms of Service</a>
                </div>
                <div className="footer-column">
                  <h4>Company</h4>
                  <a href="#about">About Us</a>
                  <a href="#careers">Careers</a>
                  <a href="#blog">Blog</a>
                  <a href="#press">Press</a>
                </div>
              </div>
            </div>
            <div className="footer-bottom">
              <p>&copy; 2024 LankaArena. All rights reserved. Revolutionizing sports in Sri Lanka.</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}