require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || process.env.DATABASE_URL;

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    seedPresident();
  })
  .catch(err => console.error('MongoDB connect error:', err));

const userSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  email:      { type: String, required: true, unique: true },
  password:   { type: String, required: true },
  role:       { type: String, default: 'club_member' },
  status:     { type: String, default: 'active' },
  created_at: { type: Date, default: Date.now }
});

const videoSchema = new mongoose.Schema({
  title:         { type: String, required: true },
  description:   { type: String, default: '' },
  category:      { type: String, default: 'General' },
  thumbnail:     { type: String },
  video_path:    { type: String, required: true },
  uploaded_by:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  uploader_name: { type: String },
  views:         { type: Number, default: 0 },
  created_at:    { type: Date, default: Date.now }
});

const messageSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  email:      { type: String, required: true },
  subject:    { type: String },
  message:    { type: String, required: true },
  created_at: { type: Date, default: Date.now }
});

const feedbackSchema = new mongoose.Schema({
  video_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'Video', required: true },
  user_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  user_name:  { type: String, required: true },
  user_role:  { type: String, default: 'student' },
  rating:     { type: Number, default: 5 },
  comment:    { type: String, required: true },
  created_at: { type: Date, default: Date.now }
});

const eventSchema = new mongoose.Schema({
  title:        { type: String, required: true },
  description:  { type: String, required: true },
  image_path:   { type: String },
  rulebook_path:{ type: String },
  price:        { type: Number, default: 0 },
  currency:     { type: String, default: 'INR' },
  event_type:   { type: String, enum: ['free', 'paid'], default: 'free' },
  category:     { type: String, default: 'General' },
  event_date:   { type: Date },
  created_at:   { type: Date, default: Date.now }
});

const eventRegistrationSchema = new mongoose.Schema({
  event_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  event_title:{ type: String },
  name:       { type: String, required: true },
  email:      { type: String, required: true },
  phone:      { type: String, default: '' },
  notes:      { type: String, default: '' },
  payment_status: { type: String, enum: ['pending', 'paid', 'waived'], default: 'pending' },
  registered_at: { type: Date, default: Date.now }
});

const blogSchema = new mongoose.Schema({
  title:        { type: String, required: true },
  content:      { type: String, required: true },
  image_path:   { type: String },
  category:     { type: String, default: 'Latest Trends' },
  tags:         [{ type: String }],
  author:       { type: String, default: 'AiMSA Team' },
  featured:     { type: Boolean, default: false },
  publish_date: { type: Date, default: Date.now },
  created_at:   { type: Date, default: Date.now }
});


const User = mongoose.model('User', userSchema);
const Video = mongoose.model('Video', videoSchema);
const Message = mongoose.model('Message', messageSchema);
const Feedback = mongoose.model('Feedback', feedbackSchema);
const Event = mongoose.model('Event', eventSchema);
const EventRegistration = mongoose.model('EventRegistration', eventRegistrationSchema);
const Blog = mongoose.model('Blog', blogSchema);

async function seedPresident() {
  try {
    const existing = await User.findOne({ role: 'president' });
    if (!existing) {
      const hash = bcrypt.hashSync('AiMSA@President2024', 10);
      await User.create({
        name: 'AiMSA President',
        email: 'president@pccoepune.org',
        password: hash,
        role: 'president',
        status: 'active'
      });
      console.log('👑 Default president account seeded: president@pccoepune.org');
    } else {
      if (existing.email === 'president@aimsa.com') {
        existing.email = 'president@pccoepune.org';
        await existing.save();
        console.log('👑 Migrated president account to: president@pccoepune.org');
      } else {
        console.log('👑 President account already exists:', existing.email);
      }
    }
  } catch (err) {
    console.error('Failed to seed/migrate president:', err.message);
  }
}

module.exports = { User, Video, Message, Feedback, Event, EventRegistration, Blog, mongoose };
