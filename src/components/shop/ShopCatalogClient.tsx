"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, X, ChevronDown, ArrowRight } from "lucide-react";
import { shopCatalog, shopCategoryTabs } from "@/data/products";
import { getCollectionBySlug } from "@/data/collections";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import ShopCard from "@/components/shop/ShopCard";
import type { Product } from "@/types";

type SortOption = "featured" | "price-asc" | "price-desc" | "newest";

export default function ShopCatalogClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sectionRef = useRef<HTMLElement>(null);

  const [liveProducts, setLiveProducts] = useState<Product[]>(shopCatalog);
  const [liveCategoryTabs, setLiveCategoryTabs] = useState<string[]>(shopCategoryTabs);

  const initialCategory = searchParams.get("category") ?? "All Eyewear";
  const initialCollection = searchParams.get("collection") ?? "";
  const initialQuery = searchParams.get("q") ?? "";

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedCollection, setSelectedCollection] = useState<string>(initialCollection);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  useEffect(() => {
    let active = true;
    fetch("/api/catalog", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: { products?: Product[]; categoryTabs?: string[] } | null
        ) => {
          if (!active || !data) return;
          if (Array.isArray(data.products)) {
            setLiveProducts(data.products);
          }
          if (Array.isArray(data.categoryTabs) && data.categoryTabs.length > 0) {
            setLiveCategoryTabs(data.categoryTabs);
          }
        }
      )
      .catch(() => {
        // Keep static fallback if catalog API is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const paramCat = searchParams.get("category") ?? "All Eyewear";
    const paramCol = searchParams.get("collection") ?? "";
    const paramQ = searchParams.get("q") ?? "";

    setSelectedCategory(
      liveCategoryTabs.includes(paramCat) ? paramCat : "All Eyewear"
    );
    setSelectedCollection(paramCol);
    if (paramQ) setSearchQuery(paramQ);
  }, [searchParams, liveCategoryTabs]);

  useScrollReveal(sectionRef, {
    selector: ".shop-reveal",
    start: "top 88%",
    triggerMode: "section",
  });

  const activeCollection = selectedCollection
    ? getCollectionBySlug(selectedCollection)
    : undefined;

  const updateUrlParams = (category: string, collection: string): void => {
    const params = new URLSearchParams();
    if (category && category !== "All Eyewear") params.set("category", category);
    if (collection) params.set("collection", collection);
    const qs = params.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  };

  const handleCategorySelect = (category: string): void => {
    setSelectedCategory(category);
    updateUrlParams(category, selectedCollection);
  };

  const handleClearCollection = (): void => {
    setSelectedCollection("");
    updateUrlParams(selectedCategory, "");
  };

  const handleResetFilters = (): void => {
    setSelectedCategory("All Eyewear");
    setSelectedCollection("");
    setSearchQuery("");
    setSortBy("featured");
    router.replace("/shop", { scroll: false });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = liveProducts.filter((product) => {
      if (
        selectedCategory !== "All Eyewear" &&
        !product.filterTags?.includes(selectedCategory) &&
        product.category !== selectedCategory
      ) {
        return false;
      }

      if (
        selectedCollection &&
        !product.collectionSlugs?.includes(selectedCollection)
      ) {
        return false;
      }

      if (q) {
        const haystack = [
          product.name,
          product.category,
          product.description,
          product.frameShape ?? "",
          product.frameMaterial ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "newest") {
      return [...list].sort((a, b) => b.id - a.id);
    }
    return list;
  }, [liveProducts, selectedCategory, selectedCollection, searchQuery, sortBy]);

  return (
    <section ref={sectionRef} className="w-full overflow-x-clip bg-offwhite px-3 pb-20 pt-3 sm:px-5 sm:pb-24 sm:pt-4 md:px-14 md:pt-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Editorial Shop Banner */}
        <div className="shop-reveal grid grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-neu lg:h-[280px] lg:grid-cols-[1.25fr_0.75fr]">
          <div className="flex flex-col justify-between p-6 sm:p-8 md:p-12 lg:px-10 lg:py-8">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-ink/45">
                QUICK LENSE EYEWEAR
              </p>
              <h1 className="mt-3 text-4xl font-bold leading-[1.02] tracking-tight text-ink sm:text-5xl md:text-6xl lg:mt-2 lg:text-5xl">
                {activeCollection ? activeCollection.name : "Shop Eyewear."}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/60 md:text-base lg:mt-3 lg:text-sm">
                {activeCollection
                  ? activeCollection.description
                  : "Explore precision optical frames and signature sunglasses designed for everyday clarity, balanced proportions, and effortless wear."}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 lg:mt-5">
              <Link
                href="/collections"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold tracking-wider text-white transition-transform hover:scale-[1.02]"
              >
                <span>EXPLORE COLLECTIONS</span>
                <ArrowRight size={14} />
              </Link>
              <span className="rounded-full bg-offwhite px-4 py-2.5 text-xs font-semibold text-ink/70">
                {liveProducts.length} Frames Available
              </span>
            </div>
          </div>

          <div className="relative h-56 w-full overflow-hidden bg-[#EFEEEA] sm:h-64 lg:h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeCollection?.image ?? "/others/cc9c75a9eb7c6e5cee1975ceedb0d9a0.jpg"}
              alt={activeCollection?.name ?? "Quick Lense Eyewear Editorial"}
              className="h-full w-full object-cover"
              style={{ objectPosition: activeCollection?.imagePosition ?? "center 15%" }}
            />
          </div>
        </div>

        {/* Search, Category Filter & Sort Bar */}
        <div className="shop-reveal mt-8 rounded-3xl bg-white p-4 shadow-neu sm:p-6 lg:mt-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative flex-1 lg:max-w-md">
              <Search
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search frames, shapes, or materials..."
                aria-label="Search eyewear products"
                className="h-11 w-full rounded-full border border-black/10 bg-offwhite pl-11 pr-10 text-sm text-ink placeholder:text-ink/45 focus:border-ink focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink/50 hover:text-ink"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Sort & Count */}
            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
              <p className="text-xs font-medium text-ink/55">
                Showing <span className="font-semibold text-ink">{filteredProducts.length}</span>{" "}
                of {liveProducts.length} frames
              </p>

              <div className="relative">
                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-11 cursor-pointer appearance-none rounded-full border border-black/15 bg-white pl-5 pr-10 text-xs font-semibold tracking-wide text-ink focus:border-ink focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Sort: Newest</option>
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink/60"
                />
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {liveCategoryTabs.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategorySelect(category)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-colors ${
                    active
                      ? "bg-ink text-white"
                      : "bg-offwhite text-ink/70 hover:bg-black/5 hover:text-ink"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Active Collection Chip */}
          {activeCollection && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-black/5 pt-3.5">
              <span className="text-xs font-medium text-ink/50">Active Collection:</span>
              <button
                type="button"
                onClick={handleClearCollection}
                className="inline-flex items-center gap-1.5 rounded-full bg-ink/10 px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
              >
                <span>{activeCollection.name}</span>
                <X size={13} />
              </button>
            </div>
          )}
        </div>

        {/* Product Grid or Empty State */}
        {filteredProducts.length > 0 ? (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-6 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ShopCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-16 text-center shadow-neu">
            <h2 className="text-2xl font-bold tracking-tight text-ink">
              No eyewear frames matched
            </h2>
            <p className="mt-2 max-w-md text-sm text-ink/60">
              Try clearing your search query or switching to a different eyewear category to view more frames.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 rounded-full bg-ink px-6 py-3 text-xs font-semibold tracking-wider text-white transition-transform hover:scale-[1.02]"
            >
              RESET ALL FILTERS
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
