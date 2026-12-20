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
app.get('/', (c) => c.html(layout('')))

// (4) the journal page route replaces the app.get line above

// (10) the add route goes here

// (11) the delete route goes here

export default app