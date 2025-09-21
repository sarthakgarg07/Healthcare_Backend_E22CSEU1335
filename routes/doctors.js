const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validateDoctor } = require('../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// POST /api/doctors/ - Add a new doctor
router.post('/', validateDoctor, async (req, res) => {
  try {
    const { name, email, phone, specialization, license_number, experience_years } = req.body;

    // Check if doctor with same license number already exists
    if (license_number) {
      const existingDoctorQuery = 'SELECT id FROM doctors WHERE license_number = $1';
      const existingDoctor = await pool.query(existingDoctorQuery, [license_number]);

      if (existingDoctor.rows.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Doctor with this license number already exists'
        });
      }
    }

    const createDoctorQuery = `
      INSERT INTO doctors (name, email, phone, specialization, license_number, experience_years) 
      VALUES ($1, $2, $3, $4, $5, $6) 
      RETURNING *
    `;
    
    const result = await pool.query(createDoctorQuery, [
      name, email, phone, specialization, license_number, experience_years
    ]);

    res.status(201).json({
      success: true,
      message: 'Doctor created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Create doctor error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while creating doctor'
    });
  }
});

// GET /api/doctors/ - Retrieve all doctors
router.get('/', async (req, res) => {
  try {
    const getDoctorsQuery = `
      SELECT * FROM doctors 
      ORDER BY created_at DESC
    `;
    
    const result = await pool.query(getDoctorsQuery);

    res.json({
      success: true,
      message: 'Doctors retrieved successfully',
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving doctors'
    });
  }
});

// GET /api/doctors/:id - Get details of a specific doctor
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const getDoctorQuery = 'SELECT * FROM doctors WHERE id = $1';
    const result = await pool.query(getDoctorQuery, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    res.json({
      success: true,
      message: 'Doctor retrieved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Get doctor error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving doctor'
    });
  }
});

// PUT /api/doctors/:id - Update doctor details
router.put('/:id', validateDoctor, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, specialization, license_number, experience_years } = req.body;

    // Check if doctor exists
    const checkDoctorQuery = 'SELECT id FROM doctors WHERE id = $1';
    const checkResult = await pool.query(checkDoctorQuery, [id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    // Check if license number is being changed to an existing one
    if (license_number) {
      const existingDoctorQuery = 'SELECT id FROM doctors WHERE license_number = $1 AND id != $2';
      const existingDoctor = await pool.query(existingDoctorQuery, [license_number, id]);

      if (existingDoctor.rows.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Doctor with this license number already exists'
        });
      }
    }

    const updateDoctorQuery = `
      UPDATE doctors 
      SET name = $1, email = $2, phone = $3, specialization = $4, 
          license_number = $5, experience_years = $6, updated_at = CURRENT_TIMESTAMP
      WHERE id = $7
      RETURNING *
    `;
    
    const result = await pool.query(updateDoctorQuery, [
      name, email, phone, specialization, license_number, experience_years, id
    ]);

    res.json({
      success: true,
      message: 'Doctor updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Update doctor error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while updating doctor'
    });
  }
});

// DELETE /api/doctors/:id - Delete a doctor record
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if doctor exists
    const checkDoctorQuery = 'SELECT id FROM doctors WHERE id = $1';
    const checkResult = await pool.query(checkDoctorQuery, [id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    // Check if doctor has any patient mappings
    const checkMappingsQuery = 'SELECT id FROM patient_doctor_mappings WHERE doctor_id = $1';
    const mappingsResult = await pool.query(checkMappingsQuery, [id]);

    if (mappingsResult.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete doctor with existing patient assignments. Please remove all assignments first.'
      });
    }

    const deleteDoctorQuery = 'DELETE FROM doctors WHERE id = $1';
    await pool.query(deleteDoctorQuery, [id]);

    res.json({
      success: true,
      message: 'Doctor deleted successfully'
    });
  } catch (error) {
    console.error('Delete doctor error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while deleting doctor'
    });
  }
});

module.exports = router;
