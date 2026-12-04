"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import ProductCard from "@/components/ProductCard/ProductCard";
import gridStyles from "@/components/ProductCard/ProductCardGrid.module.css";
import { productService } from "@/services/productService";
import styles from "./FeaturedProducts.module.css";

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    productService
      .getFeatured()
      .then((data) => active && setProducts(data || []))
      .catch(() => active && setProducts([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className={`section ${styles.featuredSection}`}>
      <div className={`container ${styles.featuredContainer}`}>
        <h2 className="section-title">Featured Products</h2>
        <p className="section-subtitle">Our most loved picks, just for you</p>

        {loading ? (
          <div className={gridStyles.gridShellHome}>
            <div className={`${gridStyles.grid} ${gridStyles.gridHome}`}>
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className={`skeleton ${gridStyles.skeletonCard}`} />
              ))}
            </div>
          </div>
        ) : products.length === 0 ? (
          <p className="text-muted" style={{ textAlign: "center" }}>
            No featured products yet. Check back soon!
          </p>
        ) : (
          <div className={gridStyles.gridShellHome}>
            <div className={`${gridStyles.grid} ${gridStyles.gridHome}`}>
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}

        <div className={styles.cta}>
          <Link href="/shop" className={styles.ctaBtn}>
            <span>View All Products</span>
            <span className={styles.ctaArrow} aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
