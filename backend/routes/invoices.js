const express = require('express');
const router = express.Router();
const store = require('../data/store');

router.get('/', (req, res) => {
  const invoices = store.getInvoices();
  res.json(invoices);
});

router.get('/:id', (req, res) => {
  const invoice = store.getInvoiceById(req.params.id);
  if (!invoice) {
    return res.status(404).json({ error: 'Invoice not found' });
  }
  res.json(invoice);
});

router.patch('/:id/pay', (req, res) => {
  const invoice = store.updateInvoiceStatus(req.params.id, 'paid');
  if (!invoice) {
    return res.status(404).json({ error: 'Invoice not found' });
  }
  res.json(invoice);
});

module.exports = router;
