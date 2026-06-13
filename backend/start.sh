#!/bin/bash
set -e

echo "=== Golden Mart Backend Startup ==="

# Start MySQL if not running
if ! mysqladmin --socket=/home/runner/mysql.sock -u root -pgoldenmart123 ping --silent 2>/dev/null; then
    echo "Starting MySQL..."
    if [ ! -d "/home/runner/mysql_data/mysql" ]; then
        echo "Initializing MySQL data directory..."
        mysqld --initialize-insecure --datadir=/home/runner/mysql_data --user=$(whoami) 2>&1
    fi
    mysqld --datadir=/home/runner/mysql_data \
           --socket=/home/runner/mysql.sock \
           --pid-file=/home/runner/mysql.pid \
           --port=3306 \
           --bind-address=127.0.0.1 \
           --daemonize 2>&1
    echo "Waiting for MySQL to start..."
    for i in $(seq 1 20); do
        if mysqladmin --socket=/home/runner/mysql.sock -u root ping --silent 2>/dev/null; then
            echo "MySQL is ready"
            break
        fi
        sleep 1
    done
    # Set password and create database
    mysql --socket=/home/runner/mysql.sock -u root --connect-timeout=10 \
        -e "CREATE DATABASE IF NOT EXISTS goldenmart; ALTER USER 'root'@'localhost' IDENTIFIED BY 'goldenmart123'; FLUSH PRIVILEGES;" 2>/dev/null || true
fi

echo "Starting Spring Boot..."
exec mvn spring-boot:run -f /home/runner/workspace/backend/pom.xml
