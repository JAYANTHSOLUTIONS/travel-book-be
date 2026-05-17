import express from 'express';
import {
	createProperty,
	deleteProperty,
	getAllProperties,
	getPropertyById,
	getVendorProperties,
	updateProperty,
	upsertPropertyInventory
} from '../controllers/propertyController.js';
import { verifyToken, isVendor } from '../middleware/authmiddleware.js';

const router = express.Router();

router.get('/', getAllProperties);
router.get('/vendor', verifyToken, isVendor, getVendorProperties);
router.get('/:id', getPropertyById);

router.post('/', verifyToken, isVendor, createProperty);
router.put('/:id', verifyToken, isVendor, updateProperty);
router.delete('/:id', verifyToken, isVendor, deleteProperty);
router.put('/:id/inventory', verifyToken, isVendor, upsertPropertyInventory);

export default router;