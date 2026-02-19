#!/usr/bin/env node
/**
 * Import participants from XLSX/CSV file into the Heartbeat experiment API
 * Usage: API_URL=http://localhost:3000 node import-participants.js caminho/arquivo.xlsx [limit]
 */

require('dotenv').config();
const XLSX = require('xlsx');

const API = process.env.API_URL || 'http://localhost:3000';

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function importFile(filePath, limit = Infinity) {
  console.log(`📖 Reading file: ${filePath}`);

  const ext = filePath.split('.').pop().toLowerCase();
  let rows = [];

  if (ext === 'xlsx' || ext === 'xls') {
    const workbook = XLSX.readFile(filePath);
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    rows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });
  } else {
    // CSV
    const fs = require('fs');
    const csv = fs.readFileSync(filePath, 'utf8');
    const lines = csv.split('\n');
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    rows = lines.slice(1).map(line => {
      const vals = line.split(',');
      const obj = {};
      headers.forEach((h, i) => obj[h] = (vals[i] || '').trim());
      return obj;
    }).filter(r => r.email);
  }

  console.log(`   Found ${rows.length} rows`);

  // Determine columns
  const emailCol = rows.find(r => r.email || r['email'] || r['e-mail'] || r['E-mail']);
  if (!emailCol) {
    // Try to detect
    const sample = rows[0];
    console.log('   First row sample:', sample);
    throw new Error('Could not find email column. Please ensure your file has an "email" column.');
  }

  const limitNum = Math.min(limit, rows.length);
  console.log(`   Importing up to ${limitNum} participants...\n`);

  let success = 0;
  let failed = 0;

  for (let i = 0; i < limitNum; i++) {
    const row = rows[i];
    const email = row.email || row['email'] || row['e-mail'] || row['E-mail'];
    const name = row.name || row['name'] || row['nome'] || row['Nome'] || `Participant ${i+1}`;
    const segment = row.segment || row['segment'] || row['segmento'] || row['Segment'] || row['Segmento'] || 'general';

    if (!email) {
      console.warn(`   Row ${i+1}: missing email, skipping`);
      failed++;
      continue;
    }

    try {
      const res = await fetch(`${API}/api/participants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, segment })
      });

      if (res.ok) {
        success++;
        if (success % 50 === 0) {
          console.log(`   Progress: ${success} imported...`);
        }
      } else {
        failed++;
        const err = await res.text();
        if (failed <= 5) {
          console.warn(`   Failed to add ${email}: ${err}`);
        }
      }

      // Rate limit: 10 req/s should be fine, but add small delay
      if (i % 100 === 99) {
        await sleep(1000);
      }
    } catch (err) {
      failed++;
      console.warn(`   Error adding ${email}: ${err.message}`);
    }
  }

  console.log('\n✅ Import complete!');
  console.log(`   Successfully imported: ${success}`);
  console.log(`   Failed: ${failed}`);

  if (failed > 0) {
    console.log('\n💡 Common reasons for failure:');
    console.log('   - Email already exists in database');
    console.log('   - Invalid email format');
    console.log('   - Server error (check API is running)');
  }
}

// Parse arguments
const args = process.argv.slice(2);
if (args.length < 1) {
  console.error('Usage: node import-participants.js <file.xlsx|csv> [limit]');
  process.exit(1);
}

const filePath = args[0];
const limit = args[1] ? parseInt(args[1], 10) : Infinity;

importFile(filePath, limit).catch(err => {
  console.error('❌ Import failed:', err);
  process.exit(1);
});