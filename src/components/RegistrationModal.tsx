import React, { useState, useEffect } from 'react';
import { X, Ticket, CheckCircle2, Sparkles, Printer, ShieldCheck, User, Mail, Phone } from 'lucide-react';
import confetti from 'canvas-confetti';
import { SYNC_DATA } from '../data/syncData';
import { oceanAudio } from '../utils/audioSynth';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedEventId?: string;
}

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  onClose,
  preselectedEventId,
}) => {
  const [step, setStep] = useState<'form' | 'pass'>('form');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    college: 'College of Engineering Guindy (CEG)',
    otherCollege: '',
    department: 'Computer Science and Engineering',
    year: '3rd Year',
    rollNo: '',
  });

  const [selectedEvents, setSelectedEvents] = useState<string[]>(
    preselectedEventId ? [preselectedEventId] : ['code-odyssey']
  );
  const [selectedWorkshops, setSelectedWorkshops] = useState<string[]>([]);
  const [generatedPassId, setGeneratedPassId] = useState('');

  useEffect(() => {
    if (preselectedEventId && !selectedEvents.includes(preselectedEventId)) {
      setSelectedEvents((prev) => [...prev, preselectedEventId]);
    }
  }, [preselectedEventId]);

  if (!isOpen) return null;

  const handleEventToggle = (id: string) => {
    setSelectedEvents((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleWorkshopToggle = (id: string) => {
    setSelectedWorkshops((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.phone) {
      alert('Please fill in your name, email, and phone number.');
      return;
    }

    // Generate unique subaquatic pass ID
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const passId = `SYNC-2026-ABYSS-${randomNum}`;
    setGeneratedPassId(passId);

    // Audio sonar ping & Confetti
    oceanAudio.playSonarPing();
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#00f0ff', '#38bdf8', '#2dd4bf', '#a855f7'],
    });

    setStep('pass');
  };

  const handlePrintPass = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-inter">
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto aquatic-card rounded-3xl p-6 sm:p-8 border border-cyan-500/40 shadow-[0_0_60px_rgba(0,240,255,0.3)] text-slate-100">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-slate-300 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {step === 'form' ? (
          <div>
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-2xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400">
                <Ticket className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-cyan-300 uppercase tracking-widest block">
                  CSEA CEG ANNA UNIVERSITY
                </span>
                <h3 className="font-syne text-2xl font-extrabold text-white">
                  SUBAQUATIC PASS REGISTRATION
                </h3>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono text-cyan-300 block mb-1">
                    FULL NAME *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Varshini K"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full pl-10 pr-3 py-2.5 bg-cyan-950/40 border border-cyan-500/30 rounded-xl text-xs font-mono text-cyan-100 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono text-cyan-300 block mb-1">
                    EMAIL ADDRESS *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400" />
                    <input
                      type="email"
                      required
                      placeholder="varshini@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-10 pr-3 py-2.5 bg-cyan-950/40 border border-cyan-500/30 rounded-xl text-xs font-mono text-cyan-100 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono text-cyan-300 block mb-1">
                    PHONE NUMBER *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400" />
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full pl-10 pr-3 py-2.5 bg-cyan-950/40 border border-cyan-500/30 rounded-xl text-xs font-mono text-cyan-100 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono text-cyan-300 block mb-1">
                    COLLEGE / INSTITUTION
                  </label>
                  <select
                    value={formData.college}
                    onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                    className="w-full px-3 py-2.5 bg-cyan-950/80 border border-cyan-500/30 rounded-xl text-xs font-mono text-cyan-100 focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="College of Engineering Guindy (CEG)">College of Engineering Guindy (CEG)</option>
                    <option value="MIT Campus, Anna University">MIT Campus, Anna University</option>
                    <option value="AC Tech Campus, Anna University">AC Tech Campus, Anna University</option>
                    <option value="Other Institution">Other Institution (Specify Below)</option>
                  </select>
                </div>

                {formData.college === 'Other Institution' && (
                  <div className="col-span-2">
                    <label className="text-xs font-mono text-cyan-300 block mb-1">
                      ENTER YOUR COLLEGE NAME
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. SRM Institute / IIT Madras"
                      value={formData.otherCollege}
                      onChange={(e) => setFormData({ ...formData, otherCollege: e.target.value })}
                      className="w-full px-3 py-2.5 bg-cyan-950/40 border border-cyan-500/30 rounded-xl text-xs font-mono text-cyan-100 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs font-mono text-cyan-300 block mb-1">
                    DEPARTMENT & YEAR
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="CSE / IT / ECE"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full px-3 py-2.5 bg-cyan-950/40 border border-cyan-500/30 rounded-xl text-xs font-mono text-cyan-100 focus:border-cyan-400 focus:outline-none"
                    />
                    <select
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                      className="w-full px-2 py-2.5 bg-cyan-950/80 border border-cyan-500/30 rounded-xl text-xs font-mono text-cyan-100 focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th Year">4th Year</option>
                      <option value="PG Student">PG Student</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono text-cyan-300 block mb-1">
                    ROLL NO / REGISTRATION NO
                  </label>
                  <input
                    type="text"
                    placeholder="2023103001"
                    value={formData.rollNo}
                    onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                    className="w-full px-3 py-2.5 bg-cyan-950/40 border border-cyan-500/30 rounded-xl text-xs font-mono text-cyan-100 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Event Checkbox Selection */}
              <div>
                <label className="text-xs font-mono text-cyan-300 block mb-2 font-bold">
                  SELECT EVENTS TO PARTICIPATE IN:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {SYNC_DATA.events.map((ev) => {
                    const isChecked = selectedEvents.includes(ev.id);
                    return (
                      <div
                        key={ev.id}
                        onClick={() => handleEventToggle(ev.id)}
                        className={`p-2.5 rounded-xl border text-xs font-mono flex items-center justify-between cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-cyan-950/90 border-cyan-400 text-cyan-200'
                            : 'bg-cyan-950/30 border-cyan-500/20 text-slate-400 hover:border-cyan-500/40'
                        }`}
                      >
                        <span className="truncate pr-2">{ev.title}</span>
                        <div
                          className={`w-4 h-4 rounded border flex items-center justify-center ${
                            isChecked ? 'bg-cyan-400 border-cyan-400 text-black' : 'border-slate-600'
                          }`}
                        >
                          {isChecked && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Workshop Selection */}
              <div>
                <label className="text-xs font-mono text-purple-300 block mb-2 font-bold">
                  SELECT HANDS-ON WORKSHOPS (OPTIONAL):
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {SYNC_DATA.workshops.map((ws) => {
                    const isChecked = selectedWorkshops.includes(ws.id);
                    return (
                      <div
                        key={ws.id}
                        onClick={() => handleWorkshopToggle(ws.id)}
                        className={`p-2.5 rounded-xl border text-xs font-mono flex items-center justify-between cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-purple-950/90 border-purple-400 text-purple-200'
                            : 'bg-purple-950/20 border-purple-500/20 text-slate-400 hover:border-purple-500/40'
                        }`}
                      >
                        <div>
                          <span className="font-bold text-white block">{ws.title}</span>
                          <span className="text-[10px] text-slate-400">{ws.date} • {ws.fee}</span>
                        </div>
                        <div
                          className={`w-4 h-4 rounded border flex items-center justify-center ${
                            isChecked ? 'bg-purple-400 border-purple-400 text-black' : 'border-slate-600'
                          }`}
                        >
                          {isChecked && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-600 text-black font-syne font-extrabold text-sm tracking-wider uppercase shadow-[0_0_30px_rgba(0,240,255,0.5)] hover:shadow-[0_0_45px_rgba(0,240,255,0.8)] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>GENERATE SUBAQUATIC ENTRY PASS</span>
              </button>
            </form>
          </div>
        ) : (
          /* Generated Subaquatic Pass Ticket Display */
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-mono mb-4">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>PASS SUCCESSFULLY GENERATED</span>
            </div>

            <h3 className="font-syne text-2xl sm:text-3xl font-extrabold text-white mb-6">
              YOUR SUBAQUATIC ENTRY PASS
            </h3>

            {/* Ticket Card Component */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-[#03152c] via-[#052347] to-[#010915] border-2 border-cyan-400 text-left shadow-[0_0_50px_rgba(0,240,255,0.3)] relative overflow-hidden mb-6">
              {/* Top Water Glow */}
              <div className="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-500" />

              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-cyan-500/30 pb-4 mb-4 gap-2">
                <div>
                  <span className="text-[10px] font-mono text-cyan-400 tracking-widest block uppercase">
                    CSEA • DEPT OF CSE • CEG ANNA UNIVERSITY
                  </span>
                  <h4 className="font-syne text-2xl font-black text-white">
                    SYNC <span className="text-cyan-400">2026</span>
                  </h4>
                </div>

                <div className="px-3 py-1 rounded-xl bg-cyan-950 border border-cyan-400 text-cyan-300 font-mono text-xs font-bold">
                  {generatedPassId}
                </div>
              </div>

              {/* Participant Details */}
              <div className="grid grid-cols-2 gap-4 font-mono text-xs mb-4">
                <div>
                  <span className="text-slate-400 text-[10px] block">PARTICIPANT NAME</span>
                  <span className="text-white font-bold text-base block">{formData.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">INSTITUTION</span>
                  <span className="text-cyan-200 font-bold block truncate">
                    {formData.college === 'Other Institution' ? formData.otherCollege : formData.college}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">DEPARTMENT / YEAR</span>
                  <span className="text-cyan-200 block">{formData.department} ({formData.year})</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">DATE & VENUE</span>
                  <span className="text-cyan-300 block font-bold">MARCH 27-28 • CEG CAMPUS</span>
                </div>
              </div>

              {/* Selected Events List */}
              <div className="border-t border-cyan-500/20 pt-3">
                <span className="text-[10px] font-mono text-slate-400 block mb-1">REGISTERED TRACKS:</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedEvents.map((id) => {
                    const ev = SYNC_DATA.events.find((e) => e.id === id);
                    return (
                      <span key={id} className="text-[10px] font-mono text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
                        {ev ? ev.title : id}
                      </span>
                    );
                  })}
                  {selectedWorkshops.map((id) => {
                    const ws = SYNC_DATA.workshops.find((w) => w.id === id);
                    return (
                      <span key={id} className="text-[10px] font-mono text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-500/30">
                        Workshop: {ws ? ws.title : id}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* QR Code Placeholder Graphic */}
              <div className="mt-4 pt-3 border-t border-cyan-500/20 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[10px] font-mono text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span>OFFICIAL DIGITAL PASS • VERIFIED</span>
                </div>

                <div className="w-12 h-12 bg-white p-1 rounded-lg flex items-center justify-center">
                  {/* Mock QR SVG */}
                  <svg viewBox="0 0 24 24" className="w-full h-full text-black fill-current">
                    <path d="M2,2H10V10H2V2M4,4V8H8V4H4M14,2H22V10H14V2M16,4V8H20V4H16M2,14H10V22H2V14M4,16V20H8V16H4M14,14H17V17H14V14M19,14H22V17H19V14M14,19H17V22H14V19M19,19H22V22H19V19Z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button
                onClick={handlePrintPass}
                className="flex-1 py-3 rounded-2xl bg-cyan-500 text-black font-syne font-extrabold text-xs uppercase cursor-pointer hover:bg-cyan-400 transition-all flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>PRINT / DOWNLOAD PASS</span>
              </button>

              <button
                onClick={onClose}
                className="py-3 px-6 rounded-2xl aquatic-card text-white font-syne font-bold text-xs uppercase cursor-pointer hover:border-cyan-400"
              >
                DONE
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
