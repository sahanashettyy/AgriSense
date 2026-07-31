/**
 * Consistent JSON envelope helpers for frontend integration.
 */

function success(res, data, meta = {}, status = 200) {
  return res.status(status).json({
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta,
    },
  });
}

function fail(res, message, status = 400, details = null) {
  return res.status(status).json({
    success: false,
    error: {
      message,
      ...(details ? { details } : {}),
    },
    meta: {
      timestamp: new Date().toISOString(),
    },
  });
}

module.exports = { success, fail };
