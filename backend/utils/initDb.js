const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

/**
 * Splits a MySQL script respecting DELIMITER directives (for procedures & triggers).
 */
function splitSqlStatements(sqlText) {
  const lines = sqlText.split(/\r?\n/);
  const statements = [];
  let delimiter = ';';
  let buffer = '';

  for (const rawLine of lines) {
    // Strip trailing SQL comment unless inside single quotes
    let inQuotes = false;
    let cleanLine = rawLine;
    for (let i = 0; i < rawLine.length - 1; i += 1) {
      if (rawLine[i] === "'" && rawLine[i - 1] !== '\\') inQuotes = !inQuotes;
      if (!inQuotes && rawLine[i] === '-' && rawLine[i + 1] === '-' && (i === 0 || /\s/.test(rawLine[i - 1]))) {
        cleanLine = rawLine.slice(0, i);
        break;
      }
    }

    const trimmed = cleanLine.trim();
    if (!trimmed) {
      continue;
    }

    const delimMatch = trimmed.match(/^DELIMITER\s+(.+)$/i);
    if (delimMatch) {
      if (buffer.trim()) {
        statements.push(buffer.trim());
        buffer = '';
      }
      delimiter = delimMatch[1].trim();
      continue;
    }

    buffer += cleanLine + '\n';

    if (delimiter === ';') {
      if (trimmed.endsWith(';')) {
        const stmt = buffer.trim().slice(0, -1).trim();
        if (stmt) statements.push(stmt);
        buffer = '';
      }
    } else if (trimmed.endsWith(delimiter)) {
      const idx = buffer.lastIndexOf(delimiter);
      const stmt = buffer.slice(0, idx).trim();
      if (stmt) statements.push(stmt);
      buffer = '';
    }
  }

  if (buffer.trim()) {
    statements.push(buffer.trim());
  }
  return statements;
}

async function runSqlFile(conn, filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const statements = splitSqlStatements(content);
  for (const stmt of statements) {
    if (/^USE\s+/i.test(stmt)) {
      const dbName = stmt.replace(/^USE\s+/i, '').replace(/[`";]/g, '').trim();
      await conn.changeUser({ database: dbName });
    } else {
      await conn.query(stmt);
    }
  }
}

async function initDatabase() {
  const dbDir = path.resolve(__dirname, '../../database');
  const files = [
    'schema.sql',
    'indexes.sql',
    'views.sql',
    'procedures.sql',
    'triggers.sql',
    'seed.sql'
  ];

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: false,
    ...(process.env.DB_SSL === 'true'
      ? { ssl: { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false' } }
      : {})
  });

  try {
    for (const file of files) {
      const fullPath = path.join(dbDir, file);
      console.log(`Executing ${file}...`);
      await runSqlFile(conn, fullPath);
    }
    console.log('SkyRoute MySQL database initialized and seeded successfully.');
  } finally {
    await conn.end();
  }
}

if (require.main === module) {
  initDatabase().catch((err) => {
    console.error('Database initialization failed:', err.message);
    process.exit(1);
  });
}

module.exports = { initDatabase, runSqlFile };
