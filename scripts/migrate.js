const { execSync } = require('child_process');

try {
  console.log('Running database migrations...');
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
  console.log('Database migrations completed successfully!');
} catch (error) {
  console.error('Database migration failed:', error.message);
  process.exit(1);
}