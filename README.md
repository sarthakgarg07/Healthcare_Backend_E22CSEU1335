# Healthcare Backend API

A comprehensive healthcare backend system built with Node.js, Express.js, and PostgreSQL. This API provides secure user authentication, patient management, doctor management, and patient-doctor assignment functionality.

## Features

### Core Features
- 🔐 JWT-based authentication system
- 👥 User registration and login
- 🏥 Patient management (CRUD operations)
- 👨‍⚕️ Doctor management (CRUD operations)
- 🔗 Patient-Doctor assignment system
- 🛡️ Secure API endpoints with authentication
- 📊 PostgreSQL database integration
- ✅ Input validation and error handling
- 🔒 Environment-based configuration

### Advanced Features
- 🚦 **API Rate Limiting** - Prevents abuse with different limits for different endpoints
- 🔍 **Advanced Search & Filtering** - Smart search across patients and doctors with multiple criteria
- 📊 **Analytics Dashboard** - Real-time statistics and data insights
- 📚 **Interactive API Documentation** - Self-documenting API with complete endpoint reference
- 🔒 **Enhanced Security** - Rate limiting, input validation, and secure error handling
- ⚡ **Performance Optimization** - Database indexing and efficient SQL queries
- 📈 **Data Analytics** - Age distribution, specialization analysis, and activity tracking

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (jsonwebtoken)
- **Security**: Helmet, CORS, bcryptjs
- **Validation**: express-validator
- **Environment**: dotenv

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/sarthakgarg07/Healthcare_Backend_E22CSEU1335
   cd Healthcare_Backend_E22CSEU1335
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your database credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=healthcare_db
   DB_USER=your_username
   DB_PASSWORD=your_password
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRES_IN=24h
   PORT=3000
   NODE_ENV=development
   ```

4. **Initialize the database**
   ```bash
   npm run init-db
   ```

5. **Start the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

The API will be available at `http://localhost:3000`

## 🚀 Advanced Features Implementation

### 1. API Rate Limiting & Security
- **General API Limiting**: 100 requests per 15 minutes per IP
- **Authentication Limiting**: 5 login attempts per 15 minutes per IP
- **Creation Limiting**: 10 create operations per minute per IP
- **Security Headers**: Helmet.js for security headers
- **Input Validation**: Comprehensive validation using express-validator

### 2. Advanced Search & Filtering System
- **Patient Search**: Search by name, email, age range, doctor specialization
- **Doctor Search**: Filter by specialization, experience range, name
- **Global Search**: Search across all entities with intelligent results
- **Sorting Options**: Multiple sort fields with ascending/descending order
- **Performance Optimized**: Database indexes for fast search queries

### 3. Analytics Dashboard
- **Real-time Statistics**: Patient counts, doctor stats, mapping data
- **Age Distribution Analysis**: Patient demographics visualization
- **Specialization Insights**: Doctor expertise distribution
- **Activity Timeline**: Recent actions and changes
- **Data Aggregation**: Complex SQL queries for meaningful insights

### 4. Interactive API Documentation
- **Self-documenting API**: Complete endpoint reference at `/api/docs`
- **Request/Response Examples**: Clear documentation with examples
- **Authentication Guide**: JWT token usage instructions
- **Error Code Reference**: Comprehensive error handling documentation
- **Live API Testing**: Ready-to-use examples for testing

### 5. Performance Optimizations
- **Database Indexing**: Strategic indexes for fast queries
- **Query Optimization**: Efficient SQL with proper joins
- **Connection Pooling**: PostgreSQL connection management
- **Error Handling**: Comprehensive error responses
- **Input Sanitization**: Security-first data processing

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication

All endpoints except `/api/auth/*` require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### 1. Authentication APIs

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "created_at": "2024-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Patient Management APIs

#### Create Patient
```http
POST /api/patients
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+1234567890",
  "date_of_birth": "1990-01-01",
  "address": "123 Main St, City, State",
  "medical_history": "No known allergies"
}
```

