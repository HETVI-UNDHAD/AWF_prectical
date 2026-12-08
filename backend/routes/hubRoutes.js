const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'hubs:all';

router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json(cachedHubs);
    }

    const hubs = await Hub.find().lean();
    cache.set(HUBS_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    res.status(200).json(hubs);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({ success: false, message: 'Hub not found' });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(HUBS_CACHE_KEY);

    res.status(200).json(hub);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
