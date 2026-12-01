import { Router } from 'express';
import mongoose from 'mongoose';
import Book from '../models/Book.js';
import { allowRoles } from '../middleware/auth.js';

const router = Router();
const validId = id => mongoose.isValidObjectId(id);
const fields = body => ({ title: body.title, author: body.author, category: body.category, publishedYear: body.publishedYear });

router.use(allowRoles('user', 'admin'));
router.get('/', async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { owner: req.user._id };
    const books = await Book.find(query).sort({ createdAt: -1 }).populate('owner', 'name email');
    res.json({ books });
  } catch (error) { next(error); }
});

// Admins have read-only access: mutation routes explicitly require a regular user.
router.post('/', allowRoles('user'), async (req, res, next) => {
  try { res.status(201).json({ book: await Book.create({ ...fields(req.body), owner: req.user._id }) }); }
  catch (error) { next(error); }
});

router.patch('/:id', allowRoles('user'), async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: 'Book not found.' });
    const book = await Book.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, fields(req.body), { new: true, runValidators: true });
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    res.json({ book });
  } catch (error) { next(error); }
});

router.delete('/:id', allowRoles('user'), async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: 'Book not found.' });
    const book = await Book.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    res.status(204).end();
  } catch (error) { next(error); }
});
export default router;
