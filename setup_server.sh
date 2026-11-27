#!/usr/bin/env bash
sudo apt-get update
sudo apt-get install nginx
sudo chmod o+x /home/$USER
sudo chmod 755 -R /home/$USER/playing-around-with-apis

read -p "Enter the API key: " api_key
if [ -z "$api_key" ]
then
    echo "You need the Google Books API key!"
else
    echo "export default '$api_key'" | sudo tee /home/$USER/playing-around-with-apis/key.mjs;

    sudo sed -i 's/application\/javascript                           js;/'s/application\/javascript                           js mjs;/' /etc/nginx/mime.types
    echo -e "events {}\nhttp {\n    server {\n      listen 80;\n        include /etc/nginx/mime.types;\n    \n      root /home/$USER/playing-around-with-apis;\n        index index.html;\n }\n}" | sudo tee /etc/nginx/nginx.conf
    sudo nginx -s reload
fi