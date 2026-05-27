const axios = require('axios');
const cheerio = require('cheerio');

async function scrapeBooks() {
    try {

        // Fetch the HTML from the URL
        const url = 'https://books.toscrape.com/';
        const { data } = await axios.get(url);

        // Load the HTML into Cheerio
        const $ = cheerio.load(data);
        const books = [];

        // Select elements and extract text/attributes
        $('article.product_pod').each((index, element) => {
            const title = $(element).find('h3 a').attr('title');
            const price = $(element).find('.price_color').text();
            books.push({ title, price});
        });

        console.log("Scraped Books:", books);

    } catch (error) {
        console.error("Error fetching the HTML page:", error.message);
    }
}

scrapeBooks();