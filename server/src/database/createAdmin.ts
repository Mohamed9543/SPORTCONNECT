import { connectDatabase, disconnectDatabase } from '../config/database';
import { User } from '../models/User';
import { logger } from '../utils/logger';

async function run() {
  await connectDatabase();

  const email = 'admin@gmail.com';
  const password = 'Admin1234!';

  let user = await User.findOne({ email });
  if (user) {
    user.password = password;
    user.role = 'ADMIN';
    user.isSuspended = false;
    await user.save();
    logger.info(`Updated existing user ${email} to ADMIN with the new password.`);
  } else {
    user = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email,
      password,
      role: 'ADMIN',
      city: 'Tunis',
    });
    logger.info(`Created new ADMIN user ${email}.`);
  }

  await disconnectDatabase();
  process.exit(0);
}

run().catch((err) => {
  logger.error('createAdmin failed', err);
  process.exit(1);
});
