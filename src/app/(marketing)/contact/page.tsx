"use client";

import { useState } from "react";
import { Music, Instagram, Youtube } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

// Note: Metadata export doesn't work in Client Components.
// Move metadata to a separate server component if needed.

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mailtoUrl = `mailto:contact@vindoe.nl?subject=${encodeURIComponent(subject || "Collaboration Inquiry")}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)}`;
    window.location.href = mailtoUrl;
    setSent(true);
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="mb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#e63946] mb-3">
            Contact
          </p>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-4">
            Work With Me
          </h1>
          <p className="text-[#a0a0a0] max-w-lg leading-relaxed">
            Looking for a custom beat, exclusive deal, or collaboration?
            Reach out and let&apos;s make something.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Left: social + info */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#555555] mb-5">
                Get in Touch
              </h3>
              <div className="flex flex-col gap-4">
                <a
                  href="https://soundcloud.com/vindoebeats"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[#a0a0a0] hover:text-white transition-colors group"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#1a1a1a] border border-[#222222] flex items-center justify-center group-hover:border-[#e63946]/50 transition-colors">
                    <Music size={16} className="text-[#e63946]" />
                  </div>
                  <span className="text-sm">Vindoe on Soundcloud</span>
                </a>
                <a
                  href="https://instagram.com/vindoe__/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[#a0a0a0] hover:text-white transition-colors group"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#1a1a1a] border border-[#222222] flex items-center justify-center group-hover:border-[#e63946]/50 transition-colors">
                    <Instagram size={16} className="text-[#e63946]" />
                  </div>
                  <span className="text-sm">Vindoe on Instagram</span>
                </a>
                <a
                  href="https://youtube.com/@vindoe"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[#a0a0a0] hover:text-white transition-colors group"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#1a1a1a] border border-[#222222] flex items-center justify-center group-hover:border-[#e63946]/50 transition-colors">
                    <Youtube size={16} className="text-[#e63946]" />
                  </div>
                  <span className="text-sm">Vindoe on YouTube</span>
                </a>
              </div>
            </div>

            <div className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-5">
              <h4 className="font-bold text-sm text-white mb-3">What I offer</h4>
              <ul className="space-y-2 text-sm text-[#a0a0a0]">
                {[
                  "Custom beat production",
                  "Exclusive beat deals",
                  "Artist collabs",
                  "Mixing & arrangement help",
                  "Bulk beat packages",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-[#e63946] flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: form */}
          <div className="lg:col-span-3">
            {sent ? (
              <div className="bg-[#111111] border border-green-700/40 rounded-xl p-8 text-center">
                <p className="text-3xl mb-3">✓</p>
                <h3 className="text-xl font-bold text-white mb-2">Message opened</h3>
                <p className="text-[#a0a0a0] text-sm">
                  Your email client should have opened. If not, email me directly at{" "}
                  <a href="mailto:contact@vindoe.nl" className="text-[#e63946] hover:underline">
                    contact@vindoe.nl
                  </a>
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-6 flex flex-col gap-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    required
                  />
                  <Input
                    label="Email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                  />
                </div>
                <Input
                  label="Subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Collaboration, exclusive deal, etc."
                />
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-[#a0a0a0]">Message</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                    required
                    className="bg-[#111111] border border-[#222222] text-white rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[#e63946] resize-none placeholder:text-[#555555]"
                    placeholder="Tell me about your project, timeline, and what you're looking for..."
                  />
                </div>
                <Button type="submit" size="lg" className="w-full mt-2">
                  Send Message
                </Button>
                <p className="text-xs text-center text-[#555555]">
                  This will open your email client with a pre-filled message.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
