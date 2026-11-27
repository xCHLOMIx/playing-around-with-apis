import key from "./key.mjs";
let global_query = "";
const url = `https://www.googleapis.com/books/v1/volumes?key=${key}`;
const searchForm = document.getElementById('search-form');

// Collect form data
const handleSearch = async () => {
    const query = document.getElementById("query").value;
    console.log(await searchBook(query));
}

searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    console.log(url)
    await handleSearch();
})

// Utils
const searchBook = async (query, genres, authors, sort, sort_direction) => {
    const result = await fetch(`${url}&q=${query}`);
    const json = await result.json()
    const books = json.items.map(({volumeInfo}) => ({
        title: volumeInfo.title,
        authors: volumeInfo.authors,
        description: volumeInfo.description,
        image: volumeInfo.imageLinks.thumbnail,
        pageCount: volumeInfo.pageCount
    }))

    return books;
}