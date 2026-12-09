const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session')
const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const app = express();

app.use(express.json());

app.use("/customer", session({ secret: "fingerprint_customer", resave: true, saveUninitialized: true }));

app.use("/customer/auth/*", function auth(req, res, next) {
  // Authentication mechanism: check the JWT stored in the session
  if (!req.session.authorization) {
    return res.status(403).json({ message: "User not logged in" });
  }

  const token = req.session.authorization.accessToken;

  jwt.verify(token, "access_token_secret", (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token. Please login again." });
    }

    req.user = decoded;
    req.username = decoded.username;
    next();
  });
});

const PORT = 5000;

app.use("/customer", customer_routes);
// The public routes work at the root path and under /customer
// so that /register and /customer/register both work.
app.use("/", genl_routes);
app.use("/customer", genl_routes);

app.listen(PORT, () => console.log("Server is running on port 5000"));
