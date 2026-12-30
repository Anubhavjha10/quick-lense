"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, Flip } from "@/lib/animations/gsap";
import products from "@/data/products";
import ProductStage from "@/components/product/ProductStage";
import ProductDetails from "@/components/product/ProductDetails";

export default function ProductShowcase() {
  const [mounted, setMounted] = useState<boolean>(false);
  const [order, setOrder] = useState<number[]>(() => products.map((_, i) => i));

  const [selectedSize, setSelectedSize] = useState<string>(products[0].defaultSize);
  const [selectedColor, setSelectedColor] = useState<string>(products[0].colors[0].hex);

  const detailsRef = useRef<HTMLDivElement>(null);
  const isAnimatingRef = useRef<boolean>(false);
  const directionRef = useRef<1 | -1>(1);
  const flipState = useRef<Flip.FlipState | null>(null);
  const mainImgRef = useRef<HTMLImageElement>(null);

  const activeProduct = products[order[0]];
  const q1Product = products[order[1]];
  const q2Product = products[order[2]];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setSelectedSize(activeProduct.defaultSize);
    setSelectedColor(activeProduct.colors[0].hex);
  }, [activeProduct]);

  const createCloneAndAnimateOut = (dir: 1 | -1): void => {
    const mainImg = mainImgRef.current;
    if (!mainImg) return;

    const container = mainImg.closest(".main-img-container") as HTMLElement | null;
    if (!container) return;

    const clone = mainImg.cloneNode(true) as HTMLImageElement;
    const rect = mainImg.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    clone.style.position = "absolute";
    clone.style.top = `${rect.top - containerRect.top}px`;
    clone.style.left = `${rect.left - containerRect.left}px`;
    clone.style.right = "auto";
    clone.style.bottom = "auto";
    clone.style.width = `${rect.width}px`;
    clone.style.height = `${rect.height}px`;
    clone.style.zIndex = "50";
    clone.style.margin = "0";
    clone.style.pointerEvents = "none";

    // Maintain filter/opacity visually if it had any, but it's the main image so it's 100% opacity
    clone.style.opacity = "1";
    clone.style.filter = "none";

    container.appendChild(clone);

    const moveDistance = containerRect.width * 0.8;

    gsap.to(clone, {
      scale: 1.15,
      x: dir === 1 ? moveDistance : -moveDistance,
      opacity: 0,
      duration: 1,
      ease: "power3.inOut",
      onComplete: () => clone.remove(),
    });
  };

  const next = (): void => {
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;
    directionRef.current = 1;

    createCloneAndAnimateOut(1);
    flipState.current = Flip.getState(".flip-item");

    setOrder((prev) => {
      const newOrder = [...prev];
      const first = newOrder.shift();
      if (first !== undefined) newOrder.push(first);
      return newOrder;
    });
  };

  const prev = (): void => {
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;
    directionRef.current = -1;

    createCloneAndAnimateOut(-1);
    flipState.current = Flip.getState(".flip-item");

    setOrder((prev) => {
      const newOrder = [...prev];
      const last = newOrder.pop();
      if (last !== undefined) newOrder.unshift(last);
      return newOrder;
    });
  };

  useLayoutEffect(() => {
    if (!flipState.current) return;

    const outgoingId =
      directionRef.current === 1
        ? products[order[order.length - 1]].id
        : products[order[1]].id;

    // Filter out the old main image so it doesn't shrink back to queue
    const targets = gsap.utils
      .toArray<HTMLElement>(".flip-item")
      .filter((el) => el.dataset.flipId !== String(outgoingId));

    // Animate text details
    gsap.fromTo(
      detailsRef.current,
      { y: directionRef.current === 1 ? 20 : -20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, delay: 0.2, ease: "power2.out" }
    );

    Flip.from(flipState.current, {
      targets,
      duration: 1,
      ease: "power3.inOut",
      absolute: true,
      props: "opacity",
      onEnter: (elements) => {
        elements.forEach((el) => {
          const htmlEl = el as HTMLElement;
          if (htmlEl.dataset.index === "main") {
            if (directionRef.current === -1) {
              gsap.fromTo(
                htmlEl,
                { opacity: 0, x: 200 },
                { opacity: 1, x: 0, duration: 1, ease: "power3.inOut" }
              );
            } else {
              gsap.fromTo(
                htmlEl,
                { opacity: 0, scale: 0.8 },
                { opacity: 1, scale: 1, duration: 1, ease: "power3.inOut" }
              );
            }
          } else if (htmlEl.dataset.index === "q2") {
            gsap.fromTo(
              htmlEl,
              { opacity: 0 },
              { opacity: 0.32, duration: 1, ease: "power3.inOut" }
            );
          }
        });
      },
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });

    const outgoingEl = document.querySelector<HTMLElement>(`[data-flip-id='${outgoingId}']`);
    if (outgoingEl) {
      gsap.fromTo(
        outgoingEl,
        { opacity: 0 },
        {
          opacity: outgoingEl.dataset.index === "q1" ? 0.55 : 0.32,
          duration: 0.6,
          delay: 0.4,
        }
      );
    }

    flipState.current = null;
  }, [order]);

  // Set up an infinite interval for automatic carousel play
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isAnimatingRef.current) {
        next();
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [order]);

  // Parallax effect on scroll
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(".parallax-wrapper", {
        y: "8%",
        ease: "none",
        scrollTrigger: {
          trigger: ".showcase-section",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <section id="shop" className="showcase-section relative w-full overflow-x-clip bg-white lg:h-screen lg:min-h-screen lg:overflow-x-visible">
      <div className="grid grid-cols-1 lg:h-full lg:min-h-0 lg:grid-cols-[62%_38%]">
        <ProductStage
          activeProduct={activeProduct}
          q1Product={q1Product}
          q2Product={q2Product}
          mainImgRef={mainImgRef}
          onPrev={prev}
          onNext={next}
        />

        <ProductDetails
          product={activeProduct}
          mounted={mounted}
          selectedSize={selectedSize}
          selectedColor={selectedColor}
          detailsRef={detailsRef}
          onSelectSize={setSelectedSize}
          onSelectColor={setSelectedColor}
        />
      </div>
    </section>
  );
}
