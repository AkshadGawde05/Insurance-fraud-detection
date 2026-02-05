/**
 * Extract client IP address from request
 * Handles various proxy scenarios
 */
function getClientIp(req) {
  // Check for IP from various headers
  const ipHeaders = [
    'x-forwarded-for',      // Standard header used by proxies
    'x-client-ip',
    'x-real-ip',
    'cf-connecting-ip',     // Cloudflare
    'true-client-ip',       // Cloudflare
    'fastly-client-ip',     // Fastly
  ];

  // Check custom headers first
  for (const header of ipHeaders) {
    const ip = req.headers[header];
    if (ip) {
      // x-forwarded-for can contain multiple IPs, get the first one
      return ip.split(',')[0].trim();
    }
  }

  // Fall back to connection IP
  return (
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    req.connection?.socket?.remoteAddress ||
    'Unknown'
  );
}

module.exports = {
  getClientIp,
};
