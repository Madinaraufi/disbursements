import { Hono } from 'hono'
import { sql } from 'bun'

const app = new Hono()

// connection test: count the rows in the accounts table
app.get('/', async (c) => {
  const [row] = await sql`SELECT COUNT(*) AS n FROM accounts`
  return c.text(`Connected to Neon. Rows in accounts: ${row.n}`)
})

export default app