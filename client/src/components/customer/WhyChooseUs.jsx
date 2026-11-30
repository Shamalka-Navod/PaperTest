import { motion } from "framer-motion";
import {
  FiAward,
  FiShield,
  FiTruck,
  FiHeart,
  FiPackage,
  FiCheckCircle,
} from "react-icons/fi";

import whyChooseImage from "../../assets/images/whychoose/why-choose.jpg";

function WhyChooseUs() {
  const features = [
    {
      icon: <FiAward className="text-3xl" />,
      title: "Premium Quality",
      description:
        "We carefully select premium Sri Lankan spices and homemade products for the best taste.",
    },
    {
      icon: <FiShield className="text-3xl" />,
      title: "100% Natural",
      description:
        "No artificial colours or harmful preservatives. Only fresh natural ingredients.",
    },
    {
      icon: <FiTruck className="text-3xl" />,
      title: "Islandwide Delivery",
      description:
        "Fast and secure delivery anywhere in Sri Lanka with export quality packaging.",
    },
    {
      icon: <FiHeart className="text-3xl" />,
      title: "Homemade Taste",
      description:
        "Traditional homemade recipes prepared with love and authentic Sri Lankan flavour.",
    },
    {
      icon: <FiPackage className="text-3xl" />,
      title: "Vacuum Packing",
      description:
        "Professional vacuum packaging keeps every product fresh for a longer time.",
    },
    {
      icon: <FiCheckCircle className="text-3xl" />,
      title: "Trusted Brand",
      description:
        "Hundreds of satisfied customers trust Peper Taste for premium food products.",
    },
  ];

  return (
    <section className="bg-[#0f0f0f] py-32 overflow-hidden">
      <div className="max-w-[1500px] mx-auto px-6 lg:px-8">

        {/* Heading */}

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <p className="uppercase tracking-[8px] text-[#D4A63A] font-semibold">
            WHY CHOOSE US
          </p>

          <h2 className="text-white text-5xl lg:text-6xl font-black mt-6">
            Why Customers Love
            <span className="text-[#D4A63A]"> Peper Taste</span>
          </h2>

          <p className="text-gray-400 mt-8 text-lg max-w-3xl mx-auto leading-9">
            Authentic Sri Lankan spices, homemade foods and export quality
            packaging with premium customer service.
          </p>
        </motion.div>

        {/* Main Content */}

        <div className="grid lg:grid-cols-[1fr_1.15fr] gap-20 items-center mt-24">

          {/* Left Side */}

          <div>

            <div className="grid grid-cols-2 xl:grid-cols-3 gap-6">

              {features.map((item, index) => (

                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -8 }}
                  className="
                  bg-[#1b1b1b]
                  border
                  border-[#2b2b2b]
                  rounded-3xl
                  p-7
                  min-h-[320px]
                  flex
                  flex-col
                  hover:border-[#D4A63A]
                  transition-all
                  duration-500
                  "
                >
                  <div
                    className="
                    w-16
                    h-16
                    rounded-2xl
                    bg-[#D4A63A]/10
                    text-[#D4A63A]
                    flex
                    items-center
                    justify-center
                    "
                  >
                    {item.icon}
                  </div>

                  <h3 className="text-white text-3xl font-bold mt-6">
                    {item.title}
                  </h3>

                  <p className="text-gray-400 mt-5 leading-8">
                    {item.description}
                  </p>
                </motion.div>

              ))}

            </div>

          </div>

          {/* RIGHT IMAGE PART STARTS HERE */}
                    {/* Right Image */}

          <motion.div
            initial={{ opacity: 0, x: 80 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative w-full max-w-[900px] mx-auto"
          >
            {/* Golden Glow */}

            <div
              className="
              absolute
              -top-20
              -right-20
              w-72
              h-72
              rounded-full
              bg-[#D4A63A]/10
              blur-3xl
              "
            />

            <div
              className="
              absolute
              -bottom-20
              -left-20
              w-72
              h-72
              rounded-full
              bg-[#D4A63A]/10
              blur-3xl
              "
            />

            {/* Image */}

            <motion.img
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.5 }}
              src={whyChooseImage}
              alt="Why Choose Peper Taste"
              className="
              w-full
              rounded-[35px]
              object-cover
              border-2
              border-[#D4A63A]/20
              shadow-[0_0_70px_rgba(212,166,58,0.18)]
              "
            />

            {/* Floating Card */}

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="
              absolute
              bottom-8
              left-8
              bg-black/80
              backdrop-blur-xl
              border
              border-[#D4A63A]
              rounded-3xl
              px-8
              py-6
              shadow-2xl
              "
            >
              <h3 className="text-white text-3xl font-bold">
                Export Quality
              </h3>

              <p className="text-[#D4A63A] mt-2 text-lg">
                Vacuum Packing
              </p>
            </motion.div>

            {/* Top Badge */}

            <motion.div
              animate={{
                y: [0, -10, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
              }}
              className="
              absolute
              top-8
              right-8
              bg-white
              rounded-2xl
              px-6
              py-5
              shadow-xl
              "
            >
              <h2 className="text-[#D4A63A] text-4xl font-black">
                100%
              </h2>

              <p className="text-gray-700 font-semibold">
                Natural
              </p>
            </motion.div>

          </motion.div>

        </div>

        {/* Statistics */}
                <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-12 mt-28"
        >
          <div className="text-center">
            <h2 className="text-6xl font-black text-[#D4A63A]">20+</h2>
            <p className="text-gray-400 mt-3 text-lg">
              Premium Products
            </p>
          </div>

          <div className="text-center">
            <h2 className="text-6xl font-black text-[#D4A63A]">100%</h2>
            <p className="text-gray-400 mt-3 text-lg">
              Natural Ingredients
            </p>
          </div>

          <div className="text-center">
            <h2 className="text-6xl font-black text-[#D4A63A]">500+</h2>
            <p className="text-gray-400 mt-3 text-lg">
              Happy Customers
            </p>
          </div>

          <div className="text-center">
            <h2 className="text-6xl font-black text-[#D4A63A]">24/7</h2>
            <p className="text-gray-400 mt-3 text-lg">
              Customer Support
            </p>
          </div>
        </motion.div>

        {/* CTA Banner */}

        <motion.div
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mt-32"
        >
          <div
            className="
            relative
            overflow-hidden
            rounded-[35px]
            bg-gradient-to-r
            from-[#1b1b1b]
            via-[#181818]
            to-[#111111]
            border
            border-[#2b2b2b]
            p-12
            lg:p-16
            "
          >
            {/* Glow */}

            <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#D4A63A]/10 rounded-full blur-3xl"></div>

            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-[#D4A63A]/10 rounded-full blur-3xl"></div>

            <div className="relative z-10 flex flex-col lg:flex-row justify-between items-center gap-10">

              <div>

                <p className="uppercase tracking-[6px] text-[#D4A63A] font-semibold">
                  PEPER TASTE
                </p>

                <h2 className="text-white text-5xl font-black mt-5 leading-tight">
                  Taste The Best Of
                  <span className="text-[#D4A63A]">
                    {" "}Sri Lanka
                  </span>
                </h2>

                <p className="text-gray-400 mt-6 max-w-2xl text-lg leading-9">
                  Premium spices, homemade foods and export quality
                  vacuum packed products delivered with freshness,
                  quality and authentic Sri Lankan taste.
                </p>

              </div>

              <div className="flex flex-wrap gap-5">

                <button
                  className="
                  bg-[#D4A63A]
                  hover:bg-[#c49326]
                  text-black
                  px-10
                  py-4
                  rounded-full
                  font-bold
                  text-lg
                  transition
                  duration-300
                  hover:scale-105
                  "
                >
                  Shop Now
                </button>

                <button
                  className="
                  border
                  border-[#D4A63A]
                  text-[#D4A63A]
                  hover:bg-[#D4A63A]
                  hover:text-black
                  px-10
                  py-4
                  rounded-full
                  font-bold
                  text-lg
                  transition
                  duration-300
                  "
                >
                  Contact Us
                </button>

              </div>

            </div>

          </div>

        </motion.div>

      </div>
    </section>
  );
}

export default WhyChooseUs;