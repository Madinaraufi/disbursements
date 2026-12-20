import { Hono } from 'hono'
import { sql } from 'bun'

const app = new Hono()

// (2) the layout helper goes here
const layout = (body) => `
  <!DOCTYPE html>
  <html>
    <head>
      <title>Cash Disbursements Journal</title>
      <!-- (3) the styles go here -->
      <style>
     body {
       background-color: black;
       color: yellow;
       font-family: Arial, sans-serif;
       padding: 2rem;
     }
     table {
       border-collapse: collapse;
       margin-top: 1rem;
     }
     th, td {
       border: 1px solid yellow;
       padding: 0.5rem 1rem;
       text-align: left;
     }
     button {
       background-color: black;
       color: yellow;
       border: 1px solid yellow;
       padding: 0.25rem 0.75rem;
       cursor: pointer;
     }
   </style>
    </head>
    <body>
      <h1>Cash Disbursements Journal</h1>
      <p><a href="https://db-sales-six.vercel.app" style="color: yellow">Daily Sales Register</a></p>
      ${body}
    </body>
  </html>
`
// main page route: you will edit this line often
// READ: one page with the form, the journal and the summary
app.get('/', async (c) => {
  // (5) the accounts query goes here
  const accounts = await sql`SELECT account_id, account_name FROM accounts ORDER BY account_id`
const options = accounts.map(a => `
  <option value="${a.account_id}">${a.account_id} ${a.account_name}</option>
`).join('')
  // (6) the journal query goes here
  // (8) the summary query goes here
  // (9) the total query goes here
  return c.html(layout(`
    <form method="post" action="/add">
      <input type="number" name="disb_id" min="1" placeholder="check no." required />
      <input type="date" name="disb_date" required />
      <select name="account_id" required>
        <option value="">account</option>
        ${options}
      </select>
      <input type="number" name="amount" step="0.01" min="0.01"
             placeholder="amount" required />
      <button>add</button>
    </form>
    <!-- (6) the journal table goes here -->
    <!-- (8) the summary table goes here -->
    <!-- (9) the Total disbursements line goes here -->
  `))
})

// (10) the add route goes here

// (11) the delete route goes here

export default app