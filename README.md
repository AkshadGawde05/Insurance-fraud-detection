# SafetyFirst - Insurance Management System

<p align="center">
  <img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/PHP-8.0.2+-777BB4?style=flat-square&logo=php&logoColor=white" alt="PHP Version">
  <img src="https://img.shields.io/badge/Laravel-9.x-FF2D20?style=flat-square&logo=laravel&logoColor=white" alt="Laravel Version">
  <img src="https://img.shields.io/badge/MySQL-8.0+-4479A1?style=flat-square&logo=mysql&logoColor=white" alt="MySQL">
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="License">
</p>

## 📋 About SafetyFirst

SafetyFirst is a comprehensive **Insurance Management System** built with Laravel. It provides a complete solution for managing insurance policies, claims, customers, and agents.

### Key Features

- 🔐 **User Authentication** - Secure login with Two-Factor Authentication (2FA)
- 📄 **Policy Management** - Create and manage various insurance policies
- 📝 **Claims Processing** - Handle insurance claims with document uploads
- 👥 **Customer Management** - Manage customer profiles and records
- 🏢 **Agent Management** - Track agents and their activities
- 💳 **Payment Integration** - PayPal and Stripe payment gateways
- 📊 **Reports & Exports** - Generate PDF reports and Excel exports
- 📧 **Email & SMS Notifications** - Twilio SMS and PHPMailer integration
- 🔒 **Role-Based Access Control** - Spatie permissions for user roles

---

## 🛠️ Tech Stack

| Technology | Version |
|------------|---------|
| PHP | ^8.0.2 |
| Laravel | ^9.11 |
| MySQL | 8.0+ |
| Node.js | 16+ |
| Composer | 2.x |

---

## 🚀 Installation Guide

### Prerequisites

Before you begin, ensure you have the following installed:

#### For macOS:
- PHP 8.0.2+
- Composer
- MySQL 8.0+
- Node.js & NPM
- Homebrew (recommended)

#### For Windows:
- PHP 8.0.2+ (via XAMPP/WAMP/Laragon)
- Composer
- MySQL 8.0+
- Node.js & NPM
- Git Bash (recommended)

---

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd SafetyFirst-main
```

---

### Step 2: Install PHP Dependencies

```bash
composer install
```

If you encounter any issues, try:
```bash
composer update
```

---

### Step 3: Environment Setup

Copy the example environment file:

**macOS/Linux:**
```bash
cp .env.example .env
```

**Windows (Command Prompt):**
```cmd
copy .env.example .env
```

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

---

### Step 4: Generate Application Key

```bash
php artisan key:generate
```

---

### Step 5: Database Setup

#### Start MySQL Service

**macOS (Homebrew):**
```bash
brew services start mysql
```
or
```bash
mysql.server start
```

**Windows (XAMPP):**
- Open XAMPP Control Panel
- Click "Start" next to MySQL

**Windows (Command Line):**
```cmd
net start mysql
```

#### Create Database

**macOS/Linux:**
```bash
mysql -u root -p
```

**Then run:**
```sql
CREATE DATABASE safetyfirst;
EXIT;
```

#### Configure `.env` File

Open `.env` and update database settings:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=safetyfirst
DB_USERNAME=root
DB_PASSWORD=your_password
```

---

### Step 6: Run Migrations

```bash
php artisan migrate
```

To seed the database with sample data:
```bash
php artisan db:seed
```

Or run both together:
```bash
php artisan migrate --seed
```

---

### Step 7: Install Frontend Dependencies

```bash
npm install
```

Compile assets for development:
```bash
npm run dev
```

For production:
```bash
npm run production
```

---

### Step 8: Start the Development Server

```bash
php artisan serve
```

The application will be available at: **http://127.0.0.1:8000**

---

## 📝 Quick Start Commands

### macOS Complete Setup
```bash
# Install dependencies
composer install
npm install

# Setup environment
cp .env.example .env
php artisan key:generate

# Start MySQL
brew services start mysql

# Setup database
php artisan migrate --seed

# Start server
php artisan serve
```

### Windows Complete Setup
```cmd
REM Install dependencies
composer install
npm install

REM Setup environment
copy .env.example .env
php artisan key:generate

REM Start MySQL (via XAMPP or run as service)
net start mysql

REM Setup database
php artisan migrate --seed

REM Start server
php artisan serve
```

---

## 🔧 Common Commands

| Command | Description |
|---------|-------------|
| `php artisan serve` | Start development server |
| `php artisan migrate` | Run database migrations |
| `php artisan migrate:fresh` | Drop all tables and re-run migrations |
| `php artisan db:seed` | Seed the database |
| `php artisan cache:clear` | Clear application cache |
| `php artisan config:clear` | Clear config cache |
| `php artisan route:clear` | Clear route cache |
| `php artisan optimize:clear` | Clear all caches |
| `npm run dev` | Compile assets for development |
| `npm run watch` | Watch for changes and compile |
| `npm run production` | Compile and minify for production |

---

## 🐛 Troubleshooting

### MySQL Connection Refused
**macOS:**
```bash
brew services restart mysql
```

**Windows:**
```cmd
net stop mysql
net start mysql
```

### Permission Issues (macOS/Linux)
```bash
sudo chmod -R 775 storage bootstrap/cache
sudo chown -R $USER:www-data storage bootstrap/cache
```

### Clear All Caches
```bash
php artisan optimize:clear
composer dump-autoload
```

### Migration Issues
If migrations fail, try:
```bash
php artisan migrate:fresh --seed
```

---

## 📁 Project Structure

```
SafetyFirst-main/
├── app/
│   ├── Http/Controllers/    # Application controllers
│   ├── Models/              # Eloquent models
│   ├── Mail/                # Mailable classes
│   ├── Jobs/                # Queue jobs
│   └── Exports/             # Excel exports
├── config/                  # Configuration files
├── database/
│   ├── migrations/          # Database migrations
│   └── seeders/             # Database seeders
├── public/                  # Public assets
├── resources/
│   ├── views/               # Blade templates
│   ├── css/                 # CSS files
│   └── js/                  # JavaScript files
├── routes/
│   ├── web.php              # Web routes
│   └── api.php              # API routes
└── storage/                 # Application storage
```

---

## 📄 License

This project is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📞 Support

If you encounter any issues, please open an issue on the repository or contact the development team.