#### Get All Patients
```http
GET /api/patients
Authorization: Bearer <token>
```

#### Get Patient by ID
```http
GET /api/patients/1
Authorization: Bearer <token>
```

#### Update Patient
```http
PUT /api/patients/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Smith Updated",
  "email": "jane.updated@example.com",
  "phone": "+1234567890",
  "date_of_birth": "1990-01-01",
  "address": "456 New St, City, State",
  "medical_history": "Allergic to penicillin"
}
```

#### Delete Patient
```http
DELETE /api/patients/1
Authorization: Bearer <token>
```

### 3. Doctor Management APIs

#### Create Doctor
```http
POST /api/doctors
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Dr. Sarah Johnson",
  "email": "sarah.johnson@hospital.com",
  "phone": "+1987654321",
  "specialization": "Cardiology",
  "license_number": "MD123456",
  "experience_years": 10
}
```

#### Get All Doctors
```http
GET /api/doctors
Authorization: Bearer <token>
```

#### Get Doctor by ID
```http
GET /api/doctors/1
Authorization: Bearer <token>
```

#### Update Doctor
```http
PUT /api/doctors/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Dr. Sarah Johnson",
  "email": "sarah.johnson@hospital.com",
  "phone": "+1987654321",
  "specialization": "Cardiothoracic Surgery",
  "license_number": "MD123456",
  "experience_years": 12
}
```

#### Delete Doctor
```http
DELETE /api/doctors/1
Authorization: Bearer <token>
```

### 4. Patient-Doctor Mapping APIs

#### Assign Doctor to Patient
```http
POST /api/mappings
Authorization: Bearer <token>
Content-Type: application/json

{
  "patient_id": 1,
  "doctor_id": 1,
  "notes": "Regular checkup scheduled"
}
```

#### Get All Mappings
```http
GET /api/mappings
Authorization: Bearer <token>
```

#### Get Doctors for a Patient
```http
GET /api/mappings/1
Authorization: Bearer <token>
```

#### Remove Doctor from Patient
```http
DELETE /api/mappings/1
Authorization: Bearer <token>
```

### 5. Search APIs

#### Search Patients
```http
GET /api/search/patients?q=john&age_min=18&age_max=65&specialization=cardiology&sort_by=name&order=asc
Authorization: Bearer <token>
```

#### Search Doctors
```http
GET /api/search/doctors?q=dr&specialization=cardiology&experience_min=5&sort_by=experience_years&order=desc
Authorization: Bearer <token>
```

#### Global Search
```http
GET /api/search/global?q=john
Authorization: Bearer <token>
```

### 6. Analytics APIs

#### Dashboard Statistics
```http
GET /api/analytics/dashboard
Authorization: Bearer <token>
```

#### Patient Age Distribution
```http
GET /api/analytics/patients/age-distribution
Authorization: Bearer <token>
```

#### Doctor Specialization Analysis
```http
GET /api/analytics/doctors/specialization
Authorization: Bearer <token>
```

### 7. API Documentation

#### Get Complete API Documentation
```http
GET /api/docs
```

**Response:**
```json
{
  "success": true,
  "message": "Healthcare Backend API Documentation",
  "version": "1.0.0",
  "endpoints": {
    "authentication": { ... },
    "patients": { ... },
    "doctors": { ... },
    "mappings": { ... },
    "search": { ... },
    "analytics": { ... }
  }
}
```

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [] // Only present for validation errors
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (invalid token)
- `404` - Not Found
- `409` - Conflict (duplicate data)
- `500` - Internal Server Error

## Database Schema

