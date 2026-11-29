
FROM php:8.3-cli

# Installer les bibliothèques nécessaires à SQLite et mbstring
RUN apt-get update && apt-get install -y \
    libsqlite3-dev \
    libonig-dev \
    pkg-config \
    && docker-php-ext-install pdo_sqlite mbstring \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /var/www/html

COPY . .

EXPOSE 8000

CMD ["sh", "-c", "php install.php && php -S 0.0.0.0:8000 -t public"]
