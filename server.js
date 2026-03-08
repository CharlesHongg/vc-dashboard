import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize Supabase Client (if credentials provided and valid)
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
let supabase = null;

if (supabaseUrl && supabaseUrl.startsWith('http') && supabaseKey && !supabaseKey.includes('your_')) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log('✅ Supabase Client initialized');
  } catch (err) {
    console.warn('⚠️ Supabase initialization failed:', err.message);
  }
} else {
  console.log('ℹ️ Supabase credentials not set or invalid. Falling back to local CSV.');
}

/**
 * Data Provider: CSV
 */
const fetchCsvData = async () => {
  const dataFilePath = path.join(process.cwd(), 'data', 'sales-data.csv');
  if (!fs.existsSync(dataFilePath)) {
    throw new Error(`File not found at ${dataFilePath}`);
  }

  const csvContent = fs.readFileSync(dataFilePath, 'utf8');
  return new Promise((resolve, reject) => {
    Papa.parse(csvContent, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data),
      error: (error) => reject(error)
    });
  });
};

/**
 * Data Provider: Supabase
 */
const fetchSupabaseData = async () => {
  if (!supabase) {
    throw new Error('Supabase client not initialized. Check your .env file.');
  }

  const { data, error } = await supabase
    .from('sales_data')
    .select('*')
    .order('date', { ascending: true });

  if (error) throw error;
  return data;
};

// Main API Endpoint
app.get('/api/sales', async (req, res) => {
  const dataSource = process.env.DATA_SOURCE || 'csv';
  console.log(`📡 Fetching data from: ${dataSource.toUpperCase()}`);

  try {
    let data;
    if (dataSource === 'supabase') {
      data = await fetchSupabaseData();
    } else {
      data = await fetchCsvData();
    }
    res.json(data);
  } catch (error) {
    console.error("Data Fetch Error:", error);
    res.status(500).json({
      error: "Failed to fetch data",
      details: error.message,
      source: dataSource
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 API Server running at http://localhost:${PORT}`);
  console.log(`⚡ Mode: ${process.env.DATA_SOURCE || 'CSV (Default)'}`);
});
