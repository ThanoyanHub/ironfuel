import React from "react";

const Loader = ({ fullScreen = true }) => (
  <div className={`flex items-center justify-center ${fullScreen ? "min-h-[60vh]" : "py-10"}`}>
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-peach-200 border-t-maroon-500" />
  </div>
);

export default Loader;
