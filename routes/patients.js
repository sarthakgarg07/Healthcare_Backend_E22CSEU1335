const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validatePatient } = require('../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// POST /api/patients/ - Add a new patient
router.post('/', validatePatient, async (req, res) => {
  try {
    const { name, email, phone, date_of_birth, address, medical_history } = req.body;
    const created_by = req.user.id;

    const createPatientQuery = `
      INSERT INTO patients (name, email, phone, date_of_birth, address, medical_history, created_by) 
      VALUES ($1, $2, $3, $4, $5, $6, $7) 
      RETURNING *
    `;
    
    const result = await pool.query(createPatientQuery, [
      name, email, phone, date_of_birth, address, medical_history, created_by
    ]);

    res.status(201).json({
      success: true,
      message: 'Patient created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Create patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while creating patient'
    });
  }
});

// GET /api/patients/ - Retrieve all patients created by the authenticated user
router.get('/', async (req, res) => {
  try {
    const created_by = req.user.id;
    
    const getPatientsQuery = `
      SELECT * FROM patients 
      WHERE created_by = $1 
      ORDER BY created_at DESC
    `;
    
    const result = await pool.query(getPatientsQuery, [created_by]);

    res.json({
      success: true,
      message: 'Patients retrieved successfully',
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving patients'
    });
  }
});

// GET /api/patients/:id - Get details of a specific patient
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const created_by = req.user.id;

    const getPatientQuery = `
      SELECT * FROM patients 
      WHERE id = $1 AND created_by = $2
    `;
    
    const result = await pool.query(getPatientQuery, [id, created_by]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    res.json({
      success: true,
      message: 'Patient retrieved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving patient'
    });
  }
});

// PUT /api/patients/:id - Update patient details
router.put('/:id', validatePatient, async (req, res) => {
  try {
    const { id } = req.params;
    const created_by = req.user.id;
    const { name, email, phone, date_of_birth, address, medical_history } = req.body;

    // First check if patient exists and belongs to user
    const checkPatientQuery = `
      SELECT id FROM patients 
      WHERE id = $1 AND created_by = $2
    `;
    const checkResult = await pool.query(checkPatientQuery, [id, created_by]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    const updatePatientQuery = `
      UPDATE patients 
      SET name = $1, email = $2, phone = $3, date_of_birth = $4, 
          address = $5, medical_history = $6, updated_at = CURRENT_TIMESTAMP
      WHERE id = $7 AND created_by = $8
      RETURNING *
    `;
    
    const result = await pool.query(updatePatientQuery, [
      name, email, phone, date_of_birth, address, medical_history, id, created_by
    ]);

    res.json({
      success: true,
      message: 'Patient updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Update patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while updating patient'
    });
  }
});

// DELETE /api/patients/:id - Delete a patient record
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const created_by = req.user.id;

    // First check if patient exists and belongs to user
    const checkPatientQuery = `
      SELECT id FROM patients 
      WHERE id = $1 AND created_by = $2
    `;
    const checkResult = await pool.query(checkPatientQuery, [id, created_by]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    const deletePatientQuery = `
      DELETE FROM patients 
      WHERE id = $1 AND created_by = $2
    `;
    
    await pool.query(deletePatientQuery, [id, created_by]);

    res.json({
      success: true,
      message: 'Patient deleted successfully'
    });
  } catch (error) {
    console.error('Delete patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while deleting patient'
    });
  }
});

module.exports = router;
