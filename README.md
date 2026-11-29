# Bookie

Bookie is a responsive web application for searching books and e-books with the Google Books API. It presents useful book details in a clear grid and allows users to filter and sort results.

**Deployed website:** <https://chlomi.tech>  
**Demo video:** `<add the public demo video URL here>`

## Features

- Search for books by title, author, or subject
- Display the cover, title, author, and publication date
- Filter results for free or paid e-books
- Sort results by relevance or newest publication
- Loading and empty/error states
- Responsive two-panel interface after a search

## Technologies

- HTML5
- CSS3
- JavaScript ES modules
- Google Books API
- Nginx
- HAProxy

## External API

This project uses the **Google Books API**:

- Documentation: <https://developers.google.com/books/docs/v1/using>
- Volumes endpoint: `https://www.googleapis.com/books/v1/volumes`

The application requests up to 30 volumes and may apply `filter` and `orderBy` query parameters. The API is provided and maintained by Google.

## API Key Setup

The API key is deliberately excluded from the Git repository. It is stored in `key.mjs`, which is listed in `.gitignore`.

1. Create or use a Google Books API key in Google Cloud Console.
2. Enable the Google Books API.
3. Create `key.mjs` in the project root:

```javascript
export default "YOUR_API_KEY";
```

4. Do not commit `key.mjs` or add the key to source files.

The API key used for the deployed servers was provided separately in the submission comment section, as required.

## Run Locally

No package installation or build step is required.

1. Clone the repository:

```bash
git clone https://github.com/xCHLOMIx/playing-around-with-apis.git
cd playing-around-with-apis
```

2. Create `key.mjs` as described above.
3. Start a local static server:

```bash
python -m http.server 8080
```

4. Open `http://localhost:8080` in a browser.

An API key is required for requests. If the API is unavailable or returns an invalid response, the application displays an alert and preserves the loading-safe page state.

## Deployment

The assignment servers are configured as follows:

| Server | Role | Address |
| --- | --- | --- |
| web-01 | Nginx application server | `16.61.222.48` |
| web-02 | Nginx application server | `13.40.98.188` |
| lb-01 | HAProxy load balancer | `52.56.131.7` / `chlomi.tech` |

The deployed application is available through the load balancer at <https://chlomi.tech>. It can also be tested directly through the application servers at:

- <http://16.61.222.48>
- <http://13.40.98.188>

Both application servers are behind the load balancer. The two web-server deployment scripts use the repository at `/home/$USER/playing-around-with-apis`.

### Deploying the Web Servers

The repository was cloned to each server and `setup_server.sh` was run on both web-01 and web-02:

```bash
bash setup_server.sh
```

When prompted, enter the Google Books API key. The script:

1. Updates the package index.
2. Installs Nginx.
3. Grants the web server permission to traverse and read the application directory.
4. Writes the supplied API key to `key.mjs` with restricted repository-secret handling.
5. Adds `.mjs` to the Nginx MIME type configuration.
6. Configures Nginx to serve the repository root with `index.html`.
7. Reloads Nginx.

The resulting Nginx server listens on port 80 and serves `/home/$USER/playing-around-with-apis`.

### Configuring the Load Balancer

`setup_loadbalancer.sh` was run on lb-01:

```bash
bash setup_loadbalancer.sh
```

The script installs HAProxy and configures:

- One `frontend def_frontend`
- One `backend def_backend`
- Round-robin load balancing
- Two backend servers:
  - `web1` at `16.61.222.48:80`
  - `web2` at `13.40.98.188:80`
- Port 80 as the HTTP listener
- Port 443 as the HTTPS listener using `/key_comb.pem`
- Automatic redirect from HTTP to HTTPS

On lb-01, a TLS certificate was created for `chlomi.tech` with Certbot. Certbot manages the HTTPS certificate used by the deployed load-balancer configuration, while HAProxy provides the encrypted public endpoint.

The HAProxy configuration uses the following general structure:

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

### Verifying the Deployment

Verify each application server independently:

```bash
curl -I http://16.61.222.48
curl -I http://13.40.98.188
```

Both servers should return a successful HTTP response and serve the Bookie page.

To verify load balancing through lb-01:

```bash
curl -I http://chlomi.tech
curl -I https://chlomi.tech
curl -I http://52.56.131.7
curl -I https://52.56.131.7
```

Search for a book through the load-balancer address and repeat the request. The round-robin configuration distributes connections between web-01 and web-02.

The HTTPS certificate and private key must be retained by the server administrator and must not be committed to this repository.

## Project Structure

```text
index.html            Main application markup
style.css             Application layout and responsive styles
script.js             API requests and page interactions
load.png              Loading indicator
key.mjs               Local API key module (ignored by Git)
setup_server.sh       Nginx deployment setup
setup_loadbalancer.sh HAProxy deployment setup
.gitignore            Prevents the API key from being committed
README.md             Project and deployment documentation
```

## Challenges and Solutions

- **Serving JavaScript modules from Nginx:** the server MIME configuration was updated so `.mjs` files are served as JavaScript modules.
- **Keeping the API key out of source control:** the key module is ignored with `.gitignore`, and the deployment script creates `key.mjs` on the server from a secure prompt.
- **Routing traffic between both application servers:** HAProxy was configured with a round-robin backend containing web-01 and web-02.
- **Keeping HTTP and HTTPS behavior consistent:** HTTP requests are redirected to HTTPS on lb-01.
- **Presenting API failures:** the application shows loading feedback and alerts the user when a request fails or no books are returned.

## Security

- `key.mjs` is excluded from Git.
- API keys and TLS private keys must not be posted in the repository or README.
- The application performs only read requests against Google Books.
- The team did not use login credentials because this application has no authentication system.

## Credits

- Google Books API and Google Books content: <https://developers.google.com/books>
- Nginx: <https://nginx.org/>
- HAProxy: <https://www.haproxy.org/>
- Inter and Instrument Serif fonts: Google Fonts

## CodeVibe Verification

Each team member must install CodeVibe, create the assignment record, and export the final report before submission.

1. Install the VSIX from <https://github.com/waka-man/codevibe/releases/latest>.
2. Run **CodeVibe: Create Assignment**.
3. Set the assignment name to `Summative - Building Responsive UI`.
4. Set the maximum AI authorship to `20%`.
5. Set the minimum ownership/review score to `100`.
6. Run **CodeVibe: Export Assignment Report** as the final step.
7. Commit each report under `codevibe-reports/` using its team member's `.report.json` filename.
8. Verify a report locally:

```bash
node codevibe-verify.js codevibe-reports/*.report.json --strict
```

AI tools may only be used to help write this README. Application code and project insights must remain the student's own original work.

## Submission Checklist

- [ ] Public GitHub repository link
- [ ] Public deployed load-balancer URL
- [ ] Public demo video of no more than two minutes
- [ ] API key supplied privately in the submission comment section
- [ ] CodeVibe report committed under `codevibe-reports/`
- [ ] GitHub username included in the participation sheet