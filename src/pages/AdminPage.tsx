import React, { useMemo, useState } from 'react';
import {
  Box,
  Inbox,
  Mail,
  Package,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { OrderRecord } from '../types/store';

type AdminTab = 'orders' | 'catalog' | 'inquiries' | 'newsletter';

export const AdminPage: React.FC = () => {
  const {
    user,
    isAdminUser,
    navigate,
    products,
    updateProductOverride,
    adminOrders,
    adminInquiries,
    adminNewsletter,
    updateOrderStatus,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [draftModels, setDraftModels] = useState<Record<string, string>>({});

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return adminOrders;
    return adminOrders.filter((o) => o.status === statusFilter);
  }, [adminOrders, statusFilter]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, catalogSearch]);

  const grossRevenue = useMemo(
    () =>
      adminOrders
        .filter((o) => o.status !== 'cancelled')
        .reduce((acc, o) => acc + o.total, 0),
    [adminOrders]
  );

  if (!user || !isAdminUser) {
    return (
      <div className="bg-[#FAF9F7] min-h-[75vh] py-16 px-4 flex items-center justify-center">
        <div className="max-w-lg w-full bg-white border border-neutral-200 p-8 sm:p-10 text-center space-y-5">
          <div className="w-12 h-12 mx-auto bg-[#0F0F10] text-[#C6A76E] flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#8A6C3A] font-semibold mb-1.5">
              Restricted Atelier Console
            </p>
            <h1 className="font-display text-3xl font-semibold text-neutral-950">
              Administrator Verification Required
            </h1>
          </div>
          <p className="text-sm text-neutral-600 leading-relaxed">
            Order fulfillment, inquiry triage, and 3D catalog asset overrides are protected by verified administrator rules.
            {user && !user.emailVerified
              ? ' Please verify your email address on your account page.'
              : user
              ? ` Signed in as ${user.email || user.phoneNumber}, which does not have administrator clearance.`
              : ' Sign in with a verified Fashion Hub administrator account to continue.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('account')}
              className="px-6 py-3 bg-[#0F0F10] text-white hover:bg-[#8A6C3A] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Go to Account Sign-In
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-6 py-3 border border-neutral-300 text-neutral-800 hover:border-neutral-950 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-[80vh]">
      {/* Dark Luxury Console Banner */}
      <div className="bg-[#0F0F10] text-white border-b border-[#C6A76E]/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#C6A76E] font-semibold mb-1.5">
              Atelier Operations &amp; 3D Asset Studio
            </p>
            <h1 className="font-display text-3xl lg:text-4xl font-semibold text-white">
              Fashion Hub Admin Dashboard
            </h1>
          </div>
          <p className="text-xs text-neutral-400">
            Authenticated Administrator: <span className="text-white">{user.email}</span>
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-10">
        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="border border-neutral-200 bg-[#FAF9F7] p-6">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-neutral-500 mb-2">
              <span>Net Order Revenue</span>
              <TrendingUp className="w-4 h-4 text-[#8A6C3A]" />
            </div>
            <p className="font-display text-3xl font-semibold text-neutral-950 tabular-nums">
              ₹{grossRevenue.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="border border-neutral-200 bg-[#FAF9F7] p-6">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-neutral-500 mb-2">
              <span>Client Orders</span>
              <Package className="w-4 h-4 text-[#8A6C3A]" />
            </div>
            <p className="font-display text-3xl font-semibold text-neutral-950 tabular-nums">
              {adminOrders.length}
            </p>
          </div>

          <div className="border border-neutral-200 bg-[#FAF9F7] p-6">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-neutral-500 mb-2">
              <span>Catalog SKUs</span>
              <Box className="w-4 h-4 text-[#8A6C3A]" />
            </div>
            <p className="font-display text-3xl font-semibold text-neutral-950 tabular-nums">
              {products.length}
            </p>
          </div>

          <div className="border border-neutral-200 bg-[#FAF9F7] p-6">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-neutral-500 mb-2">
              <span>Dispatches &amp; Inquiries</span>
              <Inbox className="w-4 h-4 text-[#8A6C3A]" />
            </div>
            <p className="font-display text-3xl font-semibold text-neutral-950 tabular-nums">
              {adminNewsletter.length} / {adminInquiries.length}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 pb-4">
          {[
            { id: 'orders' as const, label: `Orders & Fulfillment (${adminOrders.length})` },
            { id: 'catalog' as const, label: `Catalog & 3D Assets (${products.length})` },
            { id: 'inquiries' as const, label: `Inquiries (${adminInquiries.length})` },
            { id: 'newsletter' as const, label: `Newsletter (${adminNewsletter.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#0F0F10] text-[#C6A76E]'
                  : 'bg-[#F4F4F2] text-neutral-700 hover:text-neutral-950'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Orders */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                Fulfillment Queue
              </h2>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter orders by status"
                className="px-3.5 py-2 border border-neutral-300 bg-white text-xs font-medium uppercase tracking-wider cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="border border-neutral-200 p-10 text-center text-sm text-neutral-600">
                No orders found under this status filter.
              </div>
            ) : (
              <div className="border border-neutral-200 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#FAF9F7] border-b border-neutral-200 text-[11px] uppercase tracking-wider text-neutral-600">
                      <th className="py-3.5 px-4 font-semibold">Order #</th>
                      <th className="py-3.5 px-4 font-semibold">Customer</th>
                      <th className="py-3.5 px-4 font-semibold">Date</th>
                      <th className="py-3.5 px-4 font-semibold">Payment</th>
                      <th className="py-3.5 px-4 font-semibold">Total</th>
                      <th className="py-3.5 px-4 font-semibold">Fulfillment Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-neutral-50/70">
                        <td className="py-4 px-4 font-semibold text-neutral-950 tabular-nums">
                          {order.orderNumber}
                          <span className="block text-[11px] font-normal text-neutral-500">
                            {order.items.length} item(s)
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <p className="font-medium text-neutral-900">{order.customerName}</p>
                          <p className="text-xs text-neutral-500">{order.customerEmail || order.customerPhone}</p>
                        </td>
                        <td className="py-4 px-4 text-xs text-neutral-600 whitespace-nowrap">
                          {order.createdAtLabel}
                        </td>
                        <td className="py-4 px-4 text-xs uppercase text-neutral-700">
                          {order.paymentMethod} &middot; {order.paymentStatus.replace('_', ' ')}
                        </td>
                        <td className="py-4 px-4 font-semibold tabular-nums">
                          ₹{order.total.toLocaleString('en-IN')}
                        </td>
                        <td className="py-4 px-4">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              void updateOrderStatus(
                                order.id,
                                e.target.value as OrderRecord['status']
                              )
                            }
                            aria-label={`Update status for ${order.orderNumber}`}
                            className="px-3 py-1.5 border border-neutral-300 bg-white text-xs font-medium capitalize cursor-pointer focus:border-[#C6A76E] focus:outline-none"
                          >
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Catalog & 3D Assets */}
        {activeTab === 'catalog' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-neutral-950">
                  Catalog Inventory &amp; 3D GLB Assignments
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Attach external .GLB / .GLTF URLs or adjust stock and pricing live across all storefront views.
                </p>
              </div>
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Search SKU or name..."
                className="px-3.5 py-2 border border-neutral-300 text-xs w-64 focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div className="border border-neutral-200 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FAF9F7] border-b border-neutral-200 text-[11px] uppercase tracking-wider text-neutral-600">
                    <th className="py-3 px-4 font-semibold">Piece</th>
                    <th className="py-3 px-4 font-semibold">Dept / Cat</th>
                    <th className="py-3 px-4 font-semibold">Price (₹)</th>
                    <th className="py-3 px-4 font-semibold">Stock</th>
                    <th className="py-3 px-4 font-semibold">Custom .GLB / .GLTF URL</th>
                    <th className="py-3 px-4 font-semibold">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {filteredCatalog.map((p) => {
                    const glbVal = draftModels[p.id] ?? p.model3dUrl ?? '';
                    return (
                      <tr key={p.id} className="hover:bg-neutral-50/70">
                        <td className="py-3 px-4">
                          <p className="font-medium text-neutral-950">{p.name}</p>
                          <p className="text-[11px] text-neutral-500">{p.sku}</p>
                        </td>
                        <td className="py-3 px-4 text-xs capitalize text-neutral-600">
                          {p.department} &middot; {p.category}
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="number"
                            min={100}
                            step={100}
                            defaultValue={p.price}
                            onBlur={(e) => {
                              const next = Number(e.target.value);
                              if (Number.isFinite(next) && next >= 100 && next !== p.price) {
                                updateProductOverride(p.id, { price: next });
                              }
                            }}
                            className="w-24 px-2.5 py-1.5 border border-neutral-300 text-xs tabular-nums"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="number"
                            min={0}
                            defaultValue={p.stock}
                            onBlur={(e) => {
                              const next = Number(e.target.value);
                              if (Number.isFinite(next) && next >= 0 && next !== p.stock) {
                                updateProductOverride(p.id, { stock: next });
                              }
                            }}
                            className="w-20 px-2.5 py-1.5 border border-neutral-300 text-xs tabular-nums"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <input
                              type="url"
                              value={glbVal}
                              onChange={(e) =>
                                setDraftModels((prev) => ({ ...prev, [p.id]: e.target.value }))
                              }
                              placeholder="https://.../garment.glb (or leave empty for Atelier 3D)"
                              className="w-60 px-2.5 py-1.5 border border-neutral-300 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateProductOverride(p.id, {
                                  model3dUrl: glbVal.trim() || undefined,
                                })
                              }
                              className="px-2.5 py-1.5 bg-[#0F0F10] text-white text-[11px] font-medium cursor-pointer hover:bg-[#8A6C3A]"
                            >
                              Apply
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => navigate('product', p.id)}
                            className="text-xs font-semibold text-[#8A6C3A] hover:underline cursor-pointer whitespace-nowrap"
                          >
                            Open 3D View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Client Inquiries */}
        {activeTab === 'inquiries' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-neutral-950">
              Concierge Inquiries
            </h2>
            {adminInquiries.length === 0 ? (
              <div className="border border-neutral-200 p-10 text-center text-sm text-neutral-600">
                No customer inquiries have been submitted yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {adminInquiries.map((inq) => (
                  <div key={inq.id} className="border border-neutral-200 p-6 space-y-2">
                    <div className="flex items-center justify-between text-xs text-neutral-500">
                      <span className="font-semibold text-neutral-900">{inq.name}</span>
                      <span>{inq.createdAtLabel}</span>
                    </div>
                    <p className="text-xs text-[#8A6C3A]">{inq.email}</p>
                    <p className="text-sm font-semibold text-neutral-950">{inq.subject}</p>
                    <p className="text-sm text-neutral-700 leading-relaxed">{inq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Newsletter */}
        {activeTab === 'newsletter' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-neutral-950">
              Newsletter Mailing List
            </h2>
            {adminNewsletter.length === 0 ? (
              <div className="border border-neutral-200 p-10 text-center text-sm text-neutral-600">
                No editorial newsletter subscribers yet.
              </div>
            ) : (
              <div className="border border-neutral-200 divide-y divide-neutral-200 max-w-2xl">
                {adminNewsletter.map((sub) => (
                  <div key={sub.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2 text-neutral-900">
                      <Mail className="w-4 h-4 text-[#8A6C3A]" />
                      {sub.email}
                    </span>
                    <span className="text-xs text-neutral-500">{sub.subscribedAtLabel}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
