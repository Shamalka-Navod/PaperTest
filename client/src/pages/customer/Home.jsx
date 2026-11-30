import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiShoppingBag,
  FiStar,
  FiTruck,
} from "react-icons/fi";

import Navbar from "../../components/customer/Navbar";
import Footer from "../../components/customer/Footer";

import heroImage from "../../assets/images/banners/hero.jpg";

import cinnamon from "../../assets/images/products/cinnamon.jpeg";
import chilliPowder from "../../assets/images/products/chilli-powder.jpeg";
import blackPepper from "../../assets/images/products/black-pepper-powder.jpeg";
import curryPowder from "../../assets/images/products/curry-powder.jpeg";

import homemadeFoods from "../../assets/images/categories/homemade-foods.jpg";

function Home() {
  const products = [
    {
      id: 1,
      name: "Ceylon Cinnamon",
      price: 850,
      image: cinnamon,
      category: "Spices",
    },
    {
      id: 2,
      name: "Premium Black Pepper",
      price: 750,
      image: blackPepper,
      category: "Spices",
    },
    {
      id: 3,
      name: "Ceylon Chilli Powder",
      price: 650,
      image: chilliPowder,
      category: "Chili Products",
    },
    {
      id: 4,
      name: "Premium Curry Powder",
      price: 700,
      image: curryPowder,
      category: "Spices",
    },
  ];

  return (
    <div className="bg-[#0f0f0f] text-white min-h-screen">
      <Navbar />

      {/* ================= HERO ================= */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        <img
          src={heroImage}
          alt="Peper Taste"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#0f0f0f] via-[#0f0f0f]/80 to-transparent" />

        <div className="relative z-10 max-w-[1450px] mx-auto w-full px-6 lg:px-10 py-24">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <p className="uppercase tracking-[7px] text-[#D4A63A] font-semibold mb-6">
              AUTHENTIC SRI LANKAN TASTE
            </p>

            <h1 className="text-5xl md:text-6xl lg:text-8xl font-black leading-[1.05]">
              Taste the
              <span className="text-[#D4A63A]"> Real </span>
              Sri Lanka
            </h1>

            <p className="text-gray-400 text-lg md:text-xl leading-8 mt-8 max-w-2xl">
              Discover premium Sri Lankan spices, delicious homemade foods
              and authentic flavours carefully prepared and delivered fresh
              to your doorstep.
            </p>

            <div className="flex flex-wrap gap-4 mt-10">
              <Link
                to="/shop"
                className="inline-flex items-center gap-3 bg-[#D4A63A] hover:bg-[#bf8d22] text-black font-bold px-8 py-4 rounded-full transition-all duration-300 hover:scale-105"
              >
                Shop Now
                <FiArrowRight size={20} />
              </Link>

              <Link
                to="/categories"
                className="inline-flex items-center gap-3 border border-[#D4A63A] text-[#D4A63A] hover:bg-[#D4A63A] hover:text-black font-bold px-8 py-4 rounded-full transition-all duration-300"
              >
                Explore Categories
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section className="py-20 bg-[#111111]">
        <div className="max-w-[1300px] mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Feature
              icon={<FiStar size={25} />}
              title="Premium Quality"
              text="Carefully selected ingredients for authentic taste."
            />

            <Feature
              icon={<FiTruck size={25} />}
              title="Islandwide Delivery"
              text="Fast and secure delivery anywhere in Sri Lanka."
            />

            <Feature
              icon={<FiShoppingBag size={25} />}
              title="Fresh Products"
              text="Hygienically prepared and professionally packed."
            />
          </div>
        </div>
      </section>

      {/* ================= PRODUCTS ================= */}
      <section className="py-28">
        <div className="max-w-[1450px] mx-auto px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
          >
            <div>
              <p className="uppercase tracking-[6px] text-[#D4A63A] font-semibold">
                OUR COLLECTION
              </p>

              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black mt-4">
                Featured
                <span className="text-[#D4A63A]"> Products</span>
              </h2>

              <p className="text-gray-400 mt-5 max-w-2xl">
                Explore some of our most popular Sri Lankan spices and food
                products.
              </p>
            </div>

            <Link
              to="/shop"
              className="text-[#D4A63A] font-semibold flex items-center gap-2 hover:gap-4 transition-all"
            >
              View All Products
              <FiArrowRight />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -8 }}
                className="bg-[#181818] border border-[#292929] rounded-3xl overflow-hidden hover:border-[#D4A63A] transition-all duration-500"
              >
                <Link to={`/products/${product.id}`}>
                  <div className="relative h-72 overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                    />

                    <span className="absolute top-4 left-4 bg-black/80 text-[#D4A63A] text-xs font-semibold px-4 py-2 rounded-full">
                      {product.category}
                    </span>
                  </div>
                </Link>

                <div className="p-6">
                  <h3 className="text-xl font-bold">{product.name}</h3>

                  <div className="flex items-center gap-1 text-[#D4A63A] mt-3">
                    <FiStar size={15} />
                    <FiStar size={15} />
                    <FiStar size={15} />
                    <FiStar size={15} />
                    <FiStar size={15} />
                  </div>

                  <div className="flex items-center justify-between mt-5">
                    <p className="text-[#D4A63A] text-xl font-black">
                      Rs. {product.price.toLocaleString()}
                    </p>

                    <Link
                      to={`/products/${product.id}`}
                      className="w-11 h-11 rounded-xl bg-[#D4A63A] text-black flex items-center justify-center hover:scale-105 transition"
                    >
                      <FiShoppingBag size={19} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= HOMEMADE ================= */}
      <section className="py-28 bg-[#151515]">
        <div className="max-w-[1450px] mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <p className="uppercase tracking-[6px] text-[#D4A63A] font-semibold">
                HOMEMADE COLLECTION
              </p>

              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black mt-5">
                Traditional
                <span className="text-[#D4A63A]"> Homemade Taste</span>
              </h2>

              <p className="text-gray-400 text-lg leading-8 mt-7">
                Enjoy authentic Sri Lankan homemade foods prepared using
                traditional recipes and carefully selected ingredients.
              </p>

              <p className="text-gray-400 leading-8 mt-5">
                From spicy sambals to delicious traditional baduma, discover
                flavours that bring the taste of Sri Lankan homes directly to
                your table.
              </p>

              <Link
                to="/shop"
                className="inline-flex items-center gap-3 bg-[#D4A63A] text-black font-bold px-8 py-4 rounded-full mt-9 hover:bg-[#bf8d22] transition"
              >
                Explore Homemade Foods
                <FiArrowRight />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <img
                src={homemadeFoods}
                alt="Homemade Sri Lankan Foods"
                className="w-full h-[500px] object-cover rounded-[35px] border border-[#D4A63A]/20 shadow-2xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-28">
        <div className="max-w-[1300px] mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-[35px] border border-[#D4A63A]/20 bg-gradient-to-r from-[#1d1d1d] to-[#111111] p-10 md:p-16 text-center"
          >
            <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-[#D4A63A]/10 blur-3xl" />

            <div className="relative z-10">
              <p className="uppercase tracking-[6px] text-[#D4A63A] font-semibold">
                PEPER TASTE
              </p>

              <h2 className="text-4xl md:text-5xl font-black mt-5">
                Ready to Taste
                <span className="text-[#D4A63A]"> Sri Lanka?</span>
              </h2>

              <p className="text-gray-400 max-w-2xl mx-auto mt-6 leading-8">
                Browse our collection and bring authentic Sri Lankan flavours
                to your home.
              </p>

              <Link
                to="/shop"
                className="inline-flex items-center gap-3 bg-[#D4A63A] text-black font-bold px-10 py-4 rounded-full mt-8 hover:bg-[#bf8d22] transition hover:scale-105"
              >
                Start Shopping
                <FiArrowRight />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

/* ================= FEATURE COMPONENT ================= */

function Feature({ icon, title, text }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="flex items-center gap-5 bg-[#181818] border border-[#292929] rounded-2xl p-6 hover:border-[#D4A63A] transition-all"
    >
      <div className="w-14 h-14 shrink-0 rounded-xl bg-[#D4A63A]/10 text-[#D4A63A] flex items-center justify-center">
        {icon}
      </div>

      <div>
        <h3 className="text-white font-bold text-lg">{title}</h3>
        <p className="text-gray-500 text-sm mt-1">{text}</p>
      </div>
    </motion.div>
  );
}

export default Home;