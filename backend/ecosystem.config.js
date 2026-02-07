// PM2 Ecosystem Configuration for SPRMMS Backend
// Use this file to configure PM2 for production deployment
// Start with: pm2 start ecosystem.config.js

module.exports = {
  apps: [{
    name: 'sprmms-backend',
    script: './server.js',
    
    // Environment configuration
    env_production: {
      NODE_ENV: 'production',
      PORT: 7000
    },
    
    // Process management
    instances: 1,  // Single instance (or use 'max' for cluster mode)
    exec_mode: 'fork',  // Use 'cluster' for multiple instances
    
    // Auto-restart configuration
    autorestart: true,
    watch: false,  // Don't watch files in production
    max_memory_restart: '500M',  // Restart if memory exceeds 500MB
    
    // Logging
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    
    // Advanced features
    min_uptime: '10s',  // Min uptime before considering app stable
    max_restarts: 10,   // Max restarts within 1 minute before stopping
    restart_delay: 4000,  // Delay between restarts
    
    // Environment file
    env_file: './.env.production',
    
    // Graceful shutdown
    kill_timeout: 5000,  // Wait 5s before force killing
    wait_ready: true,
    listen_timeout: 10000,
    
    // Other options
    time: true,  // Enable time in logs
  }],
  
  // Deployment configuration (optional - for automated deployments)
  deploy: {
    production: {
      // SSH deployment configuration
      // user: 'node',
      // host: 'your-server-ip',
      // ref: 'origin/main',
      // repo: 'git@github.com:your-repo/sprmms.git',
      // path: '/var/www/sprmms',
      // 'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production'
    }
  }
};
