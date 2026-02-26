sudo systemctl stop mariadb
sudo systemctl start mariadb
sudo systemctl status mariadb
sudo mysql -u root -p

sudo nano /etc/nginx/sites-available/sim-yayasan
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl status nginx
sudo systemctl restart php8.4-fpm
