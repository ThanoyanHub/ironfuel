import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiClock, FiCheckCircle, FiXCircle, FiMapPin } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../api/axios";
import Loader from "../components/Loader";

const statusConfig = {
  pending: { label: "Pending", icon: FiClock, classes: "bg-amber-100 text-amber-700" },
  accepted: { label: "Accepted", icon: FiCheckCircle, classes: "bg-green-100 text-green-700" },
  rejected: { label: "Rejected", icon: FiXCircle, classes: "bg-red-100 text-red-700" },
};

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/requests/my")
      .then(({ data }) => setRequests(data.requests))
      .catch(() => toast.error("Could not load your requests"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 lg:px-8">
      <h1 className="font-display text-3xl tracking-wide text-maroon-900">MY REQUESTS</h1>

      {requests.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-white p-10 text-center shadow-card">
          <p className="text-maroon-900/70">You haven't submitted any product requests yet.</p>
          <Link to="/products" className="btn-primary mt-5 inline-flex">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {requests.map((req) => {
            const status = statusConfig[req.status];
            const StatusIcon = status.icon;
            return (
              <div key={req._id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-maroon-900/50">
                    Submitted {new Date(req.createdAt).toLocaleDateString()} at{" "}
                    {new Date(req.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                  <span className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${status.classes}`}>
                    <StatusIcon size={13} /> {status.label}
                  </span>
                </div>

                <div className="mt-4 divide-y divide-peach-100">
                  {req.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between py-2 text-sm">
                      <span className="text-maroon-900">
                        {item.name} <span className="text-maroon-900/50">× {item.quantity}</span>
                      </span>
                      <span className="font-semibold text-maroon-900">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex justify-between border-t border-peach-200 pt-3 font-semibold text-maroon-900">
                  <span>Total</span>
                  <span>Rs. {req.totalAmount.toLocaleString()}</span>
                </div>

                {req.deliveryAddress?.street && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-peach-200 bg-peach-50 p-3">
                    <FiMapPin className="mt-0.5 shrink-0 text-maroon-500" size={14} />
                    <div className="text-xs text-maroon-900/80">
                      <p className="font-semibold text-maroon-900">Delivering to</p>
                      <p className="mt-0.5">
                        {req.deliveryAddress.street}, {req.deliveryAddress.city}, {req.deliveryAddress.district}{" "}
                        {req.deliveryAddress.postalCode}
                      </p>
                    </div>
                  </div>
                )}

                {req.note && (
                  <p className="mt-2 text-xs text-maroon-900/60"><strong>Your note:</strong> {req.note}</p>
                )}
                {req.adminComment && (
                  <p className="mt-2 rounded-lg bg-peach-50 p-3 text-xs text-maroon-900/80">
                    <strong>Admin response:</strong> {req.adminComment}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyRequests;