import { motion } from "framer-motion";
import {
  FiStar,
  FiCheckCircle,
  FiMessageCircle,
  FiArrowRight,
} from "react-icons/fi";

import customer1 from "../../assets/images/testimonials/customer1.jpg";
import customer2 from "../../assets/images/testimonials/customer2.jpg";
import customer3 from "../../assets/images/testimonials/customer3.jpg";

function Testimonials() {
  const testimonials = [
    {
      id: 1,
      name: "Kasuni Perera",
      location: "Colombo",
      image: customer1,
      review:
        "The spices are really fresh and the aroma is amazing. The packaging was also very neat and professional.",
    },
    {
      id: 2,
      name: "Nimal Silva",
      location: "Kandy",
      image: customer2,
      review:
        "I ordered homemade food and spices from Peper Taste. Everything arrived fresh and tasted absolutely delicious.",
    },
    {
      id: 3,
      name: "Dilani Fernando",
      location: "Gampaha",
      image: customer3,
      review:
        "Excellent quality and fast delivery. I really love the authentic Sri Lankan taste of their homemade products.",
    },
  ];

  return (
    <section className="bg-[#faf7f2] py-32 overflow-hidden">

      <div className="max-w-[1500px] mx-auto px-6 lg:px-8">

        {/* Heading */}

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >

          <p className="uppercase tracking-[7px] text-[#D4A63A] font-semibold">
            CUSTOMER REVIEWS
          </p>

          <h2 className="text-5xl lg:text-6xl font-black text-[#111111] mt-6">
            What Our Customers
            <span className="text-[#D4A63A]">
              {" "}Say
            </span>
          </h2>

          <p className="text-gray-500 text-lg max-w-3xl mx-auto mt-7 leading-9">
            Real experiences from customers who love the authentic taste,
            premium quality and service of Peper Taste.
          </p>

        </motion.div>

        {/* Rating Summary */}

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="flex flex-col sm:flex-row justify-center items-center gap-5 mt-14"
        >

          <div className="flex items-center gap-1">

            {[1, 2, 3, 4, 5].map((star) => (
              <FiStar
                key={star}
                className="text-[#D4A63A] fill-[#D4A63A]"
                size={24}
              />
            ))}

          </div>

          <div className="h-6 w-px bg-gray-300 hidden sm:block"></div>

          <p className="text-gray-700 font-semibold">
            5.0 / 5 Customer Rating
          </p>

        </motion.div>

        {/* Review Cards */}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mt-20">

          {testimonials.map((item, index) => (

            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                delay: index * 0.15,
                duration: 0.7,
              }}
              whileHover={{ y: -10 }}
              className="
                group
                relative
                bg-white
                rounded-[30px]
                p-8
                border
                border-gray-100
                shadow-lg
                hover:shadow-2xl
                hover:border-[#D4A63A]/40
                transition-all
                duration-500
              "
            >

              {/* Quote Icon */}

              <div
                className="
                  absolute
                  top-7
                  right-7
                  w-12
                  h-12
                  rounded-full
                  bg-[#D4A63A]/10
                  text-[#D4A63A]
                  flex
                  items-center
                  justify-center
                  group-hover:bg-[#D4A63A]
                  group-hover:text-white
                  transition
                  duration-300
                "
              >
                <FiMessageCircle size={21} />
              </div>

              {/* Stars */}

              <div className="flex gap-1">

                {[1, 2, 3, 4, 5].map((star) => (

                  <FiStar
                    key={star}
                    size={19}
                    className="
                      text-[#D4A63A]
                      fill-[#D4A63A]
                    "
                  />

                ))}

              </div>

              {/* Review */}

              <p className="text-gray-600 text-lg leading-8 mt-7 min-h-[150px]">
                “{item.review}”
              </p>

              {/* Customer */}

              <div className="flex items-center gap-4 mt-8 pt-6 border-t border-gray-100">

                <img
                  src={item.image}
                  alt={item.name}
                  className="
                    w-16
                    h-16
                    rounded-full
                    object-cover
                    border-2
                    border-[#D4A63A]/30
                  "
                />

                <div>

                  <h3 className="text-[#111111] font-bold text-lg">
                    {item.name}
                  </h3>

                  <p className="text-gray-500 text-sm mt-1">
                    {item.location}
                  </p>

                  <div className="flex items-center gap-1 mt-2">

                    <FiCheckCircle
                      size={14}
                      className="text-green-600"
                    />

                    <span className="text-green-600 text-xs font-semibold">
                      Verified Customer
                    </span>

                  </div>

                </div>

              </div>

            </motion.div>

          ))}

        </div>
                {/* Customer Trust Stats */}

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="
            grid
            grid-cols-2
            lg:grid-cols-4
            gap-6
            mt-20
          "
        >

          {/* Rating */}

          <div
            className="
              bg-white
              rounded-3xl
              p-7
              text-center
              border
              border-gray-100
              shadow-md
            "
          >

            <h3 className="text-4xl font-black text-[#D4A63A]">
              5.0
            </h3>

            <div className="flex justify-center gap-1 mt-3">

              {[1, 2, 3, 4, 5].map((star) => (

                <FiStar
                  key={star}
                  size={16}
                  className="text-[#D4A63A] fill-[#D4A63A]"
                />

              ))}

            </div>

            <p className="text-gray-500 mt-3">
              Average Rating
            </p>

          </div>

          {/* Customers */}

          <div
            className="
              bg-white
              rounded-3xl
              p-7
              text-center
              border
              border-gray-100
              shadow-md
            "
          >

            <h3 className="text-4xl font-black text-[#D4A63A]">
              500+
            </h3>

            <p className="text-gray-500 mt-3">
              Happy Customers
            </p>

          </div>

          {/* Products */}

          <div
            className="
              bg-white
              rounded-3xl
              p-7
              text-center
              border
              border-gray-100
              shadow-md
            "
          >

            <h3 className="text-4xl font-black text-[#D4A63A]">
              20+
            </h3>

            <p className="text-gray-500 mt-3">
              Premium Products
            </p>

          </div>

          {/* Support */}

          <div
            className="
              bg-white
              rounded-3xl
              p-7
              text-center
              border
              border-gray-100
              shadow-md
            "
          >

            <h3 className="text-4xl font-black text-[#D4A63A]">
              24/7
            </h3>

            <p className="text-gray-500 mt-3">
              Customer Support
            </p>

          </div>

        </motion.div>

        {/* CTA */}

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mt-24"
        >

          <div
            className="
              relative
              overflow-hidden
              rounded-[35px]
              bg-[#111111]
              p-10
              lg:p-16
              border
              border-[#222222]
            "
          >

            {/* Gold Glow */}

            <div
              className="
                absolute
                -top-32
                -right-32
                w-96
                h-96
                rounded-full
                bg-[#D4A63A]/10
                blur-3xl
              "
            />

            <div
              className="
                absolute
                -bottom-32
                -left-32
                w-96
                h-96
                rounded-full
                bg-[#D4A63A]/10
                blur-3xl
              "
            />

            <div
              className="
                relative
                z-10
                flex
                flex-col
                lg:flex-row
                items-center
                justify-between
                gap-10
              "
            >

              {/* CTA Text */}

              <div className="max-w-3xl">

                <p
                  className="
                    uppercase
                    tracking-[6px]
                    text-[#D4A63A]
                    font-semibold
                  "
                >
                  PEPER TASTE
                </p>

                <h2
                  className="
                    text-white
                    text-4xl
                    lg:text-5xl
                    font-black
                    mt-5
                    leading-tight
                  "
                >
                  Join Our Happy
                  <span className="text-[#D4A63A]">
                    {" "}Customers
                  </span>
                </h2>

                <p
                  className="
                    text-gray-400
                    text-lg
                    leading-8
                    mt-6
                  "
                >
                  Experience authentic Sri Lankan spices,
                  delicious homemade foods and premium quality
                  products delivered right to your doorstep.
                </p>

              </div>

              {/* CTA Button */}

              <div className="flex-shrink-0">

                <button
                  className="
                    group
                    flex
                    items-center
                    gap-3
                    bg-[#D4A63A]
                    hover:bg-[#c49326]
                    text-black
                    px-10
                    py-5
                    rounded-full
                    font-bold
                    text-lg
                    shadow-xl
                    hover:scale-105
                    transition-all
                    duration-300
                  "
                >

                  Shop Now

                  <FiArrowRight
                    size={22}
                    className="
                      group-hover:translate-x-1
                      transition-transform
                    "
                  />

                </button>

              </div>

            </div>

          </div>

        </motion.div>

      </div>

    </section>
  );
}

export default Testimonials;