import HeroSection from "@/components/home/HeroSection";
import ProductShowcase from "@/components/product/ProductShowcase";
import PopularPicks from "@/components/home/PopularPicks";
import IdentityShowcase from "@/components/home/IdentityShowcase";
import CategoryGrid from "@/components/home/CategoryGrid";
import FeaturedProduct from "@/components/home/FeaturedProduct";
import NewArrivals from "@/components/home/NewArrivals";
import Testimonials from "@/components/home/Testimonials";
import Footer from "@/components/layout/Footer";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <ProductShowcase />
      <PopularPicks />
      <IdentityShowcase />
      <CategoryGrid />
      <FeaturedProduct />
      <NewArrivals />
      <Testimonials />
      <Footer />
    </main>
  );
}
