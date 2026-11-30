import { motion } from "framer-motion";
import { Link } from "react-router-dom";

import {
  FiShield,
  FiPackage,
  FiTruck,
  FiGlobe,
  FiArrowRight,
} from "react-icons/fi";

import serviceImage from "../../assets/images/services/vacuum-packing.jpg";

function OtherServices() {
  const features = [
    {
      icon: <FiGlobe size={24} />,
      title: "Export Ready",
      text: "Professional vacuum packing for export quality products.",
    },
    {
      icon: <FiShield size={24} />,
      title: "Hygienic Packing",
      text: "Food-safe and hygienic packaging to preserve freshness.",
    },
    {
      icon: <FiPackage size={24} />,
      title: "Long Lasting",
      text: "Keeps spices and homemade foods fresh for a longer time.",
    },
    {
      icon: <FiTruck size={24} />,
      title: "Travel Friendly",
      text: "Perfect for travelling and islandwide delivery.",
    },
  ];

  return (
    <section className="relative bg-[#0f0f0f] py-28 overflow-hidden">

      {/* Background Glow */}

      <div className="absolute top-0 left-0 w-96 h-96 bg-[#D4A63A]/10 blur-[150px] rounded-full"></div>

      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#D4A63A]/10 blur-[150px] rounded-full"></div>

      <div className="relative z-10 max-w-[1500px] mx-auto px-8">

        {/* Section Title */}

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: .7 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >

          <p className="uppercase tracking-[6px] text-[#D4A63A] font-semibold">
            Our Other Services
          </p>

          <h2 className="text-white text-5xl lg:text-6xl font-black mt-5">
            Professional
            <span className="text-[#D4A63A]">
              {" "}Vacuum Packing
            </span>
          </h2>

          <p className="text-gray-400 max-w-3xl mx-auto mt-8 text-lg leading-8">
            We provide export-quality vacuum packing services for spices,
            homemade foods, dried fish and many other food products.
            Preserve freshness, flavour and quality for local delivery,
            travelling and international shipping.
          </p>

        </motion.div>

        {/* Main Layout */}

        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* LEFT SIDE */}

          <motion.div
            initial={{ opacity: 0, x: -80 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: .8 }}
            viewport={{ once: true }}
          >

            <h3 className="text-white text-4xl font-bold leading-tight">

              Export Quality

              <br />

              Vacuum Packing

            </h3>

            <p className="text-gray-400 mt-8 leading-8 text-lg">

              Our vacuum packing service helps extend shelf life while
              maintaining the original taste, aroma and freshness of your
              products.

              Perfect for spices, homemade foods, dried fish,
              travel packs and export orders.

            </p>

            {/* Feature Cards */}

            <div className="grid sm:grid-cols-2 gap-5 mt-12">

              {features.map((item, index) => (

                <motion.div
                  key={index}
                  whileHover={{
                    y: -8,
                    scale: 1.03,
                  }}
                  className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6 transition duration-300"
                >

                  <div className="text-[#D4A63A]">
                    {item.icon}
                  </div>

                  <h4 className="text-white font-bold mt-5">
                    {item.title}
                  </h4>

                  <p className="text-gray-400 text-sm mt-3 leading-7">
                    {item.text}
                  </p>

                </motion.div>

              ))}

            </div>

            {/* Buttons */}

            <div className="flex flex-wrap gap-5 mt-12">

              <Link
                to="/contact"
                className="bg-[#D4A63A] hover:bg-[#bf8e23] px-8 py-4 rounded-full text-white font-semibold transition duration-300 flex items-center gap-3"
              >

                Contact Us

                <FiArrowRight />

              </Link>

              <Link
                to="/about"
                className="border border-white/20 hover:border-[#D4A63A] hover:bg-[#D4A63A]/10 px-8 py-4 rounded-full text-white font-semibold transition duration-300"
              >

                Learn More

              </Link>

            </div>

          </motion.div>
                    {/* RIGHT SIDE */}

          <motion.div
            initial={{ opacity: 0, x: 80 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="relative"
          >
            {/* Main Image */}

            <div className="relative rounded-3xl overflow-hidden shadow-2xl">

              <img
                src={serviceImage}
                alt="Vacuum Packing Service"
                className="w-full h-[700px] object-cover hover:scale-105 transition duration-700"
              />

              {/* Dark Overlay */}

              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>

              {/* Bottom Text */}

              <div className="absolute bottom-8 left-8">

                <p className="uppercase tracking-[5px] text-[#D4A63A] text-sm">
                  Export Quality
                </p>

                <h3 className="text-white text-4xl font-bold mt-3">
                  Vacuum Packing
                </h3>

                <p className="text-gray-200 mt-3 max-w-sm">
                  Safe, hygienic and premium packing
                  for spices, homemade foods and
                  export products.
                </p>

              </div>

            </div>

            {/* Floating Card 1 */}

            <motion.div
              animate={{
                y: [0, -10, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: 3,
              }}
              className="absolute top-10 -left-10 bg-white rounded-2xl shadow-xl p-6 hidden lg:block"
            >

              <h4 className="text-[#D4A63A] text-4xl font-black">
                100%
              </h4>

              <p className="text-gray-700 mt-2 font-medium">
                Hygienic Packing
              </p>

            </motion.div>

            {/* Floating Card 2 */}

            <motion.div
              animate={{
                y: [0, 10, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: 4,
              }}
              className="absolute bottom-14 -right-10 bg-[#D4A63A] text-white rounded-2xl shadow-2xl p-6 hidden lg:block"
            >

              <h4 className="text-3xl font-black">
                Export
              </h4>

              <p className="mt-2">
                Ready Packaging
              </p>

            </motion.div>

            {/* Floating Card 3 */}

            <motion.div
              animate={{
                scale: [1, 1.05, 1],
              }}
              transition={{
                repeat: Infinity,
                duration: 2.5,
              }}
              className="absolute top-1/2 -left-12 bg-black border border-[#D4A63A] rounded-full px-8 py-5 hidden xl:flex items-center gap-3"
            >

              <FiShield
                size={26}
                className="text-[#D4A63A]"
              />

              <div>

                <p className="text-white font-semibold">
                  Premium Quality
                </p>

                <span className="text-gray-400 text-sm">
                  Trusted Service
                </span>

              </div>

            </motion.div>

          </motion.div>

        </div>
                {/* Bottom Statistics */}

        <motion.div
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-8 mt-24"
        >

          <div className="text-center border border-white/10 rounded-2xl p-8 bg-white/5 backdrop-blur-md">

            <h2 className="text-[#D4A63A] text-5xl font-black">
              500+
            </h2>

            <p className="text-gray-300 mt-3">
              Happy Customers
            </p>

          </div>

          <div className="text-center border border-white/10 rounded-2xl p-8 bg-white/5 backdrop-blur-md">

            <h2 className="text-[#D4A63A] text-5xl font-black">
              100%
            </h2>

            <p className="text-gray-300 mt-3">
              Hygienic Packing
            </p>

          </div>

          <div className="text-center border border-white/10 rounded-2xl p-8 bg-white/5 backdrop-blur-md">

            <h2 className="text-[#D4A63A] text-5xl font-black">
              24/7
            </h2>

            <p className="text-gray-300 mt-3">
              Customer Support
            </p>

          </div>

          <div className="text-center border border-white/10 rounded-2xl p-8 bg-white/5 backdrop-blur-md">

            <h2 className="text-[#D4A63A] text-5xl font-black">
              Export
            </h2>

            <p className="text-gray-300 mt-3">
              Quality Service
            </p>

          </div>

        </motion.div>

      </div>

    </section>
  );
}

export default OtherServices;