import key from "./key.mjs";
let global_query = "";
const url = `https://www.googleapis.com/books/v1/volumes?key=${key}&maxResults=30`;
const searchForm = document.getElementById('search-form');
const anotherForm = document.getElementById('search-form-2');
const bookContainer = document.getElementById('books-container');
const uiWithNoQuery = document.getElementById('no-query');
const uiWithQuery = document.getElementById("with-query");

// Collect form data
const handleSearch = async (query) => {
    bookContainer.innerHTML = `
        <div class="empty">
            <div class="loading">
                <img src="./load.png"></img>
                <p>Loading...</p>
            </div>
        </div>
    `;

    const data = await searchBook(query);
    
    updateUI(data);
}

searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const query = document.getElementById("query").value;

    await handleSearch(query);
})

// Handle second form data
anotherForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const query = document.getElementById("query-2").value;
    

    await handleSearch(query);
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
                <p>${item.authors}</p>
                <span>${item.publishedDate}</span>
            </div>
        </div>
    `).join("");

    uiWithNoQuery.style.display = "none";
    uiWithQuery.style.display = "flex";
    bookContainer.innerHTML = htmlCode;
}

// Utils
const searchBook = async (query) => {
    const result = await fetch(`${url}&q=${query}`);
    const json = await result.json()
    const books = json.items.map(({volumeInfo}) => ({
        title: volumeInfo.title,
        authors: volumeInfo?.authors || "Not available",
        description: volumeInfo.description,
        image: volumeInfo?.imageLinks?.thumbnail,
        pageCount: volumeInfo.pageCount,
        publishedDate: volumeInfo?.publishedDate || "Not available"
    }))

    return books;
}