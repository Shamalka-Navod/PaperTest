import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import heroImage from "../../assets/images/banners/hero.jpg";

function Hero() {
  return (
    <section className="relative min-h-[92vh] w-full overflow-hidden">

      {/* Background Image */}
      <motion.img
  src={heroImage}
  alt="Peper Taste Banner"
  initial={{ scale: 1 }}
  animate={{ scale: 1.05 }}
  transition={{ duration: 10, repeat: Infinity, repeatType: "reverse" }}
  className="absolute inset-0 w-full h-full object-cover object-center"
/>

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/20"></div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-[1500px] mx-auto min-h-[92vh] flex items-center -mt-12 px-8 lg:px-16">

        <div className="max-w-4xl">

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="uppercase tracking-[6px] text-[#D4A63A] font-semibold mb-6"
          >
            Welcome To Peper Taste
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: .2, duration: .8 }}
            className="text-white text-5xl md:text-7xl lg:text-[88px] font-black leading-[1.05] drop-shadow-2xl"
          >
            Premium Sri Lankan
            <br />

            <span className="text-white">
              Spices &
            </span>

            <br />

            <span className="text-[#D4A63A]">
              Homemade Foods
            </span>

          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: .4 }}
            className="mt-8 text-white/90 text-xl leading-9 max-w-xl"
          >
            Discover authentic Sri Lankan spices,
            homemade foods and premium ingredients
            carefully packed to preserve freshness,
            aroma and flavour.
          </motion.p>

          {/* Buttons */}

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: .6 }}
            className="mt-10 flex flex-wrap gap-5"
          >

            <Link
              to="/products"
              className="bg-[#D4A63A] hover:bg-[#b88920] hover:scale-105 text-white px-10 py-4 rounded-full text-lg font-semibold transition duration-300 shadow-xl"
            >
              Shop Now
            </Link>

            <Link
              to="/products"
              className="border border-white/30 bg-white/10 backdrop-blur-md text-white hover:bg-white hover:text-black px-10 py-4 rounded-full text-lg font-semibold transition duration-300"
            >
              Explore Products
            </Link>

          </motion.div>
                    {/* Statistics */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-16 max-w-3xl"
          >
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 shadow-xl hover:-translate-y-2 hover:bg-white/15 transition-all duration-300">
              <h2 className="text-[#D4A63A] text-4xl font-bold">20+</h2>
              <p className="text-white/90 mt-2">
                Premium Products
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 shadow-xl hover:-translate-y-2 hover:bg-white/15 transition-all duration-300">
              <h2 className="text-[#D4A63A] text-4xl font-bold">100%</h2>
              <p className="text-white/90 mt-2">
                Natural Ingredients
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 shadow-xl hover:-translate-y-2 hover:bg-white/15 transition-all duration-300">
              <h2 className="text-[#D4A63A] text-4xl font-bold">24/7</h2>
              <p className="text-white/90 mt-2">
                Customer Support
              </p>
            </div>
          </motion.div>

        </div>
      </div>

      {/* Scroll Down */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-8 h-14 rounded-full border-2 border-white/70 flex justify-center items-start pt-2">
          <div className="w-1.5 h-3 bg-white rounded-full"></div>
        </div>
      </div>

    </section>
  );
}

export default Hero;