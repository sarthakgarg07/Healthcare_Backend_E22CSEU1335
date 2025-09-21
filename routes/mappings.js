const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validateMapping } = require('../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// POST /api/mappings/ - Assign a doctor to a patient
router.post('/', validateMapping, async (req, res) => {
  try {
    const { patient_id, doctor_id, notes } = req.body;
    const created_by = req.user.id;

    // Check if patient exists and belongs to the authenticated user
    const checkPatientQuery = `
      SELECT id FROM patients 
      WHERE id = $1 AND created_by = $2
    `;
    const patientResult = await pool.query(checkPatientQuery, [patient_id, created_by]);

    if (patientResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found or you do not have permission to assign doctors to this patient'
      });
    }

    // Check if doctor exists
    const checkDoctorQuery = 'SELECT id FROM doctors WHERE id = $1';
    const doctorResult = await pool.query(checkDoctorQuery, [doctor_id]);

    if (doctorResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    // Check if mapping already exists
    const checkMappingQuery = `
      SELECT id FROM patient_doctor_mappings 
      WHERE patient_id = $1 AND doctor_id = $2
    `;
    const mappingResult = await pool.query(checkMappingQuery, [patient_id, doctor_id]);

    if (mappingResult.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'This doctor is already assigned to this patient'
      });
    }

    const createMappingQuery = `
      INSERT INTO patient_doctor_mappings (patient_id, doctor_id, notes) 
      VALUES ($1, $2, $3) 
      RETURNING *
    `;
    
    const result = await pool.query(createMappingQuery, [patient_id, doctor_id, notes]);

    res.status(201).json({
      success: true,
      message: 'Doctor assigned to patient successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Create mapping error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while creating mapping'
    });
  }
});

// GET /api/mappings/ - Retrieve all patient-doctor mappings
router.get('/', async (req, res) => {
  try {
    const created_by = req.user.id;
    
    const getMappingsQuery = `
      SELECT 
        pdm.id,
        pdm.patient_id,
        pdm.doctor_id,
        pdm.assigned_at,
        pdm.status,
        pdm.notes,
        p.name as patient_name,
        p.email as patient_email,
        d.name as doctor_name,
        d.email as doctor_email,
        d.specialization
      FROM patient_doctor_mappings pdm
      JOIN patients p ON pdm.patient_id = p.id
      JOIN doctors d ON pdm.doctor_id = d.id
      WHERE p.created_by = $1
      ORDER BY pdm.assigned_at DESC
    `;
    
    const result = await pool.query(getMappingsQuery, [created_by]);

    res.json({
      success: true,
      message: 'Mappings retrieved successfully',
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('Get mappings error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving mappings'
    });
  }
});

// GET /api/mappings/:patient_id - Get all doctors assigned to a specific patient
router.get('/:patient_id', async (req, res) => {
  try {
    const { patient_id } = req.params;
    const created_by = req.user.id;

    // First check if patient exists and belongs to the authenticated user
    const checkPatientQuery = `
      SELECT id, name FROM patients 
      WHERE id = $1 AND created_by = $2
    `;
    const patientResult = await pool.query(checkPatientQuery, [patient_id, created_by]);

    if (patientResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found or you do not have permission to view this patient'
      });
    }

    const getPatientDoctorsQuery = `
      SELECT 
        pdm.id as mapping_id,
        pdm.assigned_at,
        pdm.status,
        pdm.notes,
        d.id as doctor_id,
        d.name as doctor_name,
        d.email as doctor_email,
        d.phone as doctor_phone,
        d.specialization,
        d.license_number,
        d.experience_years
      FROM patient_doctor_mappings pdm
      JOIN doctors d ON pdm.doctor_id = d.id
      WHERE pdm.patient_id = $1
      ORDER BY pdm.assigned_at DESC
    `;
    
    const result = await pool.query(getPatientDoctorsQuery, [patient_id]);

    res.json({
      success: true,
      message: 'Patient doctors retrieved successfully',
      data: {
        patient: patientResult.rows[0],
        doctors: result.rows
      },
      count: result.rows.length
    });
  } catch (error) {
    console.error('Get patient doctors error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving patient doctors'
    });
  }
});

// DELETE /api/mappings/:id - Remove a doctor from a patient
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const created_by = req.user.id;

    // Check if mapping exists and patient belongs to the authenticated user
    const checkMappingQuery = `
      SELECT pdm.id, p.created_by
      FROM patient_doctor_mappings pdm
      JOIN patients p ON pdm.patient_id = p.id
      WHERE pdm.id = $1 AND p.created_by = $2
    `;
    const mappingResult = await pool.query(checkMappingQuery, [id, created_by]);

    if (mappingResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Mapping not found or you do not have permission to remove this mapping'
      });
    }

    const deleteMappingQuery = 'DELETE FROM patient_doctor_mappings WHERE id = $1';
    await pool.query(deleteMappingQuery, [id]);

    res.json({
      success: true,
      message: 'Doctor removed from patient successfully'
    });
  } catch (error) {
    console.error('Delete mapping error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while deleting mapping'
    });
  }
});

module.exports = router;
