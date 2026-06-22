import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
    <p className="font-display text-7xl text-maroon-500">404</p>
    <h1 className="mt-4 font-display text-2xl tracking-wide text-maroon-900">PAGE NOT FOUND</h1>
    <p className="mt-2 text-maroon-900/60">The page you're looking for doesn't exist.</p>
    <Link to="/" className="btn-primary mt-6">
      Back to Home
    </Link>
  </div>
);

export default NotFound;
