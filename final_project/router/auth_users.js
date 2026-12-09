const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const SECRET = "access_token_secret";

const isValid = (username) => { //returns boolean
  // Is the username already taken?
  return users.some((user) => user.username === username);
};

const authenticatedUser = (username, password) => { //returns boolean
  // Does the username and password match a record?
  return users.some((user) => user.username === username && user.password === password);
};

// Check the JWT in the session before a protected route runs
const verifyToken = (req, res, next) => {
  const authorization = req.session.authorization;

  if (!authorization || !authorization.accessToken) {
    return res.status(403).json({ message: "User not logged in" });
  }

  jwt.verify(authorization.accessToken, SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token. Please login again." });
    }

    req.user = decoded;
    req.username = decoded.username;
    next();
  });
};

//only registered users can login
regd_users.post("/login", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  if (!authenticatedUser(username, password)) {
    return res.status(401).json({ message: "Invalid login. Check username and password" });
  }

  const accessToken = jwt.sign({ username: username }, SECRET, { expiresIn: "1h" });
  req.session.authorization = { accessToken: accessToken, username: username };

  return res.status(200).json({ message: `${username} successfully logged in`, accessToken: accessToken });
});

// Add or modify a book review
regd_users.put("/auth/review/:isbn", verifyToken, (req, res) => {
  const isbn = req.params.isbn;
  const username = req.username;
  const review = req.query.review || req.body.review;

  if (!books[isbn]) {
    return res.status(404).json({ message: "Book not found" });
  }

  if (!review) {
    return res.status(400).json({ message: "Review text is required" });
  }

  books[isbn].reviews[username] = review;

  return res.status(200).json({
    message: `The review for the book with ISBN ${isbn} has been added/updated`,
    reviews: books[isbn].reviews
  });
});

// Delete a book review. A user can only delete their own review.
regd_users.delete("/auth/review/:isbn", verifyToken, (req, res) => {
  const isbn = req.params.isbn;
  const username = req.username;

  if (!books[isbn]) {
    return res.status(404).json({ message: "Book not found" });
  }

  if (!books[isbn].reviews[username]) {
    return res.status(404).json({ message: "You have not reviewed this book" });
  }

  delete books[isbn].reviews[username];

  return res.status(200).json({
    message: `Review for the ISBN ${isbn} posted by the user ${username} deleted.`
  });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
