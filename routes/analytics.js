const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// GET /api/analytics/dashboard - Get dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    const created_by = req.user.id;

    // Get patient statistics
    const patientStatsQuery = `
      SELECT 
        COUNT(*) as total_patients,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_patients_30_days,
        COUNT(CASE WHEN date_of_birth IS NOT NULL THEN 1 END) as patients_with_dob
      FROM patients 
      WHERE created_by = $1
    `;
    const patientStats = await pool.query(patientStatsQuery, [created_by]);

    // Get doctor statistics
    const doctorStatsQuery = `
      SELECT 
        COUNT(*) as total_doctors,
        COUNT(DISTINCT specialization) as unique_specializations,
        AVG(experience_years) as avg_experience
      FROM doctors
    `;
    const doctorStats = await pool.query(doctorStatsQuery);

    // Get mapping statistics
    const mappingStatsQuery = `
      SELECT 
        COUNT(*) as total_mappings,
        COUNT(DISTINCT patient_id) as patients_with_doctors,
        COUNT(DISTINCT doctor_id) as doctors_with_patients
      FROM patient_doctor_mappings pdm
      JOIN patients p ON pdm.patient_id = p.id
      WHERE p.created_by = $1
    `;
    const mappingStats = await pool.query(mappingStatsQuery, [created_by]);

    // Get recent activity
    const recentActivityQuery = `
      SELECT 
        'patient' as type,
        name,
        created_at
      FROM patients 
      WHERE created_by = $1
      UNION ALL
      SELECT 
        'mapping' as type,
        CONCAT('Patient-Doctor mapping created') as name,
        assigned_at as created_at
      FROM patient_doctor_mappings pdm
      JOIN patients p ON pdm.patient_id = p.id
      WHERE p.created_by = $1
      ORDER BY created_at DESC
      LIMIT 10
    `;
    const recentActivity = await pool.query(recentActivityQuery, [created_by]);

    res.json({
      success: true,
      message: 'Dashboard analytics retrieved successfully',
      data: {
        patients: patientStats.rows[0],
        doctors: doctorStats.rows[0],
        mappings: mappingStats.rows[0],
        recent_activity: recentActivity.rows
      }
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving analytics'
    });
  }
});

// GET /api/analytics/patients/age-distribution - Get patient age distribution
router.get('/patients/age-distribution', async (req, res) => {
  try {
    const created_by = req.user.id;

    const ageDistributionQuery = `
      SELECT 
        CASE 
          WHEN EXTRACT(YEAR FROM AGE(date_of_birth)) < 18 THEN '0-17'
          WHEN EXTRACT(YEAR FROM AGE(date_of_birth)) BETWEEN 18 AND 30 THEN '18-30'
          WHEN EXTRACT(YEAR FROM AGE(date_of_birth)) BETWEEN 31 AND 50 THEN '31-50'
          WHEN EXTRACT(YEAR FROM AGE(date_of_birth)) BETWEEN 51 AND 70 THEN '51-70'
          ELSE '70+'
        END as age_group,
        COUNT(*) as count
      FROM patients 
      WHERE created_by = $1 AND date_of_birth IS NOT NULL
      GROUP BY age_group
      ORDER BY 
        CASE 
          WHEN age_group = '0-17' THEN 1
          WHEN age_group = '18-30' THEN 2
          WHEN age_group = '31-50' THEN 3
          WHEN age_group = '51-70' THEN 4
          ELSE 5
        END
    `;
    const result = await pool.query(ageDistributionQuery, [created_by]);

    res.json({
      success: true,
      message: 'Age distribution retrieved successfully',
      data: result.rows
    });
  } catch (error) {
    console.error('Age distribution error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving age distribution'
    });
  }
});

// GET /api/analytics/doctors/specialization - Get doctor specialization distribution
router.get('/doctors/specialization', async (req, res) => {
  try {
    const specializationQuery = `
      SELECT 
        COALESCE(specialization, 'Not specified') as specialization,
        COUNT(*) as count,
        AVG(experience_years) as avg_experience
      FROM doctors 
      GROUP BY specialization
      ORDER BY count DESC
    `;
    const result = await pool.query(specializationQuery);

    res.json({
      success: true,
      message: 'Specialization distribution retrieved successfully',
      data: result.rows
    });
  } catch (error) {
    console.error('Specialization distribution error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving specialization distribution'
    });
  }
});

module.exports = router;
