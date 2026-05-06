require('dotenv').config();
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
const client = new Anthropic();

app.use(express.static('public'));
app.use(express.json());

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

const poData = JSON.parse(fs.readFileSync('./data/mock-pos.json', 'utf8'));

function matchPO(extractedData) {
  const pos = poData.purchase_orders;
  const match = pos.find(po => po.po_number === extractedData.po_number);

  if (!match) return { matched: false, flag: 'PO number not found in system' };
  if (match.vendor.toLowerCase() !== extractedData.vendor.toLowerCase())
    return { matched: false, flag: 'Vendor name does not match PO' };
  if (match.amount !== extractedData.total_amount)
    return { matched: false, flag: `Amount mismatch — PO has $${match.amount}, invoice has $${extractedData.total_amount}` };

  return { matched: true, flag: null, po: match };
}

function saveToHistory(record) {
  const historyPath = './data/history.json';
  const history = JSON.parse(fs.readFileSync(historyPath, 'utf8'));
  history.unshift(record);
  fs.writeFileSync(historyPath, JSON.stringify(history, null, 2));
}

app.post('/process', upload.single('invoice'), async (req, res) => {
  try {
    const filePath = req.file.path;
    const invoiceText = fs.readFileSync(filePath, 'utf8');

    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `You are an AP (Accounts Payable) specialist. Extract the following fields from this invoice and return ONLY a valid JSON object with no extra text, no markdown, no backticks:

{
  "vendor": "vendor name here",
  "invoice_number": "invoice number here",
  "invoice_date": "date here",
  "po_number": "PO number here",
  "line_items": [
    { "description": "item description", "quantity": 0, "unit_price": 0, "total": 0 }
  ],
  "total_amount": 0,
  "payment_due_date": "date here",
  "confidence_score": 0.0,
  "confidence_note": "brief reason for the confidence score"
}

For confidence_score: give a number between 0 and 1 reflecting how clearly and completely you could read this invoice. 1.0 means all fields were clear, 0.5 means some fields were unclear or missing.

Invoice text:
${invoiceText}`
        }
      ]
    });

    const rawResponse = message.content[0].text;
    const cleaned = rawResponse.replace(/```json|```/g, '').trim();
    const extractedData = JSON.parse(cleaned);

    const matchResult = matchPO(extractedData);

    const nsBillRecord = {
      record_type: 'vendorbill',
      vendor: extractedData.vendor,
      invoice_number: extractedData.invoice_number,
      invoice_date: extractedData.invoice_date,
      due_date: extractedData.payment_due_date,
      po_number: extractedData.po_number,
      line_items: extractedData.line_items,
      total_amount: extractedData.total_amount,
      status: matchResult.matched ? 'ready_to_post' : 'needs_review',
      flag: matchResult.flag || null
    };

    const historyRecord = {
      id: Date.now(),
      processed_at: new Date().toISOString(),
      file_name: req.file.originalname,
      vendor: extractedData.vendor,
      invoice_number: extractedData.invoice_number,
      total_amount: extractedData.total_amount,
      status: matchResult.matched ? 'ready_to_post' : 'needs_review',
      flag: matchResult.flag || null,
      confidence_score: extractedData.confidence_score,
      confidence_note: extractedData.confidence_note,
      netsuite_record: nsBillRecord
    };

    saveToHistory(historyRecord);

    res.json({
      success: true,
      extracted: extractedData,
      po_match: matchResult,
      netsuite_record: nsBillRecord
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/history', (req, res) => {
  const history = JSON.parse(fs.readFileSync('./data/history.json', 'utf8'));
  res.json(history);
});

app.listen(3000, () => {
  console.log('AP Invoice Processor running on http://localhost:3000');
});