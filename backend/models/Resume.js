import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  linkedin: String,
  github: String,
  
  
  education: [{
    degree: String,
    school: String,
    year: String
  }],
  
  summary: String,
  
  experience: [{
    company: String,
    role: String,
    duration: String,
    description: String
  }],
  
  skills: [String],
  
  projects: [{
    title: String,
    description: String,
    link: String
  }]
}, { timestamps: true });

const Resume = mongoose.model('Resume', resumeSchema);
export default Resume;