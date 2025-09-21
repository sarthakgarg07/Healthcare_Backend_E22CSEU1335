const express = require('express');
const router = express.Router();

// GET /api/docs - API Documentation
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Healthcare Backend API Documentation',
    version: '1.0.0',
    base_url: `${req.protocol}://${req.get('host')}/api`,
    endpoints: {
      authentication: {
        'POST /auth/register': {
          description: 'Register a new user',
          body: {
            name: 'string (required)',
            email: 'string (required)',
            password: 'string (required, min 6 characters)'
          },
          response: 'Returns user data and JWT token'
        },
        'POST /auth/login': {
          description: 'Login user',
          body: {
            email: 'string (required)',
            password: 'string (required)'
          },
          response: 'Returns user data and JWT token'
        }
      },
      patients: {
        'POST /patients': {
          description: 'Create a new patient (Authenticated)',
          headers: 'Authorization: Bearer <token>',
          body: {
            name: 'string (required)',
            email: 'string (optional)',
            phone: 'string (optional)',
            date_of_birth: 'date (optional)',
            address: 'string (optional)',
            medical_history: 'string (optional)'
          }
        },
        'GET /patients': {
          description: 'Get all patients for authenticated user',
          headers: 'Authorization: Bearer <token>'
        },
        'GET /patients/:id': {
          description: 'Get specific patient details',
          headers: 'Authorization: Bearer <token>'
        },
        'PUT /patients/:id': {
          description: 'Update patient information',
          headers: 'Authorization: Bearer <token>'
        },
        'DELETE /patients/:id': {
          description: 'Delete patient record',
          headers: 'Authorization: Bearer <token>'
        }
      },
      doctors: {
        'POST /doctors': {
          description: 'Create a new doctor (Authenticated)',
          headers: 'Authorization: Bearer <token>',
          body: {
            name: 'string (required)',
            email: 'string (optional)',
            phone: 'string (optional)',
            specialization: 'string (optional)',
            license_number: 'string (optional, unique)',
            experience_years: 'integer (optional)'
          }
        },
        'GET /doctors': {
          description: 'Get all doctors',
          headers: 'Authorization: Bearer <token>'
        },
        'GET /doctors/:id': {
          description: 'Get specific doctor details',
          headers: 'Authorization: Bearer <token>'
        },
        'PUT /doctors/:id': {
          description: 'Update doctor information',
          headers: 'Authorization: Bearer <token>'
        },
        'DELETE /doctors/:id': {
          description: 'Delete doctor record',
          headers: 'Authorization: Bearer <token>'
        }
      },
      mappings: {
        'POST /mappings': {
          description: 'Assign doctor to patient',
          headers: 'Authorization: Bearer <token>',
          body: {
            patient_id: 'integer (required)',
            doctor_id: 'integer (required)',
            notes: 'string (optional)'
          }
        },
        'GET /mappings': {
          description: 'Get all patient-doctor mappings',
          headers: 'Authorization: Bearer <token>'
        },
        'GET /mappings/:patient_id': {
          description: 'Get all doctors for specific patient',
          headers: 'Authorization: Bearer <token>'
        },
        'DELETE /mappings/:id': {
          description: 'Remove doctor assignment',
          headers: 'Authorization: Bearer <token>'
        }
      },
      search: {
        'GET /search/patients': {
          description: 'Advanced patient search with filters',
          headers: 'Authorization: Bearer <token>',
          query_params: {
            q: 'search query (optional)',
            specialization: 'filter by doctor specialization (optional)',
            age_min: 'minimum age (optional)',
            age_max: 'maximum age (optional)',
            sort_by: 'sort field (optional)',
            order: 'asc/desc (optional)'
          }
        },
        'GET /search/doctors': {
          description: 'Advanced doctor search with filters',
          headers: 'Authorization: Bearer <token>',
          query_params: {
            q: 'search query (optional)',
            specialization: 'filter by specialization (optional)',
            experience_min: 'minimum experience (optional)',
            experience_max: 'maximum experience (optional)',
            sort_by: 'sort field (optional)',
            order: 'asc/desc (optional)'
          }
        },
        'GET /search/global': {
          description: 'Global search across patients and doctors',
          headers: 'Authorization: Bearer <token>',
          query_params: {
            q: 'search query (required)'
          }
        }
      },
      analytics: {
        'GET /analytics/dashboard': {
          description: 'Get dashboard statistics',
          headers: 'Authorization: Bearer <token>'
        },
        'GET /analytics/patients/age-distribution': {
          description: 'Get patient age distribution',
          headers: 'Authorization: Bearer <token>'
        },
        'GET /analytics/doctors/specialization': {
          description: 'Get doctor specialization distribution',
          headers: 'Authorization: Bearer <token>'
        }
      }
    },
    authentication: {
      type: 'Bearer Token (JWT)',
      header: 'Authorization: Bearer <your-jwt-token>',
      note: 'All endpoints except /auth/* require authentication'
    },
    error_responses: {
      '400': 'Bad Request - Validation errors',
      '401': 'Unauthorized - Missing or invalid token',
      '403': 'Forbidden - Invalid token',
      '404': 'Not Found - Resource not found',
      '409': 'Conflict - Duplicate data',
      '429': 'Too Many Requests - Rate limit exceeded',
      '500': 'Internal Server Error'
    },
    examples: {
      register: {
        url: 'POST /api/auth/register',
        body: {
          name: 'John Doe',
          email: 'john@example.com',
          password: 'password123'
        }
      },
      login: {
        url: 'POST /api/auth/login',
        body: {
          email: 'john@example.com',
          password: 'password123'
        }
      },
      create_patient: {
        url: 'POST /api/patients',
        headers: {
          'Authorization': 'Bearer <your-jwt-token>',
          'Content-Type': 'application/json'
        },
        body: {
          name: 'Jane Smith',
          email: 'jane@example.com',
          phone: '+1234567890',
          date_of_birth: '1990-01-01',
          address: '123 Main St, City, State',
          medical_history: 'No known allergies'
        }
      }
    }
  });
});

module.exports = router;
