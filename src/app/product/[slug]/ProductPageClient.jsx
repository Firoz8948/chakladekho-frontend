"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";

import Loader from "@/components/Loader/Loader";
import Testimonials from "@/pages-components/home/Testimonials";
import VideoProducts from "@/pages-components/home/VideoProducts";
import {
  ProductImages,
  ProductInfo,
  ProductMetafields,
  RelatedProducts,
} from "@/pages-components/product";
import { productService } from "@/services/productService";
import { productShareUrl, shareLink } from "@/utils/share";
import styles from "./product.module.css";

export default function ProductPageClient({ slug }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    productService
      .getProduct(slug)
      .then((data) => active && setProduct(data))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [slug]);

  const handleShare = useCallback(async () => {
    if (!product) return;
    const res = await shareLink({
      title: product.name,
      text: `Check out ${product.name} on ChaklaDekho`,
      url: productShareUrl(product.slug),
    });
    if (res.method === "clipboard") toast.success("Link copied");
    else if (res.method === "failed") toast.error("Could not share");
  }, [product]);

  if (loading) return <Loader fullScreen />;

  if (error || !product) {
    return (
      <div className="container section" style={{ textAlign: "center" }}>
        <h2>Product not found</h2>
        <Link href="/shop" className={styles.back}>
          ← Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className="container">
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/shop">Shop</Link>
          <span>/</span>
          <span className={styles.crumbCurrent}>{product.name}</span>
        </nav>

        <div className={styles.top}>
          <ProductImages
            images={product.images}
            name={product.name}
            onShare={handleShare}
          />
          <ProductInfo product={product} onShare={handleShare} />
        </div>

        <ProductMetafields product={product} />
      </div>

      <VideoProducts />

      <RelatedProducts product={product} />

      <div className={styles.testimonialsWrap}>
        <Testimonials />
      </div>
    </div>
  );
}
