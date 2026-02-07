// Environment Configuration
// This file automatically loads the correct environment based on __DEV__ flag

import developmentConfig from './env.development';
import productionConfig from './env.production';

// __DEV__ is true in development, false in production builds
const ENV = __DEV__ ? developmentConfig : productionConfig;

export default ENV;

