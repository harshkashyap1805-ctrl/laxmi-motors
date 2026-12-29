import { getDbMode } from '../config/db.js';
import { checkPythonHealth } from '../services/pythonClient.js';

export async function getHealth(_req, res) {
  const python = await checkPythonHealth();
  res.json({
    status: 'ok',
    service: 'laxmi-motors-api',
    database: getDbMode(),
    pythonService: python,
    timestamp: new Date().toISOString(),
  });
}
