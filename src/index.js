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
  const rows = await sql`SELECT d.disb_id, to_char(d.disb_date, 'YYYY-MM-DD') AS disb_date,
                       a.account_name, d.amount
                       FROM disbursements d JOIN accounts a ON a.account_id = d.account_id
                       ORDER BY d.disb_date DESC, d.disb_id DESC`
const trs = rows.map(r => `
  <tr>
    <td>${r.disb_id}</td>
    <td>${r.disb_date}</td>
    <td>${r.account_name}</td>
    <td>$${r.amount}</td>
    <td>
  <form method="post" action="/delete">
    <input type="hidden" name="disb_id" value="${r.disb_id}" />
    <button>delete</button>
  </form>
</td>
  </tr>
`).join('')
  // (8) the summary query goes here
  const summary = await sql`SELECT a.account_id, a.account_name, COALESCE(SUM(d.amount), 0) AS total
                          FROM accounts a LEFT JOIN disbursements d ON a.account_id = d.account_id
                          GROUP BY a.account_id, a.account_name
                          ORDER BY a.account_id`
const sumRows = summary.map(s => `
  <tr>
    <td>${s.account_id}</td>
    <td>${s.account_name}</td>
    <td>$${Number(s.total).toFixed(2)}</td>
  </tr>
`).join('')
  // (9) the total query goes here
  const [{ total }] = await sql`SELECT COALESCE(SUM(amount), 0) AS total FROM disbursements`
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
    <h2>Journal</h2>
<table>
  <tr><th>check no.</th><th>date</th><th>account</th><th>amount</th><th></th></tr>
  ${trs}
</table>
    <h2>By Account</h2>
<table>
  <tr><th>account</th><th>name</th><th>total</th></tr>
  ${sumRows}
</table>
   <p>Total disbursements: $${Number(total).toFixed(2)}</p>
  `))
})

// (10) the add route goes here
// CREATE: insert a check and go back to the main page
app.post('/add', async (c) => {
  const body = await c.req.parseBody()
  const disb_id = Number(body.disb_id)
  const disb_date = String(body.disb_date || '')
  const account_id = Number(body.account_id)
  const amount = Number(body.amount)
  if (!Number.isInteger(disb_id) || disb_id <= 0 || !disb_date ||
      !Number.isInteger(account_id) || !Number.isFinite(amount) || amount <= 0) {
    return c.text('Invalid input', 400)
  }
  try {
    await sql`INSERT INTO disbursements (disb_id, disb_date, account_id, amount)
              VALUES (${disb_id}, ${disb_date}, ${account_id}, ${amount})`
  } catch (err) {
    return c.text('Could not save (duplicate check number or bad account)', 400)
  }
  return c.redirect('/')
})
// (11) the delete route goes here
// DELETE: remove a check and go back to the main page
app.post('/delete', async (c) => {
  const body = await c.req.parseBody()
  const disb_id = Number(body.disb_id)
  if (Number.isInteger(disb_id) && disb_id > 0) {
    await sql`DELETE FROM disbursements WHERE disb_id = ${disb_id}`
  }
  return c.redirect('/')
})
export default app