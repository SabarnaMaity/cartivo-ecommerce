import React from 'react';
import '../styles/about.css';

const DEVELOPER_EMAIL = 'sabarnamaity2002@gmail.com';

const PORTFOLIO_URL = 'https://sabarnamaity.vercel.app/';
const LINKEDIN_URL = 'https://www.linkedin.com/in/sabarna-maity-0a1031241/';
const GITHUB_URL = 'https://github.com/SabarnaMaity';
const PHONE_NUMBER = '8016565804';
const PHONE_HREF = 'tel:+918016565804';
const WHATSAPP_URL = 'https://wa.me/918016565804';

const SKILLS = [
  'React.js',
  'Next.js',
  'Node.js',
  'Express.js',
  'TypeScript',
  'C#',
  'ASP.NET Core Web API',
  'MongoDB',
  'REST API Development',
  'Authentication and Authorization',
  'Database Design',
  'Unity',
  'Godot'
];

const SERVICES = [
  {
    title: 'Business and E-commerce Websites',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </svg>
    ),
    features: [
      'Business and corporate websites',
      'Ecommerce websites',
      'Multi-vendor marketplace solutions',
      'Responsive frontend development',
      'Modern shopping experiences'
    ]
  },
  {
    title: 'Admin Panels and Web Applications',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18M9 21V9" />
      </svg>
    ),
    features: [
      'Custom admin dashboards',
      'Management systems',
      'Full-stack web applications',
      'API integration',
      'Database-driven applications'
    ]
  },
  {
    title: '2D and 3D Game Development',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="6" y1="12" x2="10" y2="12" />
        <line x1="8" y1="10" x2="8" y2="14" />
        <line x1="15" y1="13" x2="15.01" y2="13" />
        <line x1="18" y1="11" x2="18.01" y2="11" />
        <rect x="2" y="6" width="20" height="12" rx="4" />
      </svg>
    ),
    features: [
      '2D game development',
      '3D game development',
      'Gameplay mechanics',
      'Game UI development',
      'Game systems and functionality'
    ]
  }
];

const About = () => {
  const hasEmail = Boolean(DEVELOPER_EMAIL && DEVELOPER_EMAIL.trim());

  return (
    <div className="about-page">
      {/* Developer Profile Hero */}
      <section className="about-hero">
        <div className="about-avatar-wrap">
          <img
            src="/sabarna-profile.jpg"
            alt="Sabarna Maity — Full Stack Developer & Game Developer"
            className="about-avatar"
          />
        </div>

        <div className="about-hero-content">
          <span className="about-role-pill">Developer of Cartivo</span>
          <h1>Sabarna Maity</h1>
          <p className="about-subtitle">Full Stack Developer &amp; Game Developer</p>

          <div className="about-meta-row">
            <span className="about-meta-item">Kolkata, West Bengal, India</span>
            <span className="about-meta-item">B.Tech in Computer Science and Engineering</span>
            <span className="about-meta-item">~1.5 Years Experience</span>
          </div>

          <p className="about-bio">
            I am a software developer who enjoys building modern web applications,
            Ecommerce platforms, practical business solutions, and interactive games.
            Cartivo is showcased as a full-stack web development project designed with
            clean architecture, responsive interfaces, and smooth user workflows.
          </p>

          <div className="about-cta-row">
            <a
              href="#contact"
              className="btn"
            >
              Get in Touch
            </a>
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              Portfolio
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              LinkedIn
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              GitHub
            </a>
          </div>

          <div className="about-skills-wrap" aria-label="Technical skills">
            {SKILLS.map((skill) => (
              <span key={skill} className="skill-chip">{skill}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Section A: What I Offer */}
      <section className="about-section">
        <div className="about-section-heading">
          <h2>What I Offer</h2>
          <p>Focused software development services tailored to your project requirements.</p>
        </div>

        <div className="services-grid">
          {SERVICES.map((service) => (
            <article key={service.title} className="service-card">
              <div className="service-icon-box">{service.icon}</div>
              <h3>{service.title}</h3>
              <ul className="service-list">
                {service.features.map((feature) => (
                  <li key={feature}>
                    <span className="service-check" aria-hidden="true">&#10003;</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Section B: Why Work With Me */}
      <section className="why-me-card">
        <h2>Why Work With Me</h2>
        <p className="why-me-quote">
          &ldquo;I communicate clearly, deliver on time, and focus on what your project actually needs.&rdquo;
        </p>
      </section>

      {/* Section C: Let's Work Together */}
      <section id="contact" className="contact-card">
        <h2>Let's Work Together</h2>
        <p className="contact-desc">
          Have a project in mind? Tell me what you need, and let's discuss how I can help.
        </p>

        <div className="contact-grid">
          {hasEmail ? (
            <a href={`mailto:${DEVELOPER_EMAIL}`} className="contact-item">
              <span className="contact-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-10 6L2 7" />
                </svg>
              </span>
              <span>
                <span className="contact-label">Email</span>
                <span className="contact-value">{DEVELOPER_EMAIL}</span>
              </span>
            </a>
          ) : (
            <div className="contact-item contact-item--placeholder">
              <span className="contact-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-10 6L2 7" />
                </svg>
              </span>
              <span>
                <span className="contact-label">Email (Placeholder)</span>
                <span className="contact-value">your-email@example.com</span>
                <span className="contact-note">Update DEVELOPER_EMAIL in About.jsx to enable mailto link.</span>
              </span>
            </div>
          )}

          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-item"
          >
            <span className="contact-icon contact-icon--linkedin" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </span>
            <span>
              <span className="contact-label">LinkedIn</span>
              <span className="contact-value">sabarna-maity</span>
            </span>
          </a>

          <a href={PHONE_HREF} className="contact-item">
            <span className="contact-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </span>
            <span>
              <span className="contact-label">Phone</span>
              <span className="contact-value">{PHONE_NUMBER}</span>
            </span>
          </a>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-item"
          >
            <span className="contact-icon contact-icon--whatsapp" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
            </span>
            <span>
              <span className="contact-label">WhatsApp</span>
              <span className="contact-value">Chat on WhatsApp</span>
            </span>
          </a>
        </div>
      </section>
    </div>
  );
};

export default About;
