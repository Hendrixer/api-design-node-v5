import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.ts';
import { getUser, getUsers } from '../controllers/userController.ts';

const router = Router();

router.use(authenticateToken);

router.get('/', getUsers);

router.get('/:id', getUser);

router.put('/:id', (req, res) => {
    res.json({ message: 'user updated' });
});

router.delete('/:id', (req, res) => {
    res.status(204).json({ message: 'user deleted' });
});

export default router;