import { useState } from "react";
import { motion } from "framer-motion";

import {
  FiMail,
  FiPhone,
  FiMapPin,
  FiClock,
  FiSend,
  FiCheckCircle,
  FiMessageCircle,
} from "react-icons/fi";

import Navbar from "../../components/customer/Navbar";
import Footer from "../../components/customer/Footer";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  // =====================================================
  // FORM INPUT
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setSubmitted(false);
  };

  // =====================================================
  // SUBMIT
  // =====================================================

  const handleSubmit = (e) => {
    e.preventDefault();

    // Save message locally for now
    const existingMessages =
      JSON.parse(
        localStorage.getItem(
          "peperTasteMessages"
        )
      ) || [];

    const newMessage = {
      id: Date.now(),
      ...formData,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(
      "peperTasteMessages",
      JSON.stringify([
        ...existingMessages,
        newMessage,
      ])
    );

    setSubmitted(true);

    setFormData({
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    });
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#0b0b0b] text-white">

        {/* =====================================================
            HERO
        ===================================================== */}

        <section className="relative overflow-hidden">

          {/* Background glow */}

          <div className="
            absolute
            top-0
            left-0
            w-96
            h-96
            bg-[#D4A63A]/5
            rounded-full
            blur-3xl
            pointer-events-none
          " />

          <div className="
            absolute
            bottom-0
            right-0
            w-96
            h-96
            bg-[#D4A63A]/5
            rounded-full
            blur-3xl
            pointer-events-none
          " />

          <div className="
            max-w-[1100px]
            mx-auto
            px-5
            lg:px-0
          ">

            <div className="
              min-h-[380px]
              flex
              items-center
              justify-center
              text-center
            ">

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
                className="
                  relative
                  z-10
                  max-w-3xl
                "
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
                  Get In Touch
                </p>

                <h1 className="
                  text-4xl
                  sm:text-5xl
                  md:text-6xl
                  font-black
                  leading-tight
                ">
                  We'd Love to{" "}
                  <span className="text-[#D4A63A]">
                    Hear From You
                  </span>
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
                  Have a question about our products,
                  orders, or delivery? Send us a message
                  and our team will be happy to help.
                </p>

              </motion.div>

            </div>

          </div>

        </section>


        {/* =====================================================
            CONTACT CONTENT
        ===================================================== */}

        <section className="pb-20">

          <div className="
            max-w-[1100px]
            mx-auto
            px-5
            lg:px-0
          ">

            <div className="
              grid
              lg:grid-cols-[0.8fr_1.2fr]
              gap-7
              lg:gap-10
            ">

              {/* =================================================
                  CONTACT INFORMATION
              ================================================= */}

              <motion.div
                initial={{
                  opacity: 0,
                  x: -30,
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

                <div className="
                  bg-[#171717]
                  border
                  border-[#292929]
                  rounded-[28px]
                  p-6
                  sm:p-8
                  h-full
                ">

                  <p className="
                    text-[#D4A63A]
                    uppercase
                    tracking-[4px]
                    text-xs
                    font-semibold
                    mb-4
                  ">
                    Contact Information
                  </p>

                  <h2 className="
                    text-2xl
                    sm:text-3xl
                    font-black
                    mb-4
                  ">
                    Let's Talk About{" "}
                    <span className="text-[#D4A63A]">
                      Taste
                    </span>
                  </h2>

                  <p className="
                    text-gray-500
                    text-sm
                    leading-6
                    mb-8
                  ">
                    We're here to answer your questions
                    and help you get the best experience
                    from Peper Taste.
                  </p>


                  {/* EMAIL */}

                  <div className="
                    flex
                    items-start
                    gap-4
                    mb-6
                  ">

                    <div className="
                      w-12
                      h-12
                      rounded-xl
                      bg-[#D4A63A]/10
                      border
                      border-[#D4A63A]/20
                      flex
                      items-center
                      justify-center
                      flex-shrink-0
                    ">
                      <FiMail
                        size={20}
                        className="text-[#D4A63A]"
                      />
                    </div>

                    <div>

                      <p className="
                        text-gray-500
                        text-xs
                        uppercase
                        tracking-wider
                        mb-1
                      ">
                        Email
                      </p>

                      <p className="
                        text-gray-200
                        text-sm
                        break-all
                      ">
                        info@pepertaste.com
                      </p>

                    </div>

                  </div>


                  {/* PHONE */}

                  <div className="
                    flex
                    items-start
                    gap-4
                    mb-6
                  ">

                    <div className="
                      w-12
                      h-12
                      rounded-xl
                      bg-[#D4A63A]/10
                      border
                      border-[#D4A63A]/20
                      flex
                      items-center
                      justify-center
                      flex-shrink-0
                    ">
                      <FiPhone
                        size={20}
                        className="text-[#D4A63A]"
                      />
                    </div>

                    <div>

                      <p className="
                        text-gray-500
                        text-xs
                        uppercase
                        tracking-wider
                        mb-1
                      ">
                        Phone
                      </p>

                      <p className="
                        text-gray-200
                        text-sm
                      ">
                        +94 76 042 3416
                      </p>

                    </div>

                  </div>


                  {/* LOCATION */}

                  <div className="
                    flex
                    items-start
                    gap-4
                    mb-6
                  ">

                    <div className="
                      w-12
                      h-12
                      rounded-xl
                      bg-[#D4A63A]/10
                      border
                      border-[#D4A63A]/20
                      flex
                      items-center
                      justify-center
                      flex-shrink-0
                    ">
                      <FiMapPin
                        size={20}
                        className="text-[#D4A63A]"
                      />
                    </div>

                    <div>

                      <p className="
                        text-gray-500
                        text-xs
                        uppercase
                        tracking-wider
                        mb-1
                      ">
                        Location
                      </p>

                      <p className="
                        text-gray-200
                        text-sm
                      ">
                        Sri Lanka
                      </p>

                    </div>

                  </div>


                  {/* BUSINESS HOURS */}

                  <div className="
                    flex
                    items-start
                    gap-4
                  ">

                    <div className="
                      w-12
                      h-12
                      rounded-xl
                      bg-[#D4A63A]/10
                      border
                      border-[#D4A63A]/20
                      flex
                      items-center
                      justify-center
                      flex-shrink-0
                    ">
                      <FiClock
                        size={20}
                        className="text-[#D4A63A]"
                      />
                    </div>

                    <div>

                      <p className="
                        text-gray-500
                        text-xs
                        uppercase
                        tracking-wider
                        mb-1
                      ">
                        Business Hours
                      </p>

                      <p className="
                        text-gray-200
                        text-sm
                      ">
                        Monday - Saturday
                      </p>

                      <p className="
                        text-gray-500
                        text-xs
                        mt-1
                      ">
                        9:00 AM - 6:00 PM
                      </p>

                    </div>

                  </div>


                  {/* SMALL CTA */}

                  <div className="
                    mt-9
                    pt-6
                    border-t
                    border-[#292929]
                  ">

                    <div className="
                      flex
                      items-center
                      gap-3
                    ">

                      <FiMessageCircle
                        size={20}
                        className="text-[#D4A63A]"
                      />

                      <p className="
                        text-gray-400
                        text-sm
                      ">
                        We usually respond within
                        24 hours.
                      </p>

                    </div>

                  </div>

                </div>

              </motion.div>


              {/* =================================================
                  CONTACT FORM
              ================================================= */}

              <motion.div
                initial={{
                  opacity: 0,
                  x: 30,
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

                <div className="
                  bg-[#171717]
                  border
                  border-[#292929]
                  rounded-[28px]
                  p-6
                  sm:p-8
                ">

                  <div className="mb-7">

                    <h2 className="
                      text-2xl
                      sm:text-3xl
                      font-black
                    ">
                      Send Us a{" "}
                      <span className="text-[#D4A63A]">
                        Message
                      </span>
                    </h2>

                    <p className="
                      text-gray-500
                      text-sm
                      mt-2
                    ">
                      Fill in the form below and
                      we'll get back to you.
                    </p>

                  </div>


                  {/* SUCCESS */}

                  {submitted && (
                    <motion.div
                      initial={{
                        opacity: 0,
                        y: -8,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      className="
                        mb-6
                        bg-green-500/10
                        border
                        border-green-500/20
                        text-green-400
                        rounded-xl
                        px-4
                        py-4
                        flex
                        items-center
                        gap-3
                        text-sm
                      "
                    >

                      <FiCheckCircle
                        size={20}
                        className="flex-shrink-0"
                      />

                      <span>
                        Thank you! Your message has
                        been sent successfully.
                      </span>

                    </motion.div>
                  )}


                  <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                  >

                    {/* NAME + EMAIL */}

                    <div className="
                      grid
                      sm:grid-cols-2
                      gap-5
                    ">

                      {/* NAME */}

                      <div>

                        <label className="
                          block
                          text-gray-300
                          text-sm
                          font-medium
                          mb-2
                        ">
                          Full Name
                        </label>

                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Enter your name"
                          required
                          className="
                            w-full
                            h-13
                            bg-[#101010]
                            border
                            border-[#333333]
                            rounded-xl
                            px-4
                            text-white
                            text-sm
                            placeholder:text-gray-600
                            outline-none
                            focus:border-[#D4A63A]
                            focus:ring-1
                            focus:ring-[#D4A63A]/30
                            transition-all
                          "
                        />

                      </div>


                      {/* EMAIL */}

                      <div>

                        <label className="
                          block
                          text-gray-300
                          text-sm
                          font-medium
                          mb-2
                        ">
                          Email Address
                        </label>

                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="Enter your email"
                          required
                          className="
                            w-full
                            h-13
                            bg-[#101010]
                            border
                            border-[#333333]
                            rounded-xl
                            px-4
                            text-white
                            text-sm
                            placeholder:text-gray-600
                            outline-none
                            focus:border-[#D4A63A]
                            focus:ring-1
                            focus:ring-[#D4A63A]/30
                            transition-all
                          "
                        />

                      </div>

                    </div>


                    {/* PHONE + SUBJECT */}

                    <div className="
                      grid
                      sm:grid-cols-2
                      gap-5
                    ">

                      {/* PHONE */}

                      <div>

                        <label className="
                          block
                          text-gray-300
                          text-sm
                          font-medium
                          mb-2
                        ">
                          Phone Number
                        </label>

                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="Enter your phone"
                          className="
                            w-full
                            h-13
                            bg-[#101010]
                            border
                            border-[#333333]
                            rounded-xl
                            px-4
                            text-white
                            text-sm
                            placeholder:text-gray-600
                            outline-none
                            focus:border-[#D4A63A]
                            focus:ring-1
                            focus:ring-[#D4A63A]/30
                            transition-all
                          "
                        />

                      </div>


                      {/* SUBJECT */}

                      <div>

                        <label className="
                          block
                          text-gray-300
                          text-sm
                          font-medium
                          mb-2
                        ">
                          Subject
                        </label>

                        <input
                          type="text"
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          placeholder="What is this about?"
                          required
                          className="
                            w-full
                            h-13
                            bg-[#101010]
                            border
                            border-[#333333]
                            rounded-xl
                            px-4
                            text-white
                            text-sm
                            placeholder:text-gray-600
                            outline-none
                            focus:border-[#D4A63A]
                            focus:ring-1
                            focus:ring-[#D4A63A]/30
                            transition-all
                          "
                        />

                      </div>

                    </div>


                    {/* MESSAGE */}

                    <div>

                      <label className="
                        block
                        text-gray-300
                        text-sm
                        font-medium
                        mb-2
                      ">
                        Message
                      </label>

                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Write your message here..."
                        required
                        rows="6"
                        className="
                          w-full
                          bg-[#101010]
                          border
                          border-[#333333]
                          rounded-xl
                          px-4
                          py-3
                          text-white
                          text-sm
                          placeholder:text-gray-600
                          outline-none
                          resize-none
                          focus:border-[#D4A63A]
                          focus:ring-1
                          focus:ring-[#D4A63A]/30
                          transition-all
                        "
                      />

                    </div>


                    {/* SUBMIT */}

                    <button
                      type="submit"
                      className="
                        w-full
                        h-14
                        bg-[#D4A63A]
                        hover:bg-[#c49326]
                        active:scale-[0.99]
                        text-black
                        rounded-xl
                        font-bold
                        flex
                        items-center
                        justify-center
                        gap-3
                        transition-all
                        duration-300
                        shadow-lg
                        shadow-[#D4A63A]/10
                      "
                    >

                      Send Message

                      <FiSend size={19} />

                    </button>

                  </form>

                </div>

              </motion.div>

            </div>

          </div>

        </section>


        {/* =====================================================
            FAQ / HELP BANNER
        ===================================================== */}

        <section className="pb-20">

          <div className="
            max-w-[1000px]
            mx-auto
            px-5
            lg:px-0
          ">

            <div className="
              bg-[#171717]
              border
              border-[#D4A63A]/20
              rounded-[28px]
              px-6
              sm:px-10
              py-10
              text-center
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

                <FiMessageCircle
                  size={24}
                  className="text-[#D4A63A]"
                />

              </div>

              <h2 className="
                text-2xl
                sm:text-3xl
                font-black
              ">
                Need Help With Your{" "}
                <span className="text-[#D4A63A]">
                  Order?
                </span>
              </h2>

              <p className="
                text-gray-500
                text-sm
                sm:text-base
                mt-3
                max-w-xl
                mx-auto
              ">
                If you have questions about an order,
                delivery, or one of our products,
                we're always happy to help.
              </p>

            </div>

          </div>

        </section>

      </main>

      <Footer />
    </>
  );
}

export default Contact;