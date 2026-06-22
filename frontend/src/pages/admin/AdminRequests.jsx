import React, { useEffect, useState, useCallback } from "react";
import { FiCheck, FiX, FiClock, FiMapPin } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../../api/axios";
import Loader from "../../components/Loader";
import Pagination from "../../components/Pagination";

const tabs = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
];

const statusClasses = {
  pending: "bg-amber-100 text-amber-700",
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const AdminRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [commentDrafts, setCommentDrafts] = useState({});
  const [actingId, setActingId] = useState(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (status) params.set("status", status);
      const { data } = await api.get(`/requests?${params.toString()}`);
      setRequests(data.requests);
      setTotalPages(data.totalPages);
    } catch {
      toast.error("Could not load requests");
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleDecision = async (id, decision) => {
    setActingId(id);
    try {
      await api.put(`/requests/${id}`, { status: decision, adminComment: commentDrafts[id] || "" });
      toast.success(`Request ${decision}`);
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update request");
    } finally {
      setActingId(null);
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl tracking-wide text-maroon-900">CUSTOMER REQUESTS</h1>

      <div className="mt-5 flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.value}
            onClick={() => { setStatus(t.value); setPage(1); }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${status === t.value ? "bg-maroon-500 text-peach-50" : "bg-peach-100 text-maroon-500"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : requests.length === 0 ? (
        <p className="mt-10 text-center text-maroon-900/60">No requests found.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {requests.map((req) => (
            <div key={req._id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-maroon-900">{req.user?.name}</p>
                  <p className="text-xs text-maroon-900/50">{req.user?.email} • {req.user?.phone}</p>
                </div>
                <span className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[req.status]}`}>
                  <FiClock size={12} /> {req.status}
                </span>
              </div>

              {req.deliveryAddress?.street && (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-peach-200 bg-peach-50 p-3">
                  <FiMapPin className="mt-0.5 shrink-0 text-maroon-500" size={14} />
                  <div className="text-xs text-maroon-900/80">
                    <p className="font-semibold text-maroon-900">Deliver to</p>
                    <p className="mt-0.5">
                      {req.deliveryAddress.street}, {req.deliveryAddress.city}, {req.deliveryAddress.district}{" "}
                      {req.deliveryAddress.postalCode}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-3 divide-y divide-peach-100">
                {req.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between py-1.5 text-sm">
                    <span>{item.name} × {item.quantity}</span>
                    <span className="font-medium">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between border-t border-peach-200 pt-2 text-sm font-semibold">
                <span>Total</span>
                <span>Rs. {req.totalAmount.toLocaleString()}</span>
              </div>
              {req.note && <p className="mt-2 text-xs text-maroon-900/60"><strong>Customer note:</strong> {req.note}</p>}

              {req.status === "pending" ? (
                <div className="mt-4 space-y-2">
                  <input
                    placeholder="Optional comment to the customer..."
                    value={commentDrafts[req._id] || ""}
                    onChange={(e) => setCommentDrafts({ ...commentDrafts, [req._id]: e.target.value })}
                    className="input-field"
                  />
                  <div className="flex gap-3">
                    <button
                      disabled={actingId === req._id}
                      onClick={() => handleDecision(req._id, "accepted")}
                      className="btn-primary !bg-green-600 hover:!bg-green-700 flex-1"
                    >
                      <FiCheck /> Accept
                    </button>
                    <button
                      disabled={actingId === req._id}
                      onClick={() => handleDecision(req._id, "rejected")}
                      className="btn-primary !bg-red-600 hover:!bg-red-700 flex-1"
                    >
                      <FiX /> Reject
                    </button>
                  </div>
                </div>
              ) : (
                req.adminComment && (
                  <p className="mt-3 rounded-lg bg-peach-50 p-3 text-xs text-maroon-900/80">
                    <strong>Your response:</strong> {req.adminComment}
                  </p>
                )
              )}
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
};

export default AdminRequests;