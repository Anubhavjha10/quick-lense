"use client";

import Image from "next/image";
import { Star, Heart, Gift, LineChart, ChevronDown } from "lucide-react";
import { useRef, useState } from "react";
import { featuredProductImages } from "@/data/home";
import { useScrollReveal } from "@/hooks/useScrollReveal";

export default function FeaturedProduct() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeImage, setActiveImage] = useState<string>(featuredProductImages[0]);

  useScrollReveal(sectionRef, {
    selector: ".feat-reveal",
    start: "top 80%",
    triggerMode: "section",
  });

  return (
    <section ref={sectionRef} className="w-full bg-[#F9F9F9] py-16 px-4 md:px-8">
      <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row gap-12 lg:gap-20 items-center lg:items-start">
        {/* Left: Images */}
        <div className="feat-reveal w-full lg:w-1/2 flex flex-col gap-4">
          <div className="relative w-full aspect-[4/3] sm:aspect-square rounded-[2rem] overflow-hidden bg-[#C9C9C9]">
            <Image
              src={activeImage}
              alt="Titanium Air Main"
              fill
              className="object-cover object-top"
            />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {featuredProductImages.map((img, idx) => (
              <div
                key={idx}
                onClick={() => setActiveImage(img)}
                className={`relative aspect-square rounded-[1.25rem] overflow-hidden cursor-pointer transition-all duration-300 border-2 ${
                  activeImage === img ? "border-yellow-400 p-0.5" : "border-transparent"
                } bg-white shadow-sm hover:shadow-md`}
              >
                <div className="relative w-full h-full rounded-xl overflow-hidden">
                  <Image src={img} alt={`Thumbnail ${idx}`} fill className="object-cover object-top" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Details */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center py-4 lg:py-8">
          <h2 className="feat-reveal text-6xl md:text-7xl font-bold text-ink mb-6 tracking-tight font-sans">
            Titanium Air
          </h2>

          <p className="feat-reveal text-gray-500 text-lg leading-relaxed mb-8 max-w-xl">
            Lightweight Titanium Frames, Designed For Comfort That Feels As Effortless As Morning Light. Precision Hinges, Balanced Nose Pads, And Clean Style Made For Days That Move At Your Pace.
          </p>

          <div className="feat-reveal flex items-center gap-6 mb-10">
            <span className="text-4xl font-bold text-ink">$800.00</span>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={18}
                  className={i < 4 ? "fill-yellow-400 text-yellow-400" : "fill-yellow-400 text-yellow-400"}
                />
              ))}
              <span className="ml-2 font-bold text-lg text-ink">4.5</span>
            </div>
          </div>

          <div className="feat-reveal mb-8 max-w-xl">
            <h3 className="font-semibold text-lg text-ink mb-4">Available Options:</h3>
            <div className="flex flex-col sm:flex-row gap-4">
              {/* To Order Card */}
              <div className="flex-1 rounded-[1.5rem] bg-white p-5 flex items-center gap-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100">
                <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center shrink-0">
                  <Gift className="text-gray-600" size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">To Order</p>
                  <p className="font-bold text-xl text-ink">$2,580</p>
                </div>
              </div>

              {/* In Stock Card */}
              <div className="flex-1 rounded-[1.5rem] bg-white p-5 flex items-center gap-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100">
                <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center shrink-0">
                  <LineChart className="text-gray-600" size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">In Stock</p>
                  <p className="font-bold text-xl text-ink">$5,980</p>
                </div>
              </div>
            </div>
          </div>

          <div className="feat-reveal mb-10 max-w-xl">
            <h3 className="font-semibold text-lg text-ink mb-4">Frame Fit</h3>
            <div className="flex gap-4 items-center">
              <div className="relative flex-1">
                <select className="w-full h-14 rounded-full border border-gray-300 px-6 text-ink font-medium appearance-none bg-transparent outline-none focus:border-yellow-400 transition-colors cursor-pointer">
                  <option>Frame Size</option>
                  <option>48mm</option>
                  <option>52mm</option>
                  <option>56mm</option>
                </select>
                <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={20} />
              </div>

              <div className="relative flex-1">
                <select className="w-full h-14 rounded-full border border-gray-300 px-6 text-ink font-medium appearance-none bg-transparent outline-none focus:border-yellow-400 transition-colors cursor-pointer">
                  <option>Color</option>
                  <option>Tortoise</option>
                  <option>Matte Black</option>
                  <option>Crystal Clear</option>
                </select>
                <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={20} />
              </div>

              <button className="w-14 h-14 rounded-full bg-[#fceb20] flex items-center justify-center shrink-0 hover:bg-[#e6d61a] transition-colors shadow-sm">
                <Heart className="text-ink" size={20} />
              </button>
            </div>
          </div>

          <button className="feat-reveal w-full max-w-xl h-16 rounded-full bg-white border border-gray-200 shadow-sm font-bold text-lg text-ink hover:bg-gray-50 transition-colors">
            Add Eyewear to Bag
          </button>
        </div>
      </div>
    </section>
  );
}
