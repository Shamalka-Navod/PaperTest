import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import {
  FiArrowRight,
  FiCheck,
  FiHeart,
  FiAward,
  FiUsers,
  FiTruck,
} from "react-icons/fi";

import Navbar from "../../components/customer/Navbar";
import Footer from "../../components/customer/Footer";

import aboutImage from "../../assets/images/whychoose/why-choose.jpg";

function About() {
  return (
    <>
      <Navbar />

      <main className="bg-[#0b0b0b] text-white min-h-screen">

        {/* =====================================================
            HERO
        ===================================================== */}

        <section className="relative overflow-hidden">

          {/* Background glow */}

          <div className="absolute top-0 left-0 w-96 h-96 bg-[#D4A63A]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#D4A63A]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-[1100px] mx-auto px-5 lg:px-0">

            <div className="min-h-[430px] flex items-center justify-center text-center">

              <motion.div
                initial={{
                  opacity: 0,
                  y: 30,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: 0.7,
                }}
                className="max-w-3xl relative z-10"
              >

                <p className="
                  text-[#D4A63A]
                  uppercase
                  tracking-[5px]
                  text-xs
                  sm:text-sm
                  font-semibold
                  mb-5
                ">
                  About Peper Taste
                </p>

                <h1 className="
                  text-4xl
                  sm:text-5xl
                  md:text-6xl
                  font-black
                  leading-tight
                ">
                  Bringing the Taste of{" "}
                  <span className="text-[#D4A63A]">
                    Sri Lanka
                  </span>{" "}
                  to Your Table
                </h1>

                <p className="
                  text-gray-400
                  text-sm
                  sm:text-base
                  md:text-lg
                  leading-7
                  mt-6
                  max-w-2xl
                  mx-auto
                ">
                  Discover authentic Sri Lankan spices and
                  homemade food products, carefully prepared
                  with traditional flavours and quality
                  ingredients.
                </p>

              </motion.div>

            </div>

          </div>

        </section>


        {/* =====================================================
            OUR STORY
        ===================================================== */}

        <section className="py-16 sm:py-20">

          <div className="
            max-w-[1100px]
            mx-auto
            px-5
            lg:px-0
          ">

            <div className="
              grid
              lg:grid-cols-2
              gap-12
              lg:gap-16
              items-center
            ">

              {/* IMAGE */}

              <motion.div
                initial={{
                  opacity: 0,
                  x: -40,
                }}
                whileInView={{
                  opacity: 1,
                  x: 0,
                }}
                viewport={{
                  once: true,
                }}
                transition={{
                  duration: 0.7,
                }}
                className="relative"
              >

                <div className="
                  absolute
                  -inset-3
                  border
                  border-[#D4A63A]/20
                  rounded-[28px]
                " />

                <div className="
                  relative
                  overflow-hidden
                  rounded-[24px]
                  border
                  border-[#292929]
                  bg-[#171717]
                ">

                  <img
                    src={aboutImage}
                    alt="Peper Taste"
                    className="
                      w-full
                      h-[360px]
                      sm:h-[430px]
                      object-cover
                    "
                  />

                  <div className="
                    absolute
                    inset-0
                    bg-gradient-to-t
                    from-black/60
                    via-transparent
                    to-transparent
                  " />

                </div>

              </motion.div>


              {/* CONTENT */}

              <motion.div
                initial={{
                  opacity: 0,
                  x: 40,
                }}
                whileInView={{
                  opacity: 1,
                  x: 0,
                }}
                viewport={{
                  once: true,
                }}
                transition={{
                  duration: 0.7,
                }}
              >

                <p className="
                  text-[#D4A63A]
                  uppercase
                  tracking-[4px]
                  text-xs
                  font-semibold
                  mb-4
                ">
                  Our Story
                </p>

                <h2 className="
                  text-3xl
                  sm:text-4xl
                  font-black
                  leading-tight
                  mb-6
                ">
                  Authentic Flavours.{" "}
                  <span className="text-[#D4A63A]">
                    Made with Care.
                  </span>
                </h2>

                <p className="
                  text-gray-400
                  leading-7
                  text-sm
                  sm:text-base
                  mb-5
                ">
                  Peper Taste is dedicated to bringing
                  authentic Sri Lankan flavours to your
                  everyday meals. From carefully selected
                  spices to delicious homemade food, every
                  product is prepared with attention to
                  quality and taste.
                </p>

                <p className="
                  text-gray-400
                  leading-7
                  text-sm
                  sm:text-base
                  mb-7
                ">
                  Our goal is simple — to make traditional
                  Sri Lankan flavours easier to enjoy while
                  maintaining the taste and quality that make
                  them special.
                </p>


                {/* CHECK LIST */}

                <div className="space-y-4">

                  <div className="flex items-center gap-3">

                    <div className="
                      w-7
                      h-7
                      rounded-full
                      bg-[#D4A63A]/10
                      border
                      border-[#D4A63A]/20
                      flex
                      items-center
                      justify-center
                      flex-shrink-0
                    ">
                      <FiCheck
                        size={15}
                        className="text-[#D4A63A]"
                      />
                    </div>

                    <span className="text-gray-300 text-sm">
                      Authentic Sri Lankan flavours
                    </span>

                  </div>


                  <div className="flex items-center gap-3">

                    <div className="
                      w-7
                      h-7
                      rounded-full
                      bg-[#D4A63A]/10
                      border
                      border-[#D4A63A]/20
                      flex
                      items-center
                      justify-center
                      flex-shrink-0
                    ">
                      <FiCheck
                        size={15}
                        className="text-[#D4A63A]"
                      />
                    </div>

                    <span className="text-gray-300 text-sm">
                      Carefully selected ingredients
                    </span>

                  </div>


                  <div className="flex items-center gap-3">

                    <div className="
                      w-7
                      h-7
                      rounded-full
                      bg-[#D4A63A]/10
                      border
                      border-[#D4A63A]/20
                      flex
                      items-center
                      justify-center
                      flex-shrink-0
                    ">
                      <FiCheck
                        size={15}
                        className="text-[#D4A63A]"
                      />
                    </div>

                    <span className="text-gray-300 text-sm">
                      Quality products made with care
                    </span>

                  </div>

                </div>

              </motion.div>

            </div>

          </div>

        </section>


        {/* =====================================================
            VALUES
        ===================================================== */}

        <section className="
          py-16
          sm:py-20
          bg-[#111111]
          border-y
          border-[#292929]
        ">

          <div className="
            max-w-[1100px]
            mx-auto
            px-5
            lg:px-0
          ">

            {/* SECTION TITLE */}

            <div className="text-center max-w-2xl mx-auto mb-12">

              <p className="
                text-[#D4A63A]
                uppercase
                tracking-[4px]
                text-xs
                font-semibold
                mb-4
              ">
                What We Believe
              </p>

              <h2 className="
                text-3xl
                sm:text-4xl
                font-black
              ">
                Our Core{" "}
                <span className="text-[#D4A63A]">
                  Values
                </span>
              </h2>

              <p className="
                text-gray-500
                text-sm
                sm:text-base
                mt-4
              ">
                Everything we do is guided by quality,
                authenticity and a passion for great food.
              </p>

            </div>


            {/* VALUE CARDS */}

            <div className="
              grid
              sm:grid-cols-2
              lg:grid-cols-4
              gap-5
            ">

              {/* CARD 1 */}

              <div className="
                bg-[#171717]
                border
                border-[#292929]
                rounded-2xl
                p-6
                text-center
                hover:border-[#D4A63A]/40
                transition-all
              ">

                <div className="
                  w-14
                  h-14
                  mx-auto
                  rounded-2xl
                  bg-[#D4A63A]/10
                  border
                  border-[#D4A63A]/20
                  flex
                  items-center
                  justify-center
                  mb-5
                ">
                  <FiHeart
                    size={24}
                    className="text-[#D4A63A]"
                  />
                </div>

                <h3 className="font-bold text-lg mb-2">
                  Made with Love
                </h3>

                <p className="
                  text-gray-500
                  text-sm
                  leading-6
                ">
                  Every product is prepared with care
                  and passion.
                </p>

              </div>


              {/* CARD 2 */}

              <div className="
                bg-[#171717]
                border
                border-[#292929]
                rounded-2xl
                p-6
                text-center
                hover:border-[#D4A63A]/40
                transition-all
              ">

                <div className="
                  w-14
                  h-14
                  mx-auto
                  rounded-2xl
                  bg-[#D4A63A]/10
                  border
                  border-[#D4A63A]/20
                  flex
                  items-center
                  justify-center
                  mb-5
                ">
                  <FiAward
                    size={24}
                    className="text-[#D4A63A]"
                  />
                </div>

                <h3 className="font-bold text-lg mb-2">
                  Quality First
                </h3>

                <p className="
                  text-gray-500
                  text-sm
                  leading-6
                ">
                  We focus on quality ingredients and
                  reliable products.
                </p>

              </div>


              {/* CARD 3 */}

              <div className="
                bg-[#171717]
                border
                border-[#292929]
                rounded-2xl
                p-6
                text-center
                hover:border-[#D4A63A]/40
                transition-all
              ">

                <div className="
                  w-14
                  h-14
                  mx-auto
                  rounded-2xl
                  bg-[#D4A63A]/10
                  border
                  border-[#D4A63A]/20
                  flex
                  items-center
                  justify-center
                  mb-5
                ">
                  <FiUsers
                    size={24}
                    className="text-[#D4A63A]"
                  />
                </div>

                <h3 className="font-bold text-lg mb-2">
                  Customer First
                </h3>

                <p className="
                  text-gray-500
                  text-sm
                  leading-6
                ">
                  Your satisfaction and trust are always
                  important to us.
                </p>

              </div>


              {/* CARD 4 */}

              <div className="
                bg-[#171717]
                border
                border-[#292929]
                rounded-2xl
                p-6
                text-center
                hover:border-[#D4A63A]/40
                transition-all
              ">

                <div className="
                  w-14
                  h-14
                  mx-auto
                  rounded-2xl
                  bg-[#D4A63A]/10
                  border
                  border-[#D4A63A]/20
                  flex
                  items-center
                  justify-center
                  mb-5
                ">
                  <FiTruck
                    size={24}
                    className="text-[#D4A63A]"
                  />
                </div>

                <h3 className="font-bold text-lg mb-2">
                  Fresh Delivery
                </h3>

                <p className="
                  text-gray-500
                  text-sm
                  leading-6
                ">
                  We aim to deliver your favourite
                  products fresh and safely.
                </p>

              </div>

            </div>

          </div>

        </section>


        {/* =====================================================
            CTA
        ===================================================== */}

        <section className="py-20">

          <div className="
            max-w-[1000px]
            mx-auto
            px-5
            lg:px-0
          ">

            <div className="
              relative
              overflow-hidden
              rounded-[28px]
              border
              border-[#D4A63A]/20
              bg-[#171717]
              px-6
              sm:px-10
              py-12
              text-center
            ">

              {/* GLOW */}

              <div className="
                absolute
                top-0
                left-1/2
                -translate-x-1/2
                w-72
                h-40
                bg-[#D4A63A]/10
                blur-3xl
                rounded-full
                pointer-events-none
              " />

              <div className="relative z-10">

                <p className="
                  text-[#D4A63A]
                  uppercase
                  tracking-[4px]
                  text-xs
                  font-semibold
                  mb-4
                ">
                  Taste the Difference
                </p>

                <h2 className="
                  text-3xl
                  sm:text-4xl
                  font-black
                  mb-4
                ">
                  Ready to Explore{" "}
                  <span className="text-[#D4A63A]">
                    Sri Lankan Flavours?
                  </span>
                </h2>

                <p className="
                  text-gray-500
                  text-sm
                  sm:text-base
                  max-w-xl
                  mx-auto
                  leading-6
                  mb-8
                ">
                  Explore our collection of authentic spices
                  and delicious homemade products.
                </p>

                <Link
                  to="/shop"
                  className="
                    inline-flex
                    items-center
                    justify-center
                    gap-3
                    bg-[#D4A63A]
                    hover:bg-[#c49326]
                    text-black
                    font-bold
                    px-7
                    py-3.5
                    rounded-full
                    transition-all
                    duration-300
                    hover:scale-[1.02]
                  "
                >
                  Explore Our Shop

                  <FiArrowRight size={19} />

                </Link>

              </div>

            </div>

          </div>

        </section>

      </main>

      <Footer />
    </>
  );
}

export default About;