# Bookie

Bookie is a web application that searches for books using the Google Books API. Users can search, filter by e-book availability, and sort results by relevance or newest publication.

- **Website:** <https://chlomi.tech>
- **Demo video:** `<ADD PUBLIC DEMO VIDEO URL>`
- **Repository:** <https://github.com/xCHLOMIx/playing-around-with-apis>

## Features

- Search for books by title or author
- View covers, titles, authors, and publication dates
- Filter for free or paid e-books
- Sort by relevance or newest
- Loading and API error feedback

## Technologies

- HTML, CSS, and JavaScript
- Google Books API
- Nginx on web-01 and web-02
- HAProxy on lb-01
- Certbot on lb-01 for TLS

## API

Bookie uses the Google Books volumes API:

- [Google Books API documentation](https://developers.google.com/books/docs/v1/using)
- Endpoint: `https://www.googleapis.com/books/v1/volumes`

API credit and maintenance are provided by Google.

## API Key

The API key is kept in `key.mjs`, which is ignored by Git.

Create `key.mjs` in the project directory:

```javascript
export default "YOUR_GOOGLE_BOOKS_API_KEY";
```

Do not commit this file or add the key to any public source file.

## Run Locally

No package installation or build step is required.

```bash
git clone https://github.com/xCHLOMIx/playing-around-with-apis.git
cd playing-around-with-apis
```

Create `key.mjs`, then start a static server:

```bash
python -m http.server 8080
```

Open <http://localhost:8080>.

## Deployment

The application is deployed across three servers:

| Server | Role | Address |
| --- | --- | --- |
| web-01 | Nginx web server | `16.61.222.48` |
| web-02 | Nginx web server | `13.40.98.188` |
| lb-01 | HAProxy load balancer | `52.56.131.7` / `chlomi.tech` |

The public application is available at <https://chlomi.tech>.

### Web Server Setup

The repository was copied to `/home/$USER/playing-around-with-apis` on both web-01 and web-02. The setup script was then run on each server:

```bash
bash setup_server.sh
```

The script:

1. Updates packages and installs Nginx.
2. Allows Nginx to access the repository directory.
3. Prompts for the Google Books API key and writes it to `key.mjs`.
4. Configures `.mjs` as a JavaScript MIME type.
5. Configures Nginx to serve the repository root as the website.
6. Reloads Nginx.

The resulting Nginx configuration listens on port 80 and uses `index.html` as the entry point.

### Load Balancer Setup

The setup script was run on lb-01:

```bash
bash setup_loadbalancer.sh
```

It installs HAProxy and creates a configuration with:

- A frontend listening on port 80
- A frontend listening on port 443 with TLS
- Automatic HTTP-to-HTTPS redirection
- A round-robin backend named `def_backend`
- `web1` using `16.61.222.48:80`
- `web2` using `13.40.98.188:80`

The relevant HAProxy configuration is:

```haproxy
frontend def_frontend
    bind *:80
    bind *:443 ssl crt /key_comb.pem
    http-request redirect scheme https unless { ssl_fc }
    default_backend def_backend

backend def_backend
    balance roundrobin
    server web1 16.61.222.48:80
    server web2 13.40.98.188:80
```

Certbot was used on lb-01 to obtain and maintain the TLS certificate for `chlomi.tech`. The certificate and private key are installed outside the repository at `/key_comb.pem` and are not committed to Git.

### Deployment Testing

Each web server was tested directly:

```bash
curl -I http://16.61.222.48
curl -I http://13.40.98.188
```

The load balancer was tested through both HTTP and HTTPS:

```bash
curl -I http://chlomi.tech
curl -I https://chlomi.tech
```

The application was opened at <https://chlomi.tech>, a search was submitted, and the results were verified. Repeated requests are distributed across web-01 and web-02 by HAProxy's round-robin configuration.