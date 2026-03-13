import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';



// ←←← APNI STRIPE PUBLISHABLE KEY YAHAN DAAL DO
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISH_KEY);

function App() {
  const [selectedTemplate, setSelectedTemplate] = useState('modern');
  const [unlockedTemplates, setUnlockedTemplates] = useState(['modern']);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedForPayment, setSelectedForPayment] = useState(null);

  const [resumeData, setResumeData] = useState({
    name: '',
    email: '',
    phone: '',
    linkedin: '',
    github: '',
    summary: '',
    education: [{ degree: '', school: '', year: '' }],
    experience: [{ company: '', role: '', duration: '', description: '' }],
    skills: [''],
    projects: [{ title: '', description: '', link: '' }]
  });

  // Load unlocked templates from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('unlockedTemplates');
    if (saved) setUnlockedTemplates(JSON.parse(saved));
  }, []);

  const saveUnlock = (newList) => {
    setUnlockedTemplates(newList);
    localStorage.setItem('unlockedTemplates', JSON.stringify(newList));
  };

  const handleChange = (e, index, section) => {
    const { name, value } = e.target;
    if (section === 'skills') {
      const newSkills = [...resumeData.skills];
      newSkills[index] = value;
      setResumeData({ ...resumeData, skills: newSkills });
    } else if (section) {
      const newArr = [...resumeData[section]];
      newArr[index][name] = value;
      setResumeData({ ...resumeData, [section]: newArr });
    } else {
      setResumeData({ ...resumeData, [name]: value });
    }
  };

  const addField = (section) => {
    const temp = {
      education: { degree: '', school: '', year: '' },
      experience: { company: '', role: '', duration: '', description: '' },
      projects: { title: '', description: '', link: '' },
      skills: ''
    };
    setResumeData({ ...resumeData, [section]: [...resumeData[section], temp[section]] });
  };

  const handleDownload = async () => {
    const selected = templates.find(t => t.id === selectedTemplate);
    if (selected.price > 0 && !unlockedTemplates.includes(selected.id)) {
      setSelectedForPayment(selected);
      setShowPaymentModal(true);
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/resume/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...resumeData, template: selectedTemplate })
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${resumeData.name || 'Resume'}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('PDF Download Error');
    }
  };

  const handleSubmit = async () => {
    try {
      await fetch('http://localhost:3000/api/resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resumeData)
      });
      alert('✅ Saved in Database!');
    } catch (err) {
      alert('Save failed!');
    }
  };

  const templates = [
    { id: 'modern', name: 'Modern', price: 0 },
    { id: 'classic', name: 'Classic ATS', price: 99 },
    { id: 'creative', name: 'Creative', price: 149 }
  ];

  const renderPreview = () => {
    const commonHeader = (
      <div className="text-center mb-10">
        <h1 className="text-5xl font-bold">{resumeData.name || "YOUR NAME"}</h1>
        <p className="text-gray-600 mt-2">
          {resumeData.email} | {resumeData.phone}
          {resumeData.linkedin && ` | ${resumeData.linkedin}`}
          {resumeData.github && ` | ${resumeData.github}`}
        </p>
        {resumeData.summary && <p className="mt-4 italic text-gray-700">"{resumeData.summary}"</p>}
      </div>
    );

    const projectsSection = (
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4 text-center">Projects (Portfolio)</h2>
        {resumeData.projects.map((proj, i) => proj.title && (
          <div key={i} className="mb-6 p-5 bg-slate-50 rounded-2xl border">
            <h3 className="font-bold text-lg">{proj.title}</h3>
            <p className="text-gray-700 mt-2">{proj.description}</p>
            {proj.link && <p className="text-indigo-600 mt-2">🔗 <a href={proj.link} target="_blank" rel="noopener noreferrer">{proj.link}</a></p>}
          </div>
        ))}
      </div>
    );

    if (selectedTemplate === 'classic') {
      return (
        <div className="p-10 bg-white border border-gray-400">
          {commonHeader}
          <div className="flex gap-10">
            <div className="w-1/3">
              <h2 className="text-lg font-bold mb-4">Skills</h2>
              <ul className="list-disc pl-5 space-y-1">
                {resumeData.skills.map((s, i) => s && <li key={i}>{s}</li>)}
              </ul>
            </div>
            <div className="w-2/3">
              <h2 className="text-lg font-bold mb-4">Experience</h2>
              {resumeData.experience.map((exp, i) => exp.company && (
                <div key={i} className="mb-6">
                  <h3 className="font-bold">{exp.role} - {exp.company}</h3>
                  <p className="text-sm text-gray-600">{exp.duration}</p>
                  <p>{exp.description}</p>
                </div>
              ))}
              {projectsSection}
            </div>
          </div>
        </div>
      );
    }

    if (selectedTemplate === 'creative') {
      return (
        <div className="p-10 bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl border-4 border-purple-400">
          {commonHeader}
          <div className="grid grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <h2 className="text-xl font-bold text-purple-700 mb-4">Skills</h2>
              <div className="flex flex-wrap gap-3">
                {resumeData.skills.map((s, i) => s && (
                  <span key={i} className="bg-purple-100 text-purple-800 px-4 py-2 rounded-full text-sm font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <h2 className="text-xl font-bold text-purple-700 mb-4">Experience</h2>
              {resumeData.experience.map((exp, i) => exp.company && (
                <div key={i} className="mb-6">
                  <h3 className="font-bold text-lg">{exp.role}</h3>
                  <p className="text-purple-600">{exp.company} • {exp.duration}</p>
                  <p className="text-gray-700">{exp.description}</p>
                </div>
              ))}
            </div>
          </div>
          {projectsSection}
        </div>
      );
    }

    // Modern
    return (
      <div className="p-10 bg-white border border-indigo-300 rounded-2xl">
        {commonHeader}
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-4">
            <h2 className="text-lg font-bold text-indigo-700 mb-4">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {resumeData.skills.map((s, i) => s && <span key={i} className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm">{s}</span>)}
            </div>
          </div>
          <div className="col-span-8">
            <h2 className="text-lg font-bold text-indigo-700 mb-4">Experience</h2>
            {resumeData.experience.map((exp, i) => exp.company && (
              <div key={i} className="mb-6">
                <h3 className="font-bold">{exp.role} - {exp.company}</h3>
                <p className="text-sm text-gray-600">{exp.duration}</p>
                <p>{exp.description}</p>
              </div>
            ))}
            {projectsSection}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans">
      <div className="max-w-[1600px] mx-auto">

        {/* Template Selector */}
        <div className="flex justify-center gap-6 mb-12 flex-wrap">
          {templates.map(t => {
            const unlocked = unlockedTemplates.includes(t.id);
            return (
              <button
                key={t.id}
                onClick={() => setSelectedTemplate(t.id)}
                className={`px-8 py-4 rounded-xl font-bold text-lg transition-all ${
                  selectedTemplate === t.id 
                    ? 'bg-indigo-600 text-white shadow-lg scale-105' 
                    : unlocked
                    ? 'bg-white border-2 border-gray-300 hover:border-indigo-400'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed border-2 border-gray-300'
                }`}
              >
                {t.name}
                {t.price > 0 && <span className="ml-2 text-sm opacity-80">₹{t.price}{!unlocked && ' 🔒'}</span>}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* LEFT FORM */}
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-200">
            <h2 className="text-2xl font-bold mb-8 border-l-4 border-indigo-600 pl-4">Apna Data Bhare</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <input className="border-2 p-4 rounded-2xl focus:border-indigo-500" placeholder="Full Name" name="name" value={resumeData.name} onChange={handleChange} />
              <input className="border-2 p-4 rounded-2xl focus:border-indigo-500" placeholder="Email" name="email" value={resumeData.email} onChange={handleChange} />
              <input className="border-2 p-4 rounded-2xl focus:border-indigo-500" placeholder="Phone" name="phone" value={resumeData.phone} onChange={handleChange} />
              <input className="border-2 p-4 rounded-2xl focus:border-indigo-500" placeholder="LinkedIn" name="linkedin" value={resumeData.linkedin} onChange={handleChange} />
              <input className="border-2 p-4 rounded-2xl focus:border-indigo-500" placeholder="GitHub" name="github" value={resumeData.github} onChange={handleChange} />
              <textarea className="col-span-2 border-2 p-4 rounded-2xl h-28" placeholder="Executive Summary" name="summary" value={resumeData.summary} onChange={handleChange} />
            </div>

            <div className="mb-8">
              <div className="flex justify-between mb-3">
                <h3 className="font-bold">Skills</h3>
                <button onClick={() => addField('skills')} className="text-indigo-600 font-bold">+ ADD</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {resumeData.skills.map((s, i) => (
                  <input key={i} className="border-2 p-3 rounded-xl w-32" value={s} onChange={(e) => handleChange(e, i, 'skills')} />
                ))}
              </div>
            </div>

            <div className="mb-8">
              <div className="flex justify-between mb-3">
                <h3 className="font-bold">Work Experience</h3>
                <button onClick={() => addField('experience')} className="text-indigo-600 font-bold">+ ADD</button>
              </div>
              {resumeData.experience.map((exp, i) => (
                <div key={i} className="p-5 bg-slate-50 rounded-2xl border mb-4 space-y-3">
                  <input className="w-full border p-3 rounded-xl" placeholder="Company" name="company" value={exp.company} onChange={(e) => handleChange(e, i, 'experience')} />
                  <input className="w-full border p-3 rounded-xl" placeholder="Role" name="role" value={exp.role} onChange={(e) => handleChange(e, i, 'experience')} />
                  <input className="w-full border p-3 rounded-xl" placeholder="Duration" name="duration" value={exp.duration} onChange={(e) => handleChange(e, i, 'experience')} />
                  <textarea className="w-full border p-3 rounded-xl h-24" placeholder="Description" name="description" value={exp.description} onChange={(e) => handleChange(e, i, 'experience')} />
                </div>
              ))}
            </div>

            <div className="mb-8">
              <div className="flex justify-between mb-3">
                <h3 className="font-bold">Projects (Portfolio)</h3>
                <button onClick={() => addField('projects')} className="text-indigo-600 font-bold">+ ADD</button>
              </div>
              {resumeData.projects.map((proj, i) => (
                <div key={i} className="p-5 bg-slate-50 rounded-2xl border mb-4 space-y-3">
                  <input className="w-full border p-3 rounded-xl" placeholder="Project Title" name="title" value={proj.title} onChange={(e) => handleChange(e, i, 'projects')} />
                  <textarea className="w-full border p-3 rounded-xl h-20" placeholder="Description" name="description" value={proj.description} onChange={(e) => handleChange(e, i, 'projects')} />
                  <input className="w-full border p-3 rounded-xl" placeholder="Live Link" name="link" value={proj.link} onChange={(e) => handleChange(e, i, 'projects')} />
                </div>
              ))}
            </div>

            <button onClick={handleSubmit} className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-bold text-lg">SAVE TO DATABASE</button>
          </div>

          {/* RIGHT PREVIEW */}
          <div className="relative bg-white p-8 rounded-2xl shadow-2xl">
            <h2 className="text-xl font-bold mb-6 text-center">Live Preview • {selectedTemplate.toUpperCase()}</h2>
            {renderPreview()}

            <button 
              onClick={handleDownload}
              className="mt-8 w-full bg-indigo-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2"
            >
              📥 Download PDF
              {selectedTemplate !== 'modern' && !unlockedTemplates.includes(selectedTemplate) && (
                <span className="ml-2 text-sm">🔒 ₹{templates.find(t => t.id === selectedTemplate).price}</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Stripe Payment Modal */}
      {showPaymentModal && selectedForPayment && (
        <Elements stripe={stripePromise}>
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-8 rounded-3xl max-w-md w-full">
              <h3 className="text-2xl font-bold mb-6 text-center">Unlock {selectedForPayment.name}</h3>
              <StripePaymentForm 
                amount={selectedForPayment.price} 
                templateName={selectedForPayment.name}
                onSuccess={() => {
                  const newList = [...unlockedTemplates, selectedForPayment.id];
                  saveUnlock(newList);
                  setShowPaymentModal(false);
                  setSelectedForPayment(null);
                  alert('Payment Successful! Template Unlocked ✅');
                }}
              />
              <button onClick={() => setShowPaymentModal(false)} className="mt-4 text-gray-500 hover:text-gray-700 w-full">
                Cancel
              </button>
            </div>
          </div>
        </Elements>
      )}
    </div>
  );
}

// Stripe Payment Form Component
function StripePaymentForm({ amount, templateName, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);

    const { error, paymentMethod } = await stripe.createPaymentMethod({
      type: 'card',
      card: elements.getElement(CardElement),
    });

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    alert(`Payment of ₹${amount} successful for ${templateName}!`);
    onSuccess();
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border p-4 rounded-xl bg-gray-50">
        <CardElement />
      </div>
      <button 
        type="submit" 
        disabled={loading || !stripe}
        className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg disabled:bg-gray-400"
      >
        {loading ? 'Processing...' : `Pay ₹${amount} Now`}
      </button>
    </form>
  );
}

export default App;