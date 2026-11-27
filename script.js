import key from "./key.mjs";
let global_query = "";
const url = `https://www.googleapis.com/books/v1/volumes?key=${key}&maxResults=30`;
const searchForm = document.getElementById('search-form');
const anotherForm = document.getElementById('search-form-2');
const bookContainer = document.getElementById('books-container');
const uiWithNoQuery = document.getElementById('no-query');
const uiWithQuery = document.getElementById("with-query");
const dataHandlingForm = document.getElementById("data-handling-form");

// Collect form data
const handleSearch = async (query, filter, sorting) => {
    bookContainer.innerHTML = `
        <div class="empty">
            <div class="loading">
                <img src="./load.png"></img>
                <p>Loading...</p>
            </div>
        </div>
    `;

    const data = await searchBook(query, filter, sorting);

    updateUI(data);
}

// Handle first form search
searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const query = document.getElementById("query").value.split(" ").join("+");

    global_query = query;
    document.getElementById("query-2").value = query.split("+").join(" ");

    await handleSearch(query);
})

// Handle second form data
anotherForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const query = document.getElementById("query-2").value.split(" ").join("+");
    global_query = query;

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

// Handling filter and sorting
const handleData = async () => {
    const filter = document.querySelector("input[name='filter']:checked")?.value;
    const sort = document.querySelector('input[name="sorting"]:checked')?.value;
    console.log(filter, sort)
    handleSearch(global_query, filter, sort);
}

dataHandlingForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    await handleData();
})

// Utils
const searchBook = async (query, filter, sorting) => {
    console.log(filter, sorting)
    const result = await fetch(`${url}&q=${query}${filter != undefined ? `&filter=${filter}` : ""}${sorting != undefined ? `&orderBy=${sorting}` : ""}`);
    console.log(`${url}&q=${query}${filter != undefined ? `&filter=${filter}` : ""}${sorting != undefined ? `&orderBy=${sorting}` : ""}`)
    const json = await result.json()
    const books = json.items.map(({ volumeInfo }) => ({
        title: volumeInfo.title,
        authors: volumeInfo?.authors || "Not available",
        description: volumeInfo.description,
        image: volumeInfo?.imageLinks?.thumbnail,
        pageCount: volumeInfo.pageCount,
        publishedDate: volumeInfo?.publishedDate || "Not available"
    }))

    return books;
}