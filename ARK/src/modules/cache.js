const NodeCache = require('node-cache');

class CacheManager {
  constructor() {
    this.cache = new NodeCache({
      stdTTL: 600, // 10 minutes default
      checkperiod: 120
    });
  }

  // Cache frequent queries
  async getCachedOrFetch(key, fetchFunction, ttl = 600) {
    let value = this.cache.get(key);
    
    if (value == undefined) {
      value = await fetchFunction();
      this.cache.set(key, value, ttl);
    }
    
    return value;
  }

  // Cache user sessions
  cacheUserSession(userId, sessionData) {
    this.cache.set(`session_${userId}`, sessionData, 3600); // 1 hour
  }

  // Cache API responses
  cacheAPIResponse(endpoint, params, data) {
    const key = `api_${endpoint}_${JSON.stringify(params)}`;
    this.cache.set(key, data, 300); // 5 minutes
  }

  // Clear user-specific cache
  clearUserCache(userId) {
    const keys = this.cache.keys();
    keys.forEach(key => {
      if (key.startsWith(`user_${userId}`) || key.startsWith(`session_${userId}`)) {
        this.cache.del(key);
      }
    });
  }
}

module.exports = CacheManager;