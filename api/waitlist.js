import { readFile, writeFile } from 'fs/promises';
import { join } from 'path';

const DB_PATH = join('/tmp', 'waitlist.json');

async function loadEntries() {
  try {
    const data = await readFile(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function saveEntries(entries) {
  await writeFile(DB_PATH, JSON.stringify(entries, null, 2));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, methods } = req.body || {};

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Valid email required' });
  }

  const entries = await loadEntries();

  if (entries.some(e => e.email === email)) {
    return res.status(200).json({ message: 'Already on the list!' });
  }

  entries.push({
    email,
    methods: methods || [],
    joinedAt: new Date().toISOString(),
  });

  await saveEntries(entries);

  return res.status(200).json({
    message: 'Welcome to the waitlist!',
    position: entries.length,
  });
}
