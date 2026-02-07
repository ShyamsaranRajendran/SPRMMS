// Production Environment Configuration
// This file is used when building production APK

const ENV = {
  // Backend API Configuration
  // IMPORTANT: Replace with your actual production server URL
  API_BASE_URL: 'https://your-production-domain.com/api', // Change this!
  API_TIMEOUT: 30000,
  
  // Production mode settings
  DEV_MODE: false,
  ENABLE_LOGGING: false,
};

export default ENV;