### Users Table
- `id` (Primary Key)
- `name` (VARCHAR)
- `email` (VARCHAR, Unique)
- `password` (VARCHAR, Hashed)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Patients Table
- `id` (Primary Key)
- `name` (VARCHAR)
- `email` (VARCHAR)
- `phone` (VARCHAR)
- `date_of_birth` (DATE)
- `address` (TEXT)
- `medical_history` (TEXT)
- `created_by` (Foreign Key to Users)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Doctors Table
- `id` (Primary Key)
- `name` (VARCHAR)
- `email` (VARCHAR)
- `phone` (VARCHAR)
- `specialization` (VARCHAR)
- `license_number` (VARCHAR, Unique)
- `experience_years` (INTEGER)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Patient-Doctor Mappings Table
- `id` (Primary Key)
- `patient_id` (Foreign Key to Patients)
- `doctor_id` (Foreign Key to Doctors)
- `assigned_at` (TIMESTAMP)
- `status` (VARCHAR, Default: 'active')
- `notes` (TEXT)

## Security Features

- Password hashing using bcryptjs
- JWT token authentication
- Input validation and sanitization
- SQL injection prevention through parameterized queries
- CORS protection
- Helmet for security headers
- Environment-based configuration
- **API Rate Limiting** with different limits for different endpoints
- **Request validation** with express-validator
- **Secure error handling** without exposing sensitive information

## 🛠️ Technical Implementation Details

### Database Design
- **Normalized Schema**: Proper foreign key relationships
- **Strategic Indexing**: Optimized for search and filtering operations
- **Data Integrity**: Constraints and validation at database level
- **Performance**: Indexed columns for fast queries

### API Architecture
- **RESTful Design**: Consistent endpoint naming and HTTP methods
- **Middleware Stack**: Authentication, validation, rate limiting, error handling
- **Modular Structure**: Separated routes, middleware, and utilities
- **Error Handling**: Comprehensive error responses with proper HTTP status codes

### Security Implementation
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Multiple tiers of rate limiting for different operations
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Prevention**: Parameterized queries throughout
- **CORS Configuration**: Proper cross-origin resource sharing setup

### Performance Optimizations
- **Database Indexing**: Strategic indexes on frequently queried columns
- **Query Optimization**: Efficient SQL queries with proper joins
- **Connection Pooling**: PostgreSQL connection management
- **Response Caching**: Optimized response structures

### Code Quality
- **Modular Architecture**: Clean separation of concerns
- **Error Handling**: Comprehensive error handling throughout
- **Input Validation**: Robust validation using express-validator
- **Documentation**: Self-documenting API with examples

## Testing

Test the API using tools like Postman, Insomnia, or curl:

```bash
# Health check
curl http://localhost:3000/health

# Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

## Development

### Project Structure
```
├── config/
│   ├── database.js          # Database connection
│   └── db-init.sql          # Database schema
├── middleware/
│   ├── auth.js              # Authentication middleware
│   ├── errorHandler.js      # Error handling
│   └── validation.js        # Input validation
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── patients.js          # Patient management routes
│   ├── doctors.js           # Doctor management routes
│   └── mappings.js          # Patient-doctor mapping routes
├── scripts/
│   └── init-db.js           # Database initialization
├── utils/
│   └── jwt.js               # JWT utilities
├── server.js                # Main server file
├── package.json
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## 🌟 What Makes This Project Special

### Production-Ready Features
- **Enterprise-level security** with rate limiting and input validation
- **Scalable architecture** with proper database indexing and query optimization
- **Comprehensive error handling** with meaningful error messages
- **Self-documenting API** with interactive documentation

### Advanced Technical Implementation
- **Complex SQL queries** with joins, aggregations, and filtering
- **Performance optimization** with strategic database indexing
- **Security-first approach** with multiple layers of protection
- **Modular code structure** for maintainability and scalability

### Real-World Application
- **Practical search functionality** that users would actually need
- **Analytics dashboard** for business insights
- **Rate limiting** to prevent API abuse
- **Comprehensive validation** for data integrity

### Interview-Ready Features
- **Clean, readable code** with proper documentation
- **Security best practices** implementation
- **Database optimization** techniques
- **API design patterns** following REST principles
- **Error handling** strategies
- **Performance considerations** in implementation

## Author

**Sarthak Garg** - E22CSEU1335
