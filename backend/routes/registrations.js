const express = require('express');
const Registration = require('../models/Registration');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Register for an event
// @route   POST /api/registrations
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { eventId, additionalInfo } = req.body;
    
    // Check if event exists and has available seats
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    
    if (event.registered >= event.seats) {
      return res.status(400).json({
        success: false,
        message: 'Event is fully booked'
      });
    }
    
    // Check if user is already registered
    const existingRegistration = await Registration.findOne({
      user: req.user.id,
      event: eventId
    });
    
    if (existingRegistration) {
      return res.status(400).json({
        success: false,
        message: 'You are already registered for this event'
      });
    }
    
    // Create registration
    const registration = await Registration.create({
      user: req.user.id,
      event: eventId,
      additionalInfo
    });
    
    // Update event registration count
    event.registered += 1;
    await event.save();
    
    // Populate the registration data
    await registration.populate('event');
    await registration.populate('user', 'name email department year');
    
    res.status(201).json({
      success: true,
      data: registration,
      message: 'Successfully registered for the event'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
});

// @desc    Get user's registrations
// @route   GET /api/registrations/my-registrations
// @access  Private
router.get('/my-registrations', protect, async (req, res) => {
  try {
    const registrations = await Registration.find({ user: req.user.id })
      .populate('event')
      .sort({ registrationDate: -1 });
    
    res.json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching registrations'
    });
  }
});

// @desc    Get registration by ID
// @route   GET /api/registrations/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id)
      .populate('event')
      .populate('user', 'name email department year');
    
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found'
      });
    }
    
    // Check if user owns the registration or is admin
    if (registration.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this registration'
      });
    }
    
    res.json({
      success: true,
      data: registration
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching registration'
    });
  }
});

// @desc    Cancel registration
// @route   PUT /api/registrations/:id/cancel
// @access  Private
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found'
      });
    }
    
    // Check if user owns the registration
    if (registration.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this registration'
      });
    }
    
    // Update event registration count
    const event = await Event.findById(registration.event);
    if (event) {
      event.registered = Math.max(0, event.registered - 1);
      await event.save();
    }
    
    registration.status = 'cancelled';
    await registration.save();
    
    res.json({
      success: true,
      message: 'Registration cancelled successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while cancelling registration'
    });
  }
});

module.exports = router;