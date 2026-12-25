import React from 'react';

const Disclaimer = () => {
  return (
    <div className="policy-container">
      <h2>Legal &amp; Site Disclaimer</h2>

      <p>
        The data, interfaces, and graphical components represented across Cartivo strictly act as an educational and portfolio development platform. This project demonstrates full-stack web application structures and architectures for demonstrative engineering usage.
      </p>

      <h4>1. Accuracy of Materials</h4>
      <p>
        The materials spanning the Cartivo interface may include sample or placeholder product details and photographic elements. Sample product listings are populated for demonstration purposes and do not represent physical inventory for sale.
      </p>

      <h4>2. Payment Processing Restrictions</h4>
      <p>
        No authentic financial charges are processed in this demonstration environment. Payment endpoints are intended for sandbox/testing environments (Razorpay Test Mode).
      </p>

      <h4>3. External Links</h4>
      <p>
        Cartivo may include links to external websites and developer profiles. We are not responsible for the content or practices of external third-party domains.
      </p>

      <p style={{ marginTop: '24px', fontStyle: 'italic', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        By interacting with this demo application, you acknowledge that it is provided strictly for educational and showcase purposes.
      </p>
    </div>
  );
};

export default Disclaimer;
