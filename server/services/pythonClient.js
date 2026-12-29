import { env } from '../config/env.js';

async function callPython(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs || 6000);
  try {
    const res = await fetch(`${env.PYTHON_SERVICE_URL}${path}`, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Service-Key': env.PYTHON_SERVICE_API_KEY,
        ...(options.headers || {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = data?.detail || `Python service returned HTTP ${res.status}`;
      const error = new Error(msg);
      error.status = res.status;
      throw error;
    }
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

export async function checkPythonHealth() {
  try {
    const data = await callPython('/health', { timeoutMs: 2500 });
    return { reachable: true, ...data };
  } catch (err) {
    return { reachable: false, error: err.message };
  }
}

export function enrichProductViaPython(payload) {
  return callPython('/api/v1/products/enrich', { method: 'POST', body: payload });
}

export function validateProductViaPython(payload) {
  return callPython('/api/v1/products/validate', { method: 'POST', body: payload });
}

export function classifyProductViaPython(payload) {
  return callPython('/api/v1/products/classify', { method: 'POST', body: payload });
}

export function processImageMetadataViaPython(payload) {
  return callPython('/api/v1/images/metadata', { method: 'POST', body: payload });
}
