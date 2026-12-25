import React from 'react';
import { Link } from 'react-router-dom';
import CartivoLogo from './CartivoLogo';

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div>
          <Link to="/" aria-label="Cartivo Home">
            <CartivoLogo size={34} textSize="1.35rem" showTagline />
          </Link>
        </div>

        <div className="site-footer-links">
          <Link to="/shop">Shop</Link>
          <Link to="/about">About Us</Link>
          <Link to="/return">Return Policy</Link>
          <Link to="/disclaimer">Disclaimer</Link>
        </div>

        <div className="site-footer-copy">
          &copy; {new Date().getFullYear()} Cartivo. Developed by Sabarna Maity.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
