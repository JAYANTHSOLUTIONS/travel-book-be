import express from 'express';
import {
  createAdminProperty,
  getAdminProperties,
  updateAdminProperty,
  upsertAdminPropertyInventory
} from '../controllers/adminPropertyController.js';
import { verifyToken, authorizeRoles } from '../middleware/authmiddleware.js';

const router = express.Router();

router.post('/', verifyToken, authorizeRoles('admin', 'super_admin'), createAdminProperty);
router.post('/:id/inventory', verifyToken, authorizeRoles('admin', 'super_admin'), upsertAdminPropertyInventory);
router.get('/', verifyToken, authorizeRoles('admin', 'super_admin'), getAdminProperties);
router.put('/:id', verifyToken, authorizeRoles('admin', 'super_admin'), updateAdminProperty);

export default router;
