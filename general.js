const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

// Task 10: Get all books using an async callback function / Promise
async function getAllBooks() {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
}

// Task 11: Search by ISBN using Promises
async function getBookByISBN(isbn) {
  const response = await axios.get(`${BASE_URL}/isbn/${isbn}`);
  return response.data;
}

// Task 12: Search by author
async function getBookByAuthor(author) {
  const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
  return response.data;
}

// Task 13: Search by title
async function getBookByTitle(title) {
  const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
  return response.data;
}

module.exports = {
  getAllBooks,
  getBookByISBN,
  getBookByAuthor,
  getBookByTitle
};

// Run a small demo with: node general.js
if (require.main === module) {
  (async () => {
    try {
      console.log('All books:');
      console.log(JSON.stringify(await getAllBooks(), null, 2));
      console.log('By ISBN 1:');
      console.log(JSON.stringify(await getBookByISBN(1), null, 2));
      console.log('By author Chinua Achebe:');
      console.log(JSON.stringify(await getBookByAuthor('Chinua Achebe'), null, 2));
      console.log('By title Things Fall Apart:');
      console.log(JSON.stringify(await getBookByTitle('Things Fall Apart'), null, 2));
    } catch (error) {
      console.error('Request failed:', error.message);
      process.exitCode = 1;
    }
  })();
}
