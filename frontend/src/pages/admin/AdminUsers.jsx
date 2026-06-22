import React, { useEffect, useState, useCallback } from "react";
import { FiSearch, FiSlash, FiCheckCircle } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../../api/axios";
import Loader from "../../components/Loader";
import Pagination from "../../components/Pagination";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (keyword) params.set("keyword", keyword);
      const { data } = await api.get(`/admin/users?${params.toString()}`);
      setUsers(data.users);
      setTotalPages(data.totalPages);
    } catch {
      toast.error("Could not load users");
    } finally {
      setLoading(false);
    }
  }, [page, keyword]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleBan = async (user) => {
    const verb = user.isBanned ? "unban" : "ban";
    if (!window.confirm(`Are you sure you want to ${verb} ${user.name}?`)) return;
    try {
      const { data } = await api.put(`/admin/users/${user._id}/ban`);
      toast.success(data.message);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update user");
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl tracking-wide text-maroon-900">CUSTOMERS</h1>

      <div className="mt-5 flex max-w-sm gap-2">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (setPage(1), fetchUsers())}
          placeholder="Search by name or email..."
          className="input-field"
        />
        <button onClick={() => { setPage(1); fetchUsers(); }} className="btn-secondary !px-4"><FiSearch /></button>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-peach-100 text-xs uppercase tracking-wide text-maroon-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-peach-100">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-medium text-maroon-900">{u.name}</td>
                  <td className="px-4 py-3 text-maroon-900/70">{u.email}</td>
                  <td className="px-4 py-3 text-maroon-900/70">{u.phone}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${u.isBanned ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                      {u.isBanned ? "Banned" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-maroon-900/70">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleToggleBan(u)} className={u.isBanned ? "text-green-600" : "text-red-500"}>
                      {u.isBanned ? <FiCheckCircle size={16} /> : <FiSlash size={16} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && <p className="px-4 py-10 text-center text-maroon-900/60">No customers found.</p>}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
};

export default AdminUsers;
