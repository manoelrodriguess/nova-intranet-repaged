import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { auth, requireRole } from '../middlewares/auth.middleware.js';
import { listUsers, getUser, createUser, updateUser, deleteUser } from '../controllers/admin.controller.js';
import { listTools, getTool, createTool, updateTool, deleteTool } from '../controllers/admin.tools.controller.js';
import { adminListDocuments, createDocument, updateDocument, deleteDocument } from '../controllers/documents.controller.js';
import { listAuditLogs, listUserAuditLogs } from '../controllers/audit.controller.js';

const router = Router();

router.use(auth, requireRole('admin'));

// Configurar multer para salvar com nome original + timestamp para evitar conflitos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    // Adicionar timestamp antes da extensão para evitar conflitos
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    const timestamp = Date.now();
    cb(null, `${name}_${timestamp}${ext}`);
  }
});
const upload = multer({ storage });

router.get('/users', listUsers);
router.get('/users/:id', getUser);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Tools management (admin)
router.get('/tools', listTools);
router.get('/tools/:id', getTool);
router.post('/tools', upload.single('file'), createTool);
router.put('/tools/:id', upload.single('file'), updateTool);
router.delete('/tools/:id', deleteTool);

// Documents management (admin)
router.get('/documents', adminListDocuments);
router.post('/documents', upload.single('file'), createDocument);
router.put('/documents/:id', upload.single('file'), updateDocument);
router.delete('/documents/:id', deleteDocument);

// Auditoria
router.get('/audit-logs', listAuditLogs);
router.get('/audit-logs/users/history', listUserAuditLogs);

export default router;
