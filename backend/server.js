import express from 'express';
import cors from 'cors';
import connectDB from './db.js';
import Resume from './models/Resume.js';
import html_to_pdf from 'html-pdf-node';
import stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

const stripeInstance = stripe(process.env.STRIPE_SECRET_KEY);

const app = express();
const port = process.env.PORT || 3000;

app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());

connectDB()
  .then(() => app.listen(port, () => console.log(`✅ Server running at http://localhost:${port}`)))
  .catch((err) => console.error('❌ DB Fail:', err.message));

app.post('/api/resume', async (req, res) => {
  try {
    const newResume = new Resume(req.body);
    await newResume.save();
    res.json({ message: 'Data saved!', data: newResume });
  } catch (error) { res.status(500).json({ message: 'Error' }); }
});

app.post('/api/resume/download', async (req, res) => {
  const data = req.body;
  const template = data.template || 'modern';

  let htmlContent = '';

  if (template === 'classic') {
    htmlContent = `
      <html><head><style>
        body { font-family: Arial; margin: 40px; color: #000; font-size: 12px; line-height: 1.5; }
        h1 { text-align: center; font-size: 28px; margin-bottom: 8px; }
        .contact { text-align: center; font-size: 11px; color: #333; margin-bottom: 25px; }
        .summary { text-align: center; font-style: italic; margin: 20px 0 30px; color: #444; }
        .section { font-weight: bold; border-bottom: 1px solid #000; padding-bottom: 5px; margin-top: 30px; }
        .left { width: 35%; float: left; }
        .right { width: 60%; float: right; }
      </style></head><body>
        <h1>${data.name || 'YOUR NAME'}</h1>
        <div class="contact">
          ${data.email || ''} | ${data.phone || ''} 
          ${data.linkedin ? `| ${data.linkedin}` : ''} 
          ${data.github ? `| ${data.github}` : ''}
        </div>
        ${data.summary ? `<p class="summary">${data.summary}</p>` : ''}
        <div class="section">SKILLS</div>
        <div class="left">${data.skills.map(s => `<div>${s}</div>`).join('')}</div>
        <div class="right">
          <div class="section">PROFESSIONAL EXPERIENCE</div>
          ${data.experience.map(exp => `
            <div style="margin-bottom:18px;">
              <b>${exp.role || ''} — ${exp.company || ''}</b><br>
              <small>${exp.duration || ''}</small><br>
              <p>${exp.description || ''}</p>
            </div>
          `).join('')}
          <div class="section">PROJECTS (PORTFOLIO)</div>
          ${data.projects.map(p => `
            <div style="margin-bottom:15px;">
              <b>${p.title || ''}</b><br>
              <p>${p.description || ''}</p>
              ${p.link ? `<a href="${p.link}" style="color:#0066cc;">${p.link}</a>` : ''}
            </div>
          `).join('')}
        </div>
      </body></html>`;
  } 
  else if (template === 'creative') {
    htmlContent = `
      <html><head><style>
        body { font-family: 'Segoe UI'; margin:0; padding:40px; background:linear-gradient(#f3e8ff, #fce7f3); }
        .container { background:white; padding:40px; border-radius:20px; box-shadow:0 10px 30px rgba(0,0,0,0.1); }
        h1 { color:#7c3aed; text-align:center; font-size:48px; }
        .contact { text-align:center; color:#6b21a8; margin-bottom:20px; }
        .summary { text-align:center; font-style:italic; color:#4c1d95; margin:25px 0; font-size:17px; }
        .skill { background:#e9d5ff; color:#6b21a8; padding:8px 16px; border-radius:30px; margin:5px; display:inline-block; }
      </style></head><body>
        <div class="container">
          <h1>${data.name || 'YOUR NAME'}</h1>
          <div class="contact">
            ${data.email || ''} • ${data.phone || ''} 
            ${data.linkedin ? `• ${data.linkedin}` : ''} 
            ${data.github ? `• ${data.github}` : ''}
          </div>
          ${data.summary ? `<p class="summary">${data.summary}</p>` : ''}
          <div style="text-align:center; margin:30px 0;">
            ${data.skills.map(s => `<span class="skill">${s}</span>`).join('')}
          </div>
          <h2 style="color:#7c3aed; text-align:center; margin-top:40px;">PROFESSIONAL EXPERIENCE</h2>
          ${data.experience.map(exp => `
            <div style="margin:20px 0; padding:15px; background:#f3e8ff; border-radius:12px;">
              <b style="color:#581c87;">${exp.role || ''} — ${exp.company || ''}</b><br>
              <small>${exp.duration || ''}</small><br>
              <p>${exp.description || ''}</p>
            </div>
          `).join('')}
          <h2 style="color:#7c3aed; text-align:center; margin-top:40px;">PROJECTS (PORTFOLIO)</h2>
          ${data.projects.map(p => `
            <div style="margin:20px 0; padding:15px; background:#f3e8ff; border-radius:12px;">
              <b>${p.title || ''}</b><br>
              <p>${p.description || ''}</p>
              ${p.link ? `<a href="${p.link}" style="color:#7c3aed;">${p.link}</a>` : ''}
            </div>
          `).join('')}
        </div>
      </body></html>`;
  } 
  else {
    // Modern (default)
    htmlContent = `
      <html><head><style>
        body { font-family: 'Segoe UI'; margin:0; padding:40px; background:#f8fafc; }
        .container { background:white; padding:40px; border-radius:16px; box-shadow:0 10px 30px rgba(0,0,0,0.05); }
        h1 { color:#4f46e5; text-align:center; font-size:42px; }
        .contact { text-align:center; color:#64748b; margin-bottom:30px; }
        .summary { text-align:center; font-style:italic; color:#475569; margin:20px 0; }
        .skill { background:#e0e7ff; color:#4f46e5; padding:6px 14px; border-radius:20px; margin:4px; display:inline-block; }
      </style></head><body>
        <div class="container">
          <h1>${data.name || 'YOUR NAME'}</h1>
          <div class="contact">
            ${data.email || ''} | ${data.phone || ''} 
            ${data.linkedin ? `| ${data.linkedin}` : ''} 
            ${data.github ? `| ${data.github}` : ''}
          </div>
          ${data.summary ? `<p class="summary">${data.summary}</p>` : ''}
          <div style="text-align:center; margin:30px 0;">
            ${data.skills.map(s => `<span class="skill">${s}</span>`).join('')}
          </div>
          <h2 style="color:#4f46e5; text-align:center; margin-top:40px;">PROFESSIONAL EXPERIENCE</h2>
          ${data.experience.map(exp => `
            <div style="margin:20px 0; padding:15px; background:#f0f9ff; border-radius:10px;">
              <b>${exp.role || ''} — ${exp.company || ''}</b><br>
              <small>${exp.duration || ''}</small><br>
              <p>${exp.description || ''}</p>
            </div>
          `).join('')}
          <h2 style="color:#4f46e5; text-align:center; margin-top:40px;">PROJECTS (PORTFOLIO)</h2>
          ${data.projects.map(p => `
            <div style="margin:20px 0; padding:15px; background:#f0f9ff; border-radius:10px;">
              <b>${p.title || ''}</b><br>
              <p>${p.description || ''}</p>
              ${p.link ? `<a href="${p.link}" style="color:#4f46e5;">${p.link}</a>` : ''}
            </div>
          `).join('')}
        </div>
      </body></html>`;
  }

  try {
    const pdfBuffer = await html_to_pdf.generatePdf({ content: htmlContent }, { format: 'A4' });
    res.contentType('application/pdf');
    res.send(pdfBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).send('PDF generation failed');
  }
});

app.post('/api/create-payment-intent', async (req, res) => {
  const { amount, templateId } = req.body;

  try {
    const paymentIntent = await stripeInstance.paymentIntents.create({
      amount: amount * 100, // paise mein
      currency: 'inr',      
      metadata: { templateId }
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/confirm-payment', async (req, res) => {
  const { paymentIntentId, templateId } = req.body;
  try {
    const paymentIntent = await stripeInstance.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status === 'succeeded') {
      // Unlock kar do (real app mein userId ke saath save karna)
      res.json({ success: true, templateId });
    } else {
      res.json({ success: false });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});