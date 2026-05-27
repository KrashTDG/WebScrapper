const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

async function scrapeData() {
    try {
        console.log("Fetching the FMHY Mobile page");
        
        const url = 'https://fmhy.net/mobile';
        const { data } = await axios.get(url);
        const $ = cheerio.load(data);
        
        const allSectionsData = {};

        console.log("Extracting all sections");

        // Loop through all headings
        $('h2, h3').each((index, headerElement) => {

            const categoryName = $(headerElement).clone().children('a').remove().end().text().trim();
            if (!categoryName) return;
            const categoryItems = [];

            // Finds everything between the heading and the next heading
            const listsInSection = $(headerElement).nextUntil('h2, h3').filter('ul');

            // Loop through the list items 
            listsInSection.find('li').each((i, liElement) => {
                const rawText = $(liElement).text().trim();
                const links = [];
                
                $(liElement).find('a').each((j, linkElement) => {
                    const linkText = $(linkElement).text().trim();
                    const linkHref = $(linkElement).attr('href');
                    
                    if (linkHref && linkHref.startsWith('http')) {
                        links.push({
                            label: linkText || "Icon/Symbol",
                            url: linkHref
                        });
                    }
                });

                // Add to this section array if valid links
                if (links.length > 0) {
                    categoryItems.push({
                        description: rawText,
                        primaryUrl: links[0].url,
                        allLinks: links
                    });
                }
            });

            if (categoryItems.length > 0) {
                allSectionsData[categoryName] = categoryItems;
            }
        });

        const jsonData = JSON.stringify(allSectionsData, null, 2);
        fs.writeFileSync('mobileData.json', jsonData);

        const sectionCount = Object.keys(allSectionsData).length;
        console.log(`Saved ${sectionCount} different sections to 'mobileData.json'.`);

    } catch (error) {
        console.error("Error scraping:", error.message);
    }
}

scrapeData();