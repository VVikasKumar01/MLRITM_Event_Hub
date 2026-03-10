// Backend/create-admin.js
const mongoose = require('mongoose');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/valorous2k26';

const AdminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

const Admin = mongoose.model('Admin', AdminSchema);

const args = process.argv.slice(2);
if (args.length !== 2) {
  console.log('Usage: node create-admin.js <username> <password>');
  process.exit(1);
}

const [username, password] = args;

mongoose.connect(MONGO_URI)
  .then(async () => {
    try {
      const existing = await Admin.findOne({ username });
      if (existing) {
        console.log(`Admin user '${username}' already exists. Updating password...`);
        existing.password = password;
        await existing.save();
        console.log('Password updated successfully.');
      } else {
        const newAdmin = new Admin({ username, password });
        await newAdmin.save();
        console.log(`Admin user '${username}' created successfully.`);
      }
    } catch (err) {
      console.error('Error creating admin:', err.message);
    } finally {
      mongoose.disconnect();
    }
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
