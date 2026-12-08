const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({ success: false, message: 'destinationCity is required' });
  }

  if (typeof weightKg !== 'number' || Number.isNaN(weightKg) || !Number.isFinite(weightKg)) {
    return res.status(400).json({ success: false, message: 'weightKg must be a valid number' });
  }

  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  }

  next();
};

module.exports = validateParcel;
