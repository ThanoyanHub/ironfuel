import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { FiGrid, FiBox, FiInbox, FiUsers } from "react-icons/fi";
import Logo from "./Logo";

const links = [
  { to: "/admin/dashboard", label: "Dashboard", icon: FiGrid },
  { to: "/admin/products", label: "Products", icon: FiBox },
  { to: "/admin/requests", label: "Requests", icon: FiInbox },
  { to: "/admin/users", label: "Users", icon: FiUsers },
];

const AdminLayout = () => {
  return (
    <div className="mx-auto flex max-w-7xl gap-8 px-5 py-8 lg:px-8">
      <aside className="hidden w-56 shrink-0 md:block">
        <div className="card sticky top-24 p-5">
          <Logo size={36} />
          <nav className="mt-8 space-y-1">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    isActive ? "bg-maroon-500 text-peach-50" : "text-maroon-900/70 hover:bg-peach-100"
                  }`
                }
              >
                <Icon size={16} /> {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Mobile nav */}
        <div className="mb-6 flex gap-2 overflow-x-auto md:hidden">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
                  isActive ? "bg-maroon-500 text-peach-50" : "bg-peach-100 text-maroon-500"
                }`
              }
            >
              <Icon size={14} /> {label}
            </NavLink>
          ))}
        </div>
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
