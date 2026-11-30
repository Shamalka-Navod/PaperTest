import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";

import spices from "../../assets/images/categories/spices.jpg";
import homemade from "../../assets/images/categories/homemade-foods.jpg";

const categories = [
  {
    id: 1,
    title: "Spices",
    subtitle: "Premium Sri Lankan Spices",
    image: spices,
    products: "10+ Products",
    color: "#D4A63A",
  },
  {
    id: 2,
    title: "Homemade Foods",
    subtitle: "Fresh Homemade Products",
    image: homemade,
    products: "20+ Products",
    color: "#D4A63A",
  },
];

function Categories() {
  return (
    <section className="py-24 bg-[#111111]">

      <div className="max-w-[1500px] mx-auto px-8">

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: .8 }}
          className="text-center mb-16"
        >

          <p className="uppercase tracking-[5px] text-[#D4A63A] font-semibold">
            Shop By Category
          </p>

          <h2 className="text-5xl font-bold text-white mt-4">
            Shop By Categories
          </h2>

          <p className="text-gray-400 mt-5 text-lg">
            Browse our premium spices and delicious homemade foods.
          </p>

        </motion.div>

        <div className="grid lg:grid-cols-2 gap-10">
                  {categories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2, duration: 0.7 }}
              className="group relative overflow-hidden rounded-3xl shadow-2xl h-[650px]"
            >
              {/* Background Image */}
              <img
                src={category.image}
                alt={category.title}
                className="w-full h-full object-cover group-hover:scale-115 transition duration-700"
              />

              {/* Dark Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>

              {/* Content */}
              <div className="absolute bottom-0 left-0 p-10 w-full">

                <p className="uppercase tracking-[4px] text-[#D4A63A] text-sm font-semibold">
                  {category.products}
                </p>

                <h3 className="text-white text-5xl font-bold mt-4">
                  {category.title}
                </h3>

                <p className="text-gray-300 mt-4 text-lg">
                  {category.subtitle}
                </p>

                <Link
                  to="/categories"
                  className="inline-flex items-center gap-3 mt-8 bg-[#D4A63A] hover:bg-[#b88920] text-white px-8 py-4 rounded-full font-semibold transition duration-300 hover:scale-105 shadow-xl"
                >
                  Browse Category
                  <FiArrowRight size={20} />
                </Link>

              </div>

            </motion.div>
          ))}

        </div>

      </div>

    </section>
  );
}

export default Categories;