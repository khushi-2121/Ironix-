const stripHazardousKeys = (value) => {
  if (Array.isArray(value)) {
    return value.map(stripHazardousKeys);
  }
  if (typeof value === 'string') {
    // Strip null bytes and invisible control chars while preserving newlines/tabs and tech symbols (C++, C#, .NET)
    return value.replace(/\0/g, '').replace(/[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = stripHazardousKeys(value[key]);
    }
    return clean;
  }
  return value;
};

const sanitizeRequest = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = stripHazardousKeys(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = stripHazardousKeys(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = stripHazardousKeys(req.params);
  }
  next();
};

module.exports = sanitizeRequest;
