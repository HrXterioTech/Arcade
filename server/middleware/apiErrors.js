export function apiNotFound(_request, response) {
  response.status(404).json({ error: 'API route not found.' });
}

export function errorHandler(error, _request, response, next) {
  if (response.headersSent) return next(error);

  const status = typeof error === 'object' && error !== null && 'status' in error
    && Number.isInteger(error.status) && error.status >= 400 && error.status < 600
    ? error.status
    : 500;

  if (status >= 500) console.error('API request failed:', error);
  const message = status < 500 && typeof error.message === 'string'
    ? error.message
    : 'The API could not complete the request.';
  response.status(status).json({ error: message });
}
