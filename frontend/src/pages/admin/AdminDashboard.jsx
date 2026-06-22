import React, { useEffect, useState } from "react";
import { FiUsers, FiBox, FiClock, FiCheckCircle, FiXCircle, FiSlash } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const StatCard = ({ icon: Icon, label, value, accent }) => (
  <div className="card flex items-center gap-4 p-5">
    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${accent}`}>
      <Icon size={20} />
    </div>
    <div>
      <p className="font-display text-2xl text-maroon-900">{value}</p>
      <p className="text-xs font-medium text-maroon-900/60">{label}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then(({ data }) => setStats(data.stats))
      .catch(() => toast.error("Could not load dashboard stats"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="font-display text-3xl tracking-wide text-maroon-900">ADMIN DASHBOARD</h1>
      <p className="mt-1 text-sm text-maroon-900/60">Live overview of IronFuel Nutrition store activity.</p>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard icon={FiUsers} label="Total Users" value={stats.totalUsers} accent="bg-peach-200 text-maroon-500" />
        <StatCard icon={FiBox} label="Total Products" value={stats.totalProducts} accent="bg-peach-200 text-maroon-500" />
        <StatCard icon={FiClock} label="Pending Requests" value={stats.pendingRequests} accent="bg-amber-100 text-amber-600" />
        <StatCard icon={FiCheckCircle} label="Accepted Requests" value={stats.acceptedRequests} accent="bg-green-100 text-green-600" />
        <StatCard icon={FiXCircle} label="Rejected Requests" value={stats.rejectedRequests} accent="bg-red-100 text-red-600" />
        <StatCard icon={FiSlash} label="Banned Users" value={stats.bannedUsers} accent="bg-maroon-100 text-maroon-500" />
      </div>
    </div>
  );
};

export default AdminDashboard;
