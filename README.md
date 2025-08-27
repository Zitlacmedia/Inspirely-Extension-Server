# Inspirely Server - Express.js + Supabase

A modern backend API for the Inspirely inspiration management platform, built with Express.js and Supabase.

## 🚀 Features

- **Authentication** - JWT-based authentication with Supabase Auth
- **User Management** - Complete user CRUD operations
- **Library Management** - Inspiration library with screenshots
- **Collections** - Organize inspiration items
- **Tags** - Categorize content
- **File Upload** - Local and Supabase Storage support
- **Security** - Helmet, CORS, input validation
- **API Documentation** - Comprehensive endpoint documentation

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT + Supabase Auth
- **File Storage**: Multer + Supabase Storage
- **Security**: Helmet, CORS, bcryptjs
- **Development**: Nodemon

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Inspirely-Server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Update `.env` with your Supabase credentials:
   ```bash
   # Server Configuration
   PORT=3007
   NODE_ENV=development

   # Supabase Configuration
   SUPABASE_URL=https://your-project-ref.supabase.co
   SUPABASE_ANON_KEY=your-anon-key

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=7d

   # File Upload Configuration
   MAX_FILE_SIZE=10485760
   UPLOAD_PATH=./uploads
   ```

4. **Start the server**
   ```bash
   # Development
   npm run dev

   # Production
   npm start
   ```

## 📋 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/auth/me` - Get current user
- `PUT /api/v1/auth/profile` - Update user profile
- `POST /api/v1/auth/logout` - Logout

### Users
- `GET /api/v1/users` - Get all users (admin only)
- `GET /api/v1/users/:id` - Get user by ID
- `PUT /api/v1/users/:id` - Update user (admin only)
- `DELETE /api/v1/users/:id` - Delete user (admin only)

### Library
- `GET /api/v1/library` - Get all library items
- `GET /api/v1/library/:id` - Get library item by ID
- `POST /api/v1/library` - Create new library item
- `PUT /api/v1/library/:id` - Update library item
- `DELETE /api/v1/library/:id` - Delete library item
- `GET /api/v1/library/user/me` - Get user's library items

### Collections
- `GET /api/v1/collections` - Get all collections
- `GET /api/v1/collections/:id` - Get collection by ID
- `POST /api/v1/collections` - Create new collection
- `PUT /api/v1/collections/:id` - Update collection
- `DELETE /api/v1/collections/:id` - Delete collection

### Tags
- `GET /api/v1/tags` - Get all tags
- `GET /api/v1/tags/:id` - Get tag by ID
- `POST /api/v1/tags` - Create new tag
- `PUT /api/v1/tags/:id` - Update tag
- `DELETE /api/v1/tags/:id` - Delete tag

### File Upload
- `POST /api/v1/upload/single` - Upload single file
- `POST /api/v1/upload/multiple` - Upload multiple files
- `POST /api/v1/upload/supabase` - Upload to Supabase Storage
- `DELETE /api/v1/upload/:filename` - Delete file
- `GET /api/v1/upload/:filename` - Get file info

### System
- `GET /api/v1/health` - Health check
- `GET /api/v1` - API information

## 🔐 Authentication

All protected endpoints require a JWT token in the Authorization header:

```bash
Authorization: Bearer <your-jwt-token>
```

## 📝 Usage Examples

### Register a new user
```bash
curl -X POST http://localhost:3007/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "userName": "john_doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "user",
    "resource": "basic"
  }'
```

### Login
```bash
curl -X POST http://localhost:3007/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Create library item
```bash
curl -X POST http://localhost:3007/api/v1/library \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "desktopImage": "https://example.com/desktop.jpg",
    "tabletImage": "https://example.com/tablet.jpg",
    "mobileImage": "https://example.com/mobile.jpg",
    "websiteUrl": "https://example.com",
    "websiteTitle": "Example Website",
    "websiteDescription": "A beautiful example website"
  }'
```

### Upload file
```bash
curl -X POST http://localhost:3007/api/v1/upload/single \
  -H "Authorization: Bearer <your-token>" \
  -F "file=@/path/to/image.jpg"
```

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  userName VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  resource VARCHAR(50) DEFAULT 'basic',
  companyWebsite VARCHAR(255),
  profileAvatar VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Library Table
```sql
CREATE TABLE library (
  id SERIAL PRIMARY KEY,
  owner_id INTEGER REFERENCES users(id),
  desktop_image VARCHAR(255) NOT NULL,
  tablet_image VARCHAR(255) NOT NULL,
  mobile_image VARCHAR(255) NOT NULL,
  website_url VARCHAR(255) NOT NULL,
  website_title VARCHAR(255) NOT NULL,
  website_favicon VARCHAR(255),
  website_description TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Collections Table
```sql
CREATE TABLE collections (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tags Table
```sql
CREATE TABLE tags (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🔧 Development

### Scripts
- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server
- `npm test` - Run tests (to be implemented)

### Environment Variables
See `env.example` for all required environment variables.

### File Structure
```
├── config/
│   └── supabase.js          # Supabase configuration
├── middleware/
│   └── auth.js              # Authentication middleware
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── users.js             # User management routes
│   ├── library.js           # Library management routes
│   ├── collections.js       # Collections routes
│   ├── tags.js              # Tags routes
│   └── upload.js            # File upload routes
├── uploads/                 # File upload directory
├── server.js                # Main server file
├── package.json
└── README.md
```

## 🚀 Deployment

### Environment Setup
1. Set `NODE_ENV=production`
2. Configure production Supabase credentials
3. Set secure JWT secret
4. Configure file upload limits

### Process Management
Use PM2 or similar process manager:
```bash
npm install -g pm2
pm2 start server.js --name "inspirely-server"
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support, please contact the development team or create an issue in the repository.
