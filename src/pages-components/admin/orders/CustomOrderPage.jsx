"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { createCustomOrder, getAdminProducts } from "@/services/adminService";
import { INDIAN_STATES, lookupPincode } from "@/utils/indiaAddress";
import {
  buildCartKey,
  getVariantOptions,
  parseWeightGrams,
} from "@/utils/productVariants";
import { validatePersonName } from "@/utils/validators";
import styles from "./CustomOrderPage.module.css";

const emptyCustomer = {
  shipping_charge: "0",
  payment_type: "cod",
  name: "",
  phone: "",
  email: "",
  line1: "",
  line2: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
};

function optionKey(option) {
  if (option?.id != null) return String(option.id);
  return option?.name || "";
}

function lineKey(productId, variantInfo) {
  return buildCartKey(productId, variantInfo);
}

function variantLabel(variantInfo) {
  if (!variantInfo?.option_name) return "";
  const vn = variantInfo.variant_name;
  return vn ? `${vn}: ${variantInfo.option_name}` : variantInfo.option_name;
}

function resolvePrice(product, selectedOption) {
  if (selectedOption) return Number(selectedOption.price || 0);
  return Number(product?.price || 0);
}

export default function CustomOrderPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [dropdownId, setDropdownId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [pickedProduct, setPickedProduct] = useState(null);
  const [pickedSource, setPickedSource] = useState(null);
  const [selectedVariantKey, setSelectedVariantKey] = useState(null);
  const [addQty, setAddQty] = useState(1);
  const [lineItems, setLineItems] = useState([]);
  const [form, setForm] = useState(emptyCustomer);

  useEffect(() => {
    setLoadingProducts(true);
    getAdminProducts({ page: 1, limit: 200 })
      .then((res) => {
        const list = (res.data?.products || []).filter((p) => p.is_active !== false);
        setProducts(list);
      })
      .catch(() => toast.error("Failed to load products"))
      .finally(() => setLoadingProducts(false));
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return undefined;
    }
    const timer = setTimeout(() => {
      setSearchLoading(true);
      getAdminProducts({ page: 1, limit: 20, search: q })
        .then((res) => {
          const list = (res.data?.products || []).filter((p) => p.is_active !== false);
          setSearchResults(list);
        })
        .catch(() => setSearchResults([]))
        .finally(() => setSearchLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const dropdownProduct = useMemo(
    () => products.find((p) => String(p.id) === String(dropdownId)),
    [products, dropdownId],
  );

  const activeProduct = pickedProduct || dropdownProduct;

  const variantData = useMemo(
    () => (activeProduct ? getVariantOptions(activeProduct) : null),
    [activeProduct],
  );

  const selectedOption = useMemo(() => {
    if (!variantData?.options?.length || !selectedVariantKey) return null;
    return variantData.options.find((o) => optionKey(o) === selectedVariantKey) || null;
  }, [variantData, selectedVariantKey]);

  const needsVariant = Boolean(variantData?.options?.length);

  const resetPicker = useCallback(() => {
    setPickedProduct(null);
    setPickedSource(null);
    setSelectedVariantKey(null);
    setAddQty(1);
  }, []);

  const selectFromDropdown = (id) => {
    setDropdownId(id);
    if (pickedSource === "search") {
      setPickedProduct(null);
      setPickedSource(null);
    }
    setSelectedVariantKey(null);
    setAddQty(1);
  };

  const selectFromSearch = (product) => {
    setPickedProduct(product);
    setPickedSource("search");
    setDropdownId("");
    setSearchQuery("");
    setSearchResults([]);
    setSelectedVariantKey(null);
    setAddQty(1);
  };

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handlePincodeBlur = async () => {
    const pin = String(form.pincode || "").trim();
    if (pin.length !== 6) return;
    try {
      const info = await lookupPincode(pin);
      if (!info?.ok) return;
      setForm((prev) => ({
        ...prev,
        city: info.city || prev.city,
        state: info.state || prev.state,
      }));
    } catch {
      /* ignore */
    }
  };

  const subtotal = useMemo(
    () => lineItems.reduce((sum, row) => sum + row.price * row.quantity, 0),
    [lineItems],
  );

  const shipping = Number(form.shipping_charge || 0);
  const total =
    Math.max(0, subtotal) + (Number.isFinite(shipping) ? shipping : 0);

  const addLine = () => {
    const product = activeProduct;
    if (!product) {
      toast.error("Select or search a product first");
      return;
    }
    if (needsVariant && !selectedOption) {
      toast.error(`Choose ${variantData.variantName.toLowerCase()}`);
      return;
    }
    const weightGrams = selectedOption
      ? selectedOption.weight ?? parseWeightGrams(selectedOption.name)
      : product.weight ?? null;

    const variantInfo = selectedOption
      ? {
          variant_name: variantData.variantName,
          option_name: selectedOption.name,
          option_id: optionKey(selectedOption),
          weight_grams: weightGrams,
        }
      : null;

    const price = resolvePrice(product, selectedOption);
    const qty = Math.max(1, Number(addQty) || 1);
    const key = lineKey(product.id, variantInfo);

    setLineItems((prev) => {
      const idx = prev.findIndex((row) => row.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          variantInfo,
          variantLabel: variantLabel(variantInfo),
          price,
          quantity: qty,
        },
      ];
    });

    toast.success("Added to order");
    resetPicker();
    setDropdownId("");
  };

  const removeLine = (key) => {
    setLineItems((prev) => prev.filter((row) => row.key !== key));
  };

  const updateLineQty = (key, quantity) => {
    const qty = Math.max(1, Number(quantity) || 1);
    setLineItems((prev) =>
      prev.map((row) => (row.key === key ? { ...row, quantity: qty } : row)),
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!lineItems.length) {
      toast.error("Add at least one product");
      return;
    }
    const nameError = validatePersonName(form.name);
    if (nameError) {
      toast.error(nameError);
      return;
    }
    const phoneDigits = String(form.phone).replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      toast.error("Enter a valid 10-digit phone");
      return;
    }
    if (!form.line1.trim() || !form.city.trim() || !form.state.trim()) {
      toast.error("Fill delivery address");
      return;
    }
    if (!/^\d{6}$/.test(String(form.pincode).trim())) {
      toast.error("Enter a valid 6-digit pincode");
      return;
    }
    if (Number(form.shipping_charge) < 0 || Number.isNaN(Number(form.shipping_charge))) {
      toast.error("Enter a valid shipping charge");
      return;
    }

    setSubmitting(true);
    try {
      const res = await createCustomOrder({
        items: lineItems.map((row) => ({
          product_id: Number(row.productId),
          quantity: row.quantity,
          variant_info: row.variantInfo,
        })),
        shipping_charge: Number(form.shipping_charge) || 0,
        payment_type: form.payment_type,
        customer: {
          name: form.name.trim(),
          phone: phoneDigits.slice(-10),
          email: form.email.trim() || null,
        },
        address: {
          line1: form.line1.trim(),
          line2: form.line2.trim() || null,
          landmark: form.landmark.trim() || null,
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
        },
      });
      toast.success(`Order ${res.data?.order_id || ""} placed`);
      router.push("/admin/orders");
    } catch (err) {
      toast.error(
        err?.response?.data?.detail || err.message || "Failed to place order",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Custom Order</h1>
          <p className={styles.subtitle}>
            Place phone / WhatsApp orders manually — multiple products and variants.
          </p>
        </div>
        <Link href="/admin/orders" className={styles.backLink}>
          ← Back to orders
        </Link>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <section className={styles.card}>
          <h2 className={styles.sectionTitle}>Products</h2>

          <label className={styles.full}>
            Select from list
            <select
              value={pickedSource === "search" ? "" : dropdownId}
              onChange={(e) => selectFromDropdown(e.target.value)}
              disabled={loadingProducts}
            >
              <option value="">
                {loadingProducts ? "Loading products…" : "Choose a product"}
              </option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — ₹{Number(p.price).toLocaleString("en-IN")}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.orDivider} role="separator">
            <span>OR</span>
          </div>

          <label className={styles.full}>
            Search product
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type product name…"
              autoComplete="off"
            />
          </label>

          {searchLoading && <p className={styles.hint}>Searching…</p>}

          {!searchLoading && searchQuery.trim().length >= 2 && (
            <div className={styles.searchResults}>
              {searchResults.length === 0 ? (
                <p className={styles.hint}>No products found</p>
              ) : (
                searchResults.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={styles.searchHit}
                    onClick={() => selectFromSearch(p)}
                  >
                    <span>{p.name}</span>
                    <span>₹{Number(p.price).toLocaleString("en-IN")}</span>
                  </button>
                ))
              )}
            </div>
          )}

          {pickedSource === "search" && pickedProduct && (
            <p className={styles.selectedHint}>
              Selected: <strong>{pickedProduct.name}</strong>
              <button type="button" className={styles.clearPick} onClick={resetPicker}>
                Clear
              </button>
            </p>
          )}

          {activeProduct && (
            <div className={styles.variantBlock}>
              {variantData ? (
                <>
                  <span className={styles.variantLabel}>{variantData.variantName}</span>
                  <div className={styles.variantOptions}>
                    {variantData.options.map((opt) => {
                      const key = optionKey(opt);
                      const active = selectedVariantKey === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          className={`${styles.variantBtn} ${active ? styles.variantBtnActive : ""}`}
                          onClick={() => setSelectedVariantKey(key)}
                        >
                          {opt.name}
                          <small>₹{Number(opt.price).toLocaleString("en-IN")}</small>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p className={styles.hint}>
                  {activeProduct.name} — ₹
                  {Number(activeProduct.price).toLocaleString("en-IN")}
                </p>
              )}

              <div className={styles.addRow}>
                <label>
                  Qty
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={addQty}
                    onChange={(e) => setAddQty(e.target.value)}
                  />
                </label>
                <button type="button" className={styles.addBtn} onClick={addLine}>
                  Add to order
                </button>
              </div>
            </div>
          )}

          {lineItems.length > 0 && (
            <div className={styles.lineList}>
              <h3 className={styles.lineListTitle}>Order items</h3>
              <ul className={styles.lines}>
                {lineItems.map((row) => (
                  <li key={row.key} className={styles.lineItem}>
                    <div className={styles.lineMain}>
                      <strong>{row.name}</strong>
                      {row.variantLabel ? (
                        <span className={styles.lineVariant}>{row.variantLabel}</span>
                      ) : null}
                      <span className={styles.linePrice}>
                        ₹{row.price.toLocaleString("en-IN")} × {row.quantity} = ₹
                        {(row.price * row.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className={styles.lineActions}>
                      <input
                        type="number"
                        min={1}
                        max={999}
                        value={row.quantity}
                        onChange={(e) => updateLineQty(row.key, e.target.value)}
                        aria-label="Quantity"
                      />
                      <button
                        type="button"
                        className={styles.removeBtn}
                        onClick={() => removeLine(row.key)}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className={styles.card}>
          <div className={styles.grid}>
            <label>
              Shipping charge (₹)
              <input
                type="number"
                min={0}
                step="1"
                value={form.shipping_charge}
                onChange={(e) => setField("shipping_charge", e.target.value)}
                required
              />
            </label>
          </div>

          <fieldset className={styles.payFieldset}>
            <legend>Payment</legend>
            <div className={styles.payRow}>
              <label className={styles.payOption}>
                <input
                  type="radio"
                  name="payment_type"
                  value="cod"
                  checked={form.payment_type === "cod"}
                  onChange={() => setField("payment_type", "cod")}
                />
                <span>
                  <strong>COD</strong>
                  <small>Customer pays cash on delivery</small>
                </span>
              </label>
              <label className={styles.payOption}>
                <input
                  type="radio"
                  name="payment_type"
                  value="paid"
                  checked={form.payment_type === "paid"}
                  onChange={() => setField("payment_type", "paid")}
                />
                <span>
                  <strong>Paid</strong>
                  <small>Already paid manually — no online payment</small>
                </span>
              </label>
            </div>
          </fieldset>
        </section>

        <section className={styles.card}>
          <h2 className={styles.sectionTitle}>Customer</h2>
          <div className={styles.grid}>
            <label>
              Name
              <input
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                required
              />
            </label>
            <label>
              Phone
              <input
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                inputMode="tel"
                required
              />
            </label>
            <label className={styles.full}>
              Email (optional)
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
              />
            </label>
          </div>
        </section>

        <section className={styles.card}>
          <h2 className={styles.sectionTitle}>Delivery address</h2>
          <div className={styles.grid}>
            <label className={styles.full}>
              Address line 1
              <input
                value={form.line1}
                onChange={(e) => setField("line1", e.target.value)}
                required
              />
            </label>
            <label className={styles.full}>
              Address line 2
              <input
                value={form.line2}
                onChange={(e) => setField("line2", e.target.value)}
              />
            </label>
            <label>
              Landmark
              <input
                value={form.landmark}
                onChange={(e) => setField("landmark", e.target.value)}
              />
            </label>
            <label>
              Pincode
              <input
                value={form.pincode}
                onChange={(e) => setField("pincode", e.target.value)}
                onBlur={handlePincodeBlur}
                maxLength={6}
                required
              />
            </label>
            <label>
              City
              <input
                value={form.city}
                onChange={(e) => setField("city", e.target.value)}
                required
              />
            </label>
            <label>
              State
              <select
                value={form.state}
                onChange={(e) => setField("state", e.target.value)}
                required
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <div className={styles.summary}>
          <div>
            <span>Subtotal</span>
            <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
          </div>
          <div>
            <span>Shipping</span>
            <strong>
              ₹{(Number.isFinite(shipping) ? shipping : 0).toLocaleString("en-IN")}
            </strong>
          </div>
          <div className={styles.summaryTotal}>
            <span>Total</span>
            <strong>₹{total.toLocaleString("en-IN")}</strong>
          </div>
        </div>

        <div className={styles.actions}>
          <button type="submit" className={styles.submitBtn} disabled={submitting}>
            {submitting ? "Placing…" : "Place order"}
          </button>
        </div>
      </form>
    </div>
  );
}