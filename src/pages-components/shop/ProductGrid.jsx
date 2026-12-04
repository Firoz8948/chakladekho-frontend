"use client";

import ProductCard from "@/components/ProductCard/ProductCard";
import gridStyles from "@/components/ProductCard/ProductCardGrid.module.css";
import styles from "./ProductGrid.module.css";

export default function ProductGrid({
  products = [],
  loading,
  loadingMore = false,
}) {
  if (loading) {
    return (
      <div className={gridStyles.grid}>
        {Array.from({ length: 15 }).map((_, i) => (
          <div key={i} className={`skeleton ${gridStyles.skeletonCard}`} />
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className={styles.empty}>
        <span>🔍</span>
        <h3>No products found</h3>
        <p>Try adjusting your filters or search query.</p>
      </div>
    );
  }

  return (
    <div className={gridStyles.grid}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
      {loadingMore
        ? Array.from({ length: 3 }).map((_, i) => (
            <div
              key={`loading-more-${i}`}
              className={`skeleton ${gridStyles.skeletonCard}`}
              aria-hidden="true"
            />
          ))
        : null}
    </div>
  );
}
