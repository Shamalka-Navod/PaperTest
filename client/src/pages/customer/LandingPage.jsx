import Navbar from "../../components/customer/Navbar";
import Hero from "../../components/customer/Hero";
import Categories from "../../components/customer/Categories";
import OtherServices from "../../components/customer/OtherServices";
import WhyChooseUs from "../../components/customer/WhyChooseUs";
import Testimonials from "../../components/customer/Testimonials";
import Newsletter from "../../components/customer/Newsletter";
import Footer from "../../components/customer/Footer";

function LandingPage() {
  return (
    <>
      <Navbar />
      <Hero />
      <Categories />
      <OtherServices />
      <WhyChooseUs />
      <Testimonials />
      <Newsletter />
      <Footer />
    </>
  );
}

export default LandingPage;