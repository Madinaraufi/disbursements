import { Hono } from 'hono'
import { sql } from 'bun'

const app = new Hono()

// (2) the layout helper goes here

// main page route: you will edit this line often
app.get('/', (c) => c.html('<h1>Cash Disbursements Journal</h1>'))

// (4) the journal page route replaces the app.get line above

// (10) the add route goes here

// (11) the delete route goes here

export default app