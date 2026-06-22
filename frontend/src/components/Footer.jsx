import React from "react";
import { Link } from "react-router-dom";
import { FiInstagram, FiFacebook, FiTwitter, FiMapPin, FiMail, FiPhone } from "react-icons/fi";
import Logo from "./Logo";

const Footer = () => {
  return (
    <footer className="bg-maroon-500 text-peach-50">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Logo size={42} light />
          <p className="mt-4 text-sm leading-relaxed text-peach-100/80">
            Clean-label, lab-tested gym supplements built for athletes who train with purpose.
          </p>
          <div className="mt-5 flex gap-4 text-peach-100">
            <FiInstagram size={18} />
            <FiFacebook size={18} />
            <FiTwitter size={18} />
          </div>
        </div>

        <div>
          <h4 className="font-display text-sm tracking-widest text-peach-300">SHOP</h4>
          <ul className="mt-4 space-y-2 text-sm text-peach-100/80">
            <li><Link to="/products" className="hover:text-peach-300">All Products</Link></li>
            <li><Link to="/products?category=Whey+Protein" className="hover:text-peach-300">Whey Protein</Link></li>
            <li><Link to="/products?category=Pre-Workout" className="hover:text-peach-300">Pre-Workout</Link></li>
            <li><Link to="/products?category=Creatine" className="hover:text-peach-300">Creatine</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm tracking-widest text-peach-300">COMPANY</h4>
          <ul className="mt-4 space-y-2 text-sm text-peach-100/80">
            <li><Link to="/contact" className="hover:text-peach-300">Contact Us</Link></li>
            <li><Link to="/login" className="hover:text-peach-300">Account Login</Link></li>
            <li><Link to="/register" className="hover:text-peach-300">Create Account</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm tracking-widest text-peach-300">GET IN TOUCH</h4>
          <ul className="mt-4 space-y-3 text-sm text-peach-100/80">
            <li className="flex items-center gap-2"><FiMapPin size={15} /> Kilinochchi, Sri Lanka</li>
            <li className="flex items-center gap-2"><FiMail size={15} /> connectwithironfuel@gmail.com</li>
            <li className="flex items-center gap-2"><FiPhone size={15} /> +94 78 702 9639 </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-peach-50/10 px-5 py-5 text-center text-xs text-peach-100/60">
        © {new Date().getFullYear()} IronFuel Nutrition. All rights reserved. Built for UKI Kilinochchi Cohort-08.
      </div>
    </footer>
  );
};

export default Footer;
