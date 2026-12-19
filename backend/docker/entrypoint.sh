#!/bin/sh
set -e

echo "Caching Laravel configuration and routes..."
php artisan config:cache
php artisan route:cache

echo "Running database migrations..."
php artisan migrate --force

echo "Seeding default categories..."
php artisan db:seed --class=CategorySeeder --force

PORT_VALUE="${PORT:-10000}"
echo "Starting FrankenPHP server on 0.0.0.0:${PORT_VALUE}..."
exec frankenphp php-server --listen "0.0.0.0:${PORT_VALUE}" --root /app/public
