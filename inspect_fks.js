import pg from "pg";
const { Pool } = pg;
const pool = new Pool({
  host: "localhost",
  port: 5432,
  user: "lndry_user",
  password: "lndry_password_dev",
  database: "lndry_db"
});
async function run() {
  try {
    const res = await pool.query(`
      SELECT
        tc.table_name, 
        kcu.column_name, 
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name,
        rc.delete_rule
      FROM 
        information_schema.table_constraints AS tc 
        JOIN information_schema.key_column_usage AS kcu
          ON tc.constraint_name = kcu.constraint_name
          AND tc.table_schema = kcu.table_schema
        JOIN information_schema.constraint_column_usage AS ccu
          ON ccu.constraint_name = tc.constraint_name
          AND ccu.table_schema = tc.table_schema
        JOIN information_schema.referential_constraints AS rc
          ON rc.constraint_name = tc.constraint_name
      WHERE tc.constraint_type = 'FOREIGN KEY' AND ccu.table_name = 'garment_types'
    `);
    console.log(JSON.stringify(res.rows));
  } catch(e) {
    console.error("DB Error:", e.message);
  } finally {
    await pool.end();
  }
}
run();
