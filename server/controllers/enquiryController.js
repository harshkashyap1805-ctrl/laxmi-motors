import {
  createEnquiryRecord,
  deleteEnquiryRecord,
  getProductBySlugOrId,
  listEnquiries,
  updateEnquiryRecord,
} from '../services/store.js';

export async function submitEnquiry(req, res, next) {
  try {
    const { customerName, phone, email = '', productId = null, productName = '', packaging = '', message = '' } = req.body;
    let resolvedProductName = String(productName || 'General Enquiry').trim();
    let resolvedProductId = null;
    if (productId) {
      const product = await getProductBySlugOrId(productId);
      if (product) {
        resolvedProductId = product._id;
        resolvedProductName = `Balmerol ${product.name}`;
      }
    }
    const enquiry = await createEnquiryRecord({
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      email: String(email).trim(),
      productId: resolvedProductId,
      productName: resolvedProductName,
      packaging: String(packaging).trim(),
      message: String(message).trim(),
      status: 'new',
    });
    res.status(201).json({
      enquiry,
      message: 'Thank you! Your enquiry has been received by Laxmi Motors.',
    });
  } catch (err) {
    next(err);
  }
}

export async function getEnquiries(req, res, next) {
  try {
    const enquiries = await listEnquiries(req.query.status);
    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
}

export async function updateEnquiry(req, res, next) {
  try {
    const updates = {};
    if (req.body.status) updates.status = req.body.status;
    if (req.body.notes !== undefined) updates.notes = String(req.body.notes).trim();
    const updated = await updateEnquiryRecord(req.params.id, updates);
    if (!updated) {
      return res.status(404).json({ error: 'Enquiry not found.' });
    }
    res.json({ enquiry: updated });
  } catch (err) {
    next(err);
  }
}

export async function removeEnquiry(req, res, next) {
  try {
    const removed = await deleteEnquiryRecord(req.params.id);
    if (!removed) {
      return res.status(404).json({ error: 'Enquiry not found.' });
    }
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
}
