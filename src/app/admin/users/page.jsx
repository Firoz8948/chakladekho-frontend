"use client";

import { useEffect, useState } from "react";

import AdminWhatsAppLink from "@/components/AdminWhatsAppLink/AdminWhatsAppLink";
import { useAdminWhatsAppOutreach } from "@/hooks/useAdminWhatsAppOutreach";
import { getAdminUsers } from "@/services/adminService";
import styles from "./users.module.css";

const LIMIT = 15;

const ORDER_FILTERS = [
  { id: "all", label: "All" },
  { id: "ordered", label: "Has ordered" },
  { id: "not_ordered", label: "No orders yet" },
];

function formatRegisteredAt(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function cell(value) {
  return value?.trim() ? value : "";
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [orderFilter, setOrderFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const { gift, promos } = useAdminWhatsAppOutreach();

  useEffect(() => {
    setLoading(true);
    getAdminUsers({ page, limit: LIMIT, order_filter: orderFilter })
      .then((res) => {
        setUsers(res.data.users || []);
        setTotal(res.data.total || 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, orderFilter]);

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Users</h2>
          <p className={styles.subtitle}>{total} registered users</p>
        </div>
      </div>

      <div className={styles.tabs} role="tablist" aria-label="Filter users by orders">
        {ORDER_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={orderFilter === f.id}
            className={`${styles.tab} ${orderFilter === f.id ? styles.tabActive : ""}`}
            onClick={() => {
              setOrderFilter(f.id);
              setPage(1);
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className={styles.loader}>
          <div className={styles.spinner} />
        </div>
      ) : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Mobile Number</th>
                  <th>Complete Address</th>
                  <th>Orders</th>
                  <th>Registered On</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className={styles.empty}>
                      No users match this filter.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id}>
                      <td className={styles.name}>{cell(user.name)}</td>
                      <td>
                        {user.phone ? (
                          <div className={styles.phoneCell}>
                            <span>+91 {user.phone}</span>
                            <AdminWhatsAppLink
                              phone={user.phone}
                              customerName={user.name}
                              gift={gift}
                              promos={promos}
                            />
                          </div>
                        ) : null}
                      </td>
                      <td className={styles.address}>{cell(user.address)}</td>
                      <td className={styles.ordersCell}>
                        {user.orders?.length ? (
                          <ul className={styles.orderList}>
                            {user.orders.map((o) => (
                              <li key={o.order_id}>{o.order_id}</li>
                            ))}
                          </ul>
                        ) : null}
                      </td>
                      <td className={styles.date}>
                        {formatRegisteredAt(user.registered_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                type="button"
                className={styles.pageBtn}
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span className={styles.pageInfo}>
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                className={styles.pageBtn}
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
