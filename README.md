# AP Invoice Processor

An AI-powered Accounts Payable automation tool that reads vendor invoices, extracts structured data, matches against purchase orders, and generates NetSuite-ready bill records — in seconds.

Built with Node.js and Claude AI (Anthropic).

---

## The Problem

Finance teams at mid-market companies using NetSuite spend hours every week manually:
- Reading vendor invoices one by one
- Typing data into NetSuite
- Checking if a PO exists and amounts match
- Flagging suspicious or mismatched invoices for review

This is slow, error-prone, and expensive.

---

## The Solution

This tool automates the entire AP intake workflow:

1. Upload any vendor invoice (PDF or text)
2. Claude AI reads and extracts all key fields
3. The system matches the invoice against the PO database
4. Mismatches and suspicious invoices are flagged automatically
5. A NetSuite-ready bill record is generated instantly

---

## What It Detects

- PO numbers that do not exist in the system
- Vendor name mismatches against the PO
- Amount discrepancies between invoice and PO
- Suspicious or unrecognized vendors

---

## Features

- Clean upload UI with drag-and-drop support
- Claude confidence score on every extraction
- Full results history with status tracking
- NetSuite-ready JSON bill record output
- Ready to connect to NetSuite REST API in production

---

## Tech Stack

- Node.js + Express — backend server
- Anthropic Claude API — invoice reading and extraction
- Multer — file upload handling
- Vanilla HTML/CSS/JS — frontend UI

---

## Project Structure
---

## Setup

1. Clone the repository
2. Install dependencies

```bash
npm install
```

3. Create a `.env` file in the root folder
4. Start the server

```bash
node server.js
```

5. Open your browser at `http://localhost:3000`

---

## How It Works in Production

In a real NetSuite environment this tool would:
- Connect to NetSuite via its REST API to pull live PO data
- Automatically create vendor bill records on match
- Route flagged invoices to an approver via email or Slack
- Log all activity to an audit trail

---

## Portfolio Note

This project demonstrates AI automation applied to a real business workflow. It is designed to show how Claude can be integrated into ERP systems like NetSuite to eliminate manual data entry and reduce AP processing time by up to 80%.