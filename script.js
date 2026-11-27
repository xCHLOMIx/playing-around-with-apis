import key from "./key.mjs";
let global_query = "";
const url = `https://www.googleapis.com/books/v1/volumes?key=${key}`;
const searchForm = document.getElementById('search-form');
const anotherForm = document.getElementById('search-form-2');
const bookContainer = document.getElementById('books-container');
const uiWithNoQuery = document.getElementById('no-query');
const uiWithQuery = document.getElementById("with-query");

// Collect form data
const handleSearch = async () => {
    const query = document.getElementById("query").value;
    const data = await searchBook(query);
    
    updateUI(data);
}

searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await handleSearch();
})

// Handle second form data
anotherForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const query = document.getElementById("query-2").value;
    const data = await searchBook(query);

    updateUI(data);
})

// Update the UI
const updateUI = (data) => {
    const htmlCode = data.map((item) => `
        <div class="book">
            <div class="image">
                <img src="${item.image}" alt="">
            </div>
            <div class="data">
                <h4>${item.title}</h4>
                <p>${item.authors?.join(",")}</p>
                <span>${item.publishedDate}</span>
            </div>
        </div>
    `).join("");

    uiWithNoQuery.classList.add("hid");
    bookContainer.innerHTML = htmlCode;
}

// Utils
const searchBook = async (query, genres, authors, sort, sort_direction) => {
    const result = await fetch(`${url}&q=${query}`);
    const json = await result.json()
    const books = json.items.map(({volumeInfo}) => ({
        title: volumeInfo.title,
        authors: volumeInfo.authors,
        description: volumeInfo.description,
        image: volumeInfo.imageLinks?.thumbnail,
        pageCount: volumeInfo.pageCount,
        publishedDate: volumeInfo.publishedDate
    }))

    return books;
}