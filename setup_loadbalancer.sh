#!/usr/bin/env bash
sudo apt-get update
sudo apt-get install -y haproxy
echo -e "backend def_backend\n	balance roundrobin\n	server web1 16.61.222.48:80\n	server web2 13.40.98.188:80\nfrontend def_frontend\n    bind *:80\n     bind *:443\n    ssl crt /key-comb.pem\n http-request redirect scheme https unless { ssl_fc }\n	default_backend def_backend" | sudo tee /etc/haproxy/haproxy.cfg
sudo service haproxy restart