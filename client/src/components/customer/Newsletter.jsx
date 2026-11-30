import { motion } from "framer-motion";

import {
  FiMail,
  FiArrowRight,
  FiGift,
  FiBell,
  FiPercent,
  FiCheckCircle,
} from "react-icons/fi";

function Newsletter() {
  return (
    <section className="bg-[#0f0f0f] py-16 sm:py-20 lg:py-28 overflow-hidden">
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">

        {/* ================= MAIN NEWSLETTER CARD ================= */}

        <motion.div
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="
            relative
            overflow-hidden
            rounded-[30px]
            sm:rounded-[35px]
            lg:rounded-[40px]
            bg-gradient-to-br
            from-[#1c1c1c]
            via-[#151515]
            to-[#0d0d0d]
            border
            border-[#2b2b2b]
            shadow-2xl
          "
        >

          {/* ================= BACKGROUND GLOW ================= */}

          <div
            className="
              absolute
              -top-40
              -right-40
              w-[300px]
              h-[300px]
              sm:w-[400px]
              sm:h-[400px]
              lg:w-[500px]
              lg:h-[500px]
              rounded-full
              bg-[#D4A63A]/10
              blur-3xl
              pointer-events-none
            "
          />

          <div
            className="
              absolute
              -bottom-40
              -left-40
              w-[300px]
              h-[300px]
              sm:w-[400px]
              sm:h-[400px]
              lg:w-[500px]
              lg:h-[500px]
              rounded-full
              bg-[#D4A63A]/5
              blur-3xl
              pointer-events-none
            "
          />

          {/* ================= DECORATIVE CIRCLES ================= */}

          <div
            className="
              absolute
              top-6
              right-6
              sm:top-10
              sm:right-10
              w-20
              h-20
              sm:w-28
              sm:h-28
              lg:w-32
              lg:h-32
              rounded-full
              border
              border-[#D4A63A]/10
              pointer-events-none
            "
          />

          <div
            className="
              absolute
              top-10
              right-10
              sm:top-16
              sm:right-16
              w-12
              h-12
              sm:w-16
              sm:h-16
              lg:w-20
              lg:h-20
              rounded-full
              border
              border-[#D4A63A]/10
              pointer-events-none
            "
          />

          {/* ================= CONTENT ================= */}

          <div
            className="
              relative
              z-10
              grid
              grid-cols-1
              lg:grid-cols-[1fr_1.2fr]
              gap-10
              sm:gap-12
              lg:gap-14
              items-center
              p-6
              sm:p-8
              md:p-12
              lg:p-20
            "
          >

            {/* ================================================= */}
            {/* LEFT SIDE */}
            {/* ================================================= */}

            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >

              {/* Icon */}

              <div
                className="
                  w-14
                  h-14
                  sm:w-16
                  sm:h-16
                  rounded-2xl
                  bg-[#D4A63A]/10
                  border
                  border-[#D4A63A]/20
                  text-[#D4A63A]
                  flex
                  items-center
                  justify-center
                "
              >
                <FiMail size={26} className="sm:w-[30px] sm:h-[30px]" />
              </div>

              {/* Small Heading */}

              <p
                className="
                  uppercase
                  tracking-[4px]
                  sm:tracking-[6px]
                  text-[#D4A63A]
                  font-semibold
                  mt-7
                  sm:mt-8
                  text-sm
                  sm:text-base
                "
              >
                STAY CONNECTED
              </p>

              {/* Main Heading */}

              <h2
                className="
                  text-white
                  text-3xl
                  sm:text-4xl
                  md:text-5xl
                  lg:text-6xl
                  font-black
                  leading-tight
                  mt-4
                  sm:mt-5
                "
              >
                Get Fresh Taste

                <span className="text-[#D4A63A] block">
                  Updates
                </span>
              </h2>

              {/* Description */}

              <p
                className="
                  text-gray-400
                  text-base
                  sm:text-lg
                  leading-7
                  sm:leading-8
                  mt-6
                  sm:mt-7
                  max-w-xl
                "
              >
                Subscribe to Peper Taste and be the first to know
                about new products, special offers, homemade food
                collections and exclusive deals.
              </p>

              {/* ================= BENEFITS ================= */}

              <div className="flex flex-col gap-4 mt-7 sm:mt-8">

                {/* Benefit 1 */}

                <div className="flex items-center gap-3">

                  <div className="text-[#D4A63A] flex-shrink-0">
                    <FiGift size={20} />
                  </div>

                  <p className="text-gray-300 text-sm sm:text-base">
                    Exclusive offers for subscribers
                  </p>

                </div>

                {/* Benefit 2 */}

                <div className="flex items-center gap-3">

                  <div className="text-[#D4A63A] flex-shrink-0">
                    <FiBell size={20} />
                  </div>

                  <p className="text-gray-300 text-sm sm:text-base">
                    New product notifications
                  </p>

                </div>

                {/* Benefit 3 */}

                <div className="flex items-center gap-3">

                  <div className="text-[#D4A63A] flex-shrink-0">
                    <FiPercent size={20} />
                  </div>

                  <p className="text-gray-300 text-sm sm:text-base">
                    Special discounts and promotions
                  </p>

                </div>

              </div>

            </motion.div>


            {/* ================================================= */}
            {/* RIGHT SIDE - FORM */}
            {/* ================================================= */}

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="
                bg-black/30
                backdrop-blur-xl
                rounded-[25px]
                sm:rounded-[30px]
                border
                border-white/5
                p-6
                sm:p-8
                md:p-10
                lg:p-12
              "
            >

              {/* Form Heading */}

              <p
                className="
                  text-white
                  text-xl
                  sm:text-2xl
                  font-bold
                "
              >
                Join Our Community
              </p>

              <p
                className="
                  text-gray-500
                  mt-3
                  text-sm
                  sm:text-base
                  leading-6
                "
              >
                Enter your email address to receive our latest
                updates and offers.
              </p>


              {/* ================= FORM ================= */}

              <form
                className="mt-7 sm:mt-8"
                onSubmit={(e) => e.preventDefault()}
              >

                {/* Input + Button */}

                <div
                  className="
                    flex
                    flex-col
                    sm:flex-row
                    gap-3
                  "
                >

                  {/* Email Input */}

                  <input
                    type="email"
                    placeholder="Enter your email address"
                    required
                    className="
                      w-full
                      h-14
                      sm:h-16
                      bg-[#1b1b1b]
                      border
                      border-[#333333]
                      rounded-2xl
                      px-5
                      sm:px-6
                      text-white
                      placeholder:text-gray-500
                      outline-none
                      focus:border-[#D4A63A]
                      focus:ring-1
                      focus:ring-[#D4A63A]
                      transition
                      duration-300
                    "
                  />

                  {/* Subscribe Button */}

                  <button
                    type="submit"
                    className="
                      w-full
                      sm:w-auto
                      min-w-[150px]
                      h-14
                      sm:h-16
                      px-6
                      bg-[#D4A63A]
                      hover:bg-[#c49326]
                      text-black
                      rounded-2xl
                      font-bold
                      flex
                      items-center
                      justify-center
                      gap-2
                      transition-all
                      duration-300
                      hover:scale-[1.02]
                      whitespace-nowrap
                    "
                  >
                    Subscribe

                    <FiArrowRight size={19} />
                  </button>

                </div>

              </form>


              {/* ================= PRIVACY TEXT ================= */}

              <p
                className="
                  text-gray-600
                  text-xs
                  sm:text-sm
                  mt-5
                  leading-6
                "
              >
                By subscribing, you agree to receive updates from
                Peper Taste. You can unsubscribe at any time.
              </p>


              {/* ================= TRUST BADGE ================= */}

              <div
                className="
                  flex
                  items-center
                  gap-3
                  mt-7
                  sm:mt-8
                "
              >

                <div
                  className="
                    w-10
                    h-10
                    rounded-xl
                    bg-[#D4A63A]/10
                    text-[#D4A63A]
                    flex
                    items-center
                    justify-center
                    flex-shrink-0
                  "
                >
                  <FiCheckCircle size={20} />
                </div>

                <div>

                  <p className="text-white font-semibold">
                    No Spam
                  </p>

                  <p className="text-gray-500 text-xs sm:text-sm">
                    Only useful updates & offers
                  </p>

                </div>

              </div>

            </motion.div>

          </div>

        </motion.div>


        {/* ================= BOTTOM MESSAGE ================= */}

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{
            delay: 0.3,
            duration: 0.7,
          }}
          className="text-center mt-8 sm:mt-10"
        >

          <p
            className="
              text-gray-600
              text-xs
              sm:text-sm
            "
          >
            Fresh products • Authentic taste • Premium quality
          </p>

        </motion.div>

      </div>
    </section>
  );
}

export default Newsletter;