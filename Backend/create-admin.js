// Backend/create-admin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dns = require('dns');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {}

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/valorous2k26';

const AdminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, default: 'admin' }
});

const Admin = mongoose.model('Admin', AdminSchema);

const args = process.argv.slice(2);
if (args.length !== 2) {
  console.log('Usage: node create-admin.js <username> <password>');
  process.exit(1);
}

const [rawUser, rawPass] = args;
const username = rawUser.toLowerCase().trim();

mongoose.connect(MONGO_URI)
  .then(async () => {
    try {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(rawPass, salt);

      const existing = await Admin.findOne({ username });
      if (existing) {
        console.log(`Admin user '${username}' exists. Updating with encrypted bcrypt password...`);
        existing.password = hashedPassword;
        await existing.save();
        console.log('✅ Admin password updated and encrypted successfully.');
      } else {
        const newAdmin = new Admin({ username, password: hashedPassword, role: 'admin' });
        await newAdmin.save();
        console.log(`✅ Admin user '${username}' created with encrypted bcrypt credentials.`);
      }
    } catch (err) {
      console.error('Error creating admin:', err.message);
    } finally {
      await mongoose.disconnect();
    }
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
