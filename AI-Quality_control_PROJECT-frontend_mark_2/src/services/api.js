//const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
// This tells the app: "Use the Netlify variable if it exists, otherwise use this default"
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://luxurious-fiction-backroom.ngrok-free.dev/api/v1';;
/**
 * Handle API responses globally
 */
const handleResponse = async (response) => {
  if (!response.ok) {
    let errorMessage = 'An error occurred';
    try {
      const clone = response.clone();
      const errorData = await clone.json();
      errorMessage = errorData.detail || errorData.message || errorMessage;
      if (Array.isArray(errorMessage)) errorMessage = errorMessage.map(e => e.msg || JSON.stringify(e)).join(', ');
    } catch {
      errorMessage = await response.text();
    }
    throw new Error(errorMessage);
  }
  return response.json();
};

/**
 * Submit Coax Before map job (stamps title box, no ML)
 * POST /jobs/coax-before
 * FormData fields: before_pdf, survey_image?, prism_id, map_type, node_name, instance, dpi
 */
export const submitCoaxBeforeJob = async (formData) => {
  const response = await fetch(`${API_BASE_URL}/jobs/coax-before`, {
    method: 'POST',
    headers: { 'ngrok-skip-browser-warning': 'true', 'Bypass-Tunnel-Reminder': 'true' },
    body: formData,
  });
  return handleResponse(response);
};

/**
 * Submit Coax analysis job (Before & After) — main ML pipeline
 * POST /jobs
 */
export const submitJob = async (formData) => {
  const response = await fetch(`${API_BASE_URL}/jobs`, {
    method: 'POST',
    headers: { 'ngrok-skip-browser-warning': 'true', 'Bypass-Tunnel-Reminder': 'true' },
    body: formData,
  });
  return handleResponse(response);
};

/**
 * Submit Fiber Overview map job (AI detection + connectivity)
 * POST /jobs/fiber-overview
 */
export const submitFiberOverviewJob = async (formData) => {
  const response = await fetch(`${API_BASE_URL}/jobs/fiber-overview`, {
    method: 'POST',
    headers: { 'ngrok-skip-browser-warning': 'true', 'Bypass-Tunnel-Reminder': 'true' },
    body: formData,
  });
  return handleResponse(response);
};

/**
 * Submit Fiber Overview BEFORE map job (stamps title box, no ML)
 * POST /jobs/fiber-overview-before
 */
export const submitFiberBeforeJob = async (formData) => {
  const response = await fetch(`${API_BASE_URL}/jobs/fiber-overview-before`, {
    method: 'POST',
    headers: { 'ngrok-skip-browser-warning': 'true', 'Bypass-Tunnel-Reminder': 'true' },
    body: formData,
  });
  return handleResponse(response);
};

/**
 * Submit Fiber AFTER map job (ML analysis with YOLO)
 * POST /jobs/fiber-after
 */
export const submitFiberAfterJob = async (formData) => {
  const response = await fetch(`${API_BASE_URL}/jobs/fiber-after`, {
    method: 'POST',
    headers: { 'ngrok-skip-browser-warning': 'true', 'Bypass-Tunnel-Reminder': 'true' },
    body: formData,
  });
  return handleResponse(response);
};

/**
 * Poll job status
 * GET /jobs/{job_id}  (requires X-Job-Token header)
 */
export const getJobStatus = async (jobId, token) => {
  const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
    method: 'GET',
    headers: {
      'X-Job-Token': token,
      'ngrok-skip-browser-warning': 'true',
      'Bypass-Tunnel-Reminder': 'true'
    },
  });
  return handleResponse(response);
};

/**
 * Get job result callouts & report URL
 * GET /jobs/{job_id}/result  (requires X-Job-Token header)
 */
export const getJobResult = async (jobId, token) => {
  const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/result`, {
    method: 'GET',
    headers: {
      'X-Job-Token': token,
      'ngrok-skip-browser-warning': 'true',
      'Bypass-Tunnel-Reminder': 'true'
    },
  });
  return handleResponse(response);
};

/**
 * Download the annotated output PDF as a Blob.
 * GET /jobs/{job_id}/download  (requires X-Job-Token header)
 *
 * Returns the raw Response so the caller can call .blob() on it.
 * Throws an Error if the request fails.
 */
export const downloadJobFile = async (jobId, token) => {
  const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/download`, {
    method: 'GET',
    headers: {
      'X-Job-Token': token,
      'ngrok-skip-browser-warning': 'true',
      'Bypass-Tunnel-Reminder': 'true'
    },
  });
  if (!response.ok) {
    let msg = 'Download failed';
    try { const d = await response.json(); msg = d.detail || msg; } catch { }
    throw new Error(msg);
  }
  return response; // caller does: const blob = await response.blob()
};

/**
 * Helper — fetch blob and trigger browser download.
 * @param {string} jobId
 * @param {string} token
 * @param {string} [filename]
 */
export const triggerDownload = async (jobId, token, filename) => {
  const response = await downloadJobFile(jobId, token);
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename || `telecom_report_${jobId.slice(0, 8)}.pdf`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    try {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch { }
  }, 10000); // Give browser 10 whole seconds to start saving
};

/**
 * Perform an interactive action on a paused job
 * POST /jobs/{job_id}/action
 */
export const postJobAction = async (jobId, token, action, overrides = null) => {
  const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/action`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Job-Token': token,
      'ngrok-skip-browser-warning': 'true',
      'Bypass-Tunnel-Reminder': 'true'
    },
    body: JSON.stringify({ action, overrides }),
  });
  return handleResponse(response);
};
