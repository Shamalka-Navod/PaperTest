const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const testConnection = async () => {
  try {
    const connection = await pool.getConnection();

    console.log("✅ MySQL Database Connected");

    connection.release();
  } catch (error) {
    console.error("❌ Database Connection Failed:");
    console.error(error.message);
  }
};

testConnection();

module.exports = pool;