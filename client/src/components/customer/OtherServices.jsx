import { motion } from "framer-motion";
import { Link } from "react-router-dom";

import {
  FiCheckCircle,
  FiArrowRight,
} from "react-icons/fi";

import serviceImage from "../../assets/images/services/vacuum-packing.jpg";

function OtherServices() {

  const features = [
    "Export Quality Vacuum Packing",
    "Food Safe & Hygienic",
    "Keeps Products Fresh Longer",
    "Perfect for Local & Overseas Delivery",
    "Ideal for Spices & Homemade Foods",
  ];

  return (
    <section className="bg-[#111111] py-28">

      <div className="max-w-[1500px] mx-auto px-8">

        {/* Heading */}

        <motion.div
          initial={{opacity:0,y:40}}
          whileInView={{opacity:1,y:0}}
          transition={{duration:.7}}
          viewport={{once:true}}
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

          <p className="text-gray-400 text-lg leading-9 max-w-3xl mx-auto mt-8">

            Preserve freshness, flavour and quality with our
            professional vacuum packing service.

            Ideal for spices, homemade foods,
            dried fish and export products.

          </p>

        </motion.div>

        {/* Main Layout */}

        <div className="grid lg:grid-cols-[0.8fr_1.4fr] gap-14 items-center">

          {/* LEFT */}

          <motion.div
            initial={{opacity:0,x:-60}}
            whileInView={{opacity:1,x:0}}
            transition={{duration:.8}}
            viewport={{once:true}}
          >

            <h3 className="text-white text-4xl font-bold leading-tight">

              Why Choose Our

              <br/>

              Vacuum Packing?

            </h3>

            <p className="text-gray-400 text-lg leading-9 mt-8">

              Our premium vacuum packing protects your
              products from moisture, dust and air while
              keeping them fresh for a longer period.

              Perfect for travelling,
              retail sales and export.

            </p>

            {/* Feature List */}

            <div className="space-y-5 mt-10">

              {features.map((item,index)=>(

                <div
                  key={index}
                  className="flex items-center gap-4"
                >

                  <div className="text-[#D4A63A]">

                    <FiCheckCircle size={24}/>

                  </div>

                  <p className="text-gray-300 text-lg">

                    {item}

                  </p>

                </div>

              ))}

            </div>

            {/* Buttons */}

            <div className="flex gap-5 mt-12 flex-wrap">

              <Link
                to="/contact"
                className="bg-[#D4A63A] hover:bg-[#c49326] px-8 py-4 rounded-full text-white font-semibold flex items-center gap-3 transition"
              >

                Contact Us

                <FiArrowRight/>

              </Link>

              <Link
                to="/about"
                className="border border-[#D4A63A] text-white px-8 py-4 rounded-full hover:bg-[#D4A63A] transition"
              >

                Learn More

              </Link>

            </div>

          </motion.div>

          {/* RIGHT */}

          <motion.div
            initial={{opacity:0,x:60}}
            whileInView={{opacity:1,x:0}}
            transition={{duration:.8}}
            viewport={{once:true}}
          >

            <div className="bg-[#1b1b1b] rounded-3xl p-4 border border-[#2d2d2d] shadow-2xl">
              <img
  src={serviceImage}
  alt="Vacuum Packing"
  className="w-full h-auto rounded-2xl"
/>

            </div>

          </motion.div>

        </div>
                {/* Bottom Section */}

        <motion.div
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mt-24"
        >

          {/* Divider */}

          <div className="w-full h-px bg-gradient-to-r from-transparent via-[#D4A63A] to-transparent mb-16"></div>

          {/* Statistics */}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">

            <div className="text-center">

              <h2 className="text-[#D4A63A] text-5xl font-black">
                100%
              </h2>

              <p className="text-gray-400 mt-3">
                Food Safe Packing
              </p>

            </div>

            <div className="text-center">

              <h2 className="text-[#D4A63A] text-5xl font-black">
                Export
              </h2>

              <p className="text-gray-400 mt-3">
                Quality Standard
              </p>

            </div>

            <div className="text-center">

              <h2 className="text-[#D4A63A] text-5xl font-black">
                Fresh
              </h2>

              <p className="text-gray-400 mt-3">
                Longer Shelf Life
              </p>

            </div>

            <div className="text-center">

              <h2 className="text-[#D4A63A] text-5xl font-black">
                24/7
              </h2>

              <p className="text-gray-400 mt-3">
                Customer Support
              </p>

            </div>

          </div>

          {/* Call To Action */}

          <div className="mt-20 bg-[#181818] border border-[#2d2d2d] rounded-3xl p-10 lg:p-14 flex flex-col lg:flex-row items-center justify-between gap-8">

            <div>

              <h3 className="text-white text-3xl font-bold">
                Need Vacuum Packing Service?
              </h3>

              <p className="text-gray-400 mt-4 max-w-xl leading-8">
                Contact Peper Taste today for professional vacuum packing
                services for spices, homemade foods, dried fish and other
                food products. We provide hygienic, travel-friendly and
                export-quality packaging.
              </p>

            </div>

            <Link
              to="/contact"
              className="bg-[#D4A63A] hover:bg-[#c49326] transition duration-300 text-white px-10 py-5 rounded-full font-semibold flex items-center gap-3 whitespace-nowrap"
            >
              Get Started
              <FiArrowRight />
            </Link>

          </div>

        </motion.div>

      </div>

    </section>
  );
}

export default OtherServices;