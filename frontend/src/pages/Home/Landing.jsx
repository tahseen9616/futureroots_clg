import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Typewriter } from "react-simple-typewriter";
import { useNavigate } from "react-router";
import { toast } from "react-hot-toast";

import primaryImage from "../../assets/primary-background.png";
import Demo from "../../assets/demo.jpg";
import ChatbotIcon from "../../assets/chatbot.png";
import BlogImg from "../../assets/blog.png";

import * as Links from "./Links";
import { GetUserQuery } from "../../api/user";
import { AskSathiChatBot } from "../../api/virtual-mentor";
import { Chip } from "@mui/material";

import { AiOutlineArrowRight } from "react-icons/ai";
import { FaGlobe, FaTwitter, FaInstagram, FaFacebookF } from "react-icons/fa";
import { IoChatbubblesSharp, IoClose } from "react-icons/io5";

import MapCommunities from "./Mapbox/MapCommunities";
import { useTranslation } from "react-i18next";
import { submitContactMessage } from "../../api/support";
import emailjs from "@emailjs/browser";

const Landing = () => {
  const { i18n } = useTranslation();
  const data = GetUserQuery();
  const [user, setuser] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { role: "chatbot", content: "Hi! This is Sathi, your virtual mentor. How can I help you today?" },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const mapRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (data?.data) {
      setuser(data.data);
    }
  }, [data?.data]);

  useEffect(() => {
    if (isChatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isTyping, isChatOpen]);

  const navigate = useNavigate();

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim() || isTyping) return;

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to chat with Sathi!");
      return;
    }

    const newMessages = [...chatMessages, { role: "user", content: question }];
    setChatMessages(newMessages);
    const currentQuestion = question;
    setQuestion("");
    setIsTyping(true);

    try {
      const response = await AskSathiChatBot(currentQuestion);
      if (response && response.success) {
        setChatMessages([...newMessages, { role: "chatbot", content: response.data.content }]);
      }
    } catch (error) {
      console.error("Chat error:", error);
      toast.error("Sathi is currently unavailable. Try again later.");
    } finally {
      setIsTyping(false);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      // 1. Log to our database (Backend)
      await submitContactMessage(contactForm);

      // 2. Send Real Email (Frontend via EmailJS)
      const serviceID = import.meta.env.VITE_EMAILJS_SERVICE_ID; 
      const templateID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
      const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

      const templateParams = {
        from_name: contactForm.name,
        from_email: contactForm.email,
        subject: contactForm.subject,
        message: contactForm.message,
        to_email: "tahseenparvez9616@gmail.com",
      };

      await emailjs.send(serviceID, templateID, templateParams, publicKey);

      setShowSuccess(true);
      setContactForm({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setShowSuccess(false), 8000);
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToMap = () => {
    mapRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const NavLinks = ({ obj }) => {
    if (!obj) return null;
    
    // Handle smooth scroll for hash links (like #contact)
    if (obj.path?.startsWith("#")) {
      return (
        <a 
          href={obj.path} 
          onClick={(e) => {
            e.preventDefault();
            const element = document.querySelector(obj.path);
            element?.scrollIntoView({ behavior: "smooth" });
          }}
          className="hover:text-theme cursor-pointer tracking-widest font-comf"
        >
          {obj.name}
        </a>
      );
    }

    return !obj.protected ? (
      <Link to={obj.path || "/"} className="hover:text-theme cursor-pointer tracking-widest font-comf">
        {obj.name}
      </Link>
    ) : user ? (
      <Link to={obj.path || "/"} className="hover:text-theme cursor-pointer tracking-widest font-comf">
        {obj.name}
      </Link>
    ) : null;
  };

  return (
    <div className="bg-[#fcfdfd] text-center overflow-x-hidden relative min-h-screen">
      {/* Navbar Section */}
      <section className="fixed inset-x-0 mx-auto w-full max-w-7xl z-50 py-6 px-4">
        <nav className="bg-white/80 backdrop-blur-md text-primary lg:flex hidden flex-row justify-between px-8 py-3 rounded-2xl shadow-sm items-center border border-gray-100">
          <div className="flex items-center gap-2">
            <Link to="/" className="text-3xl font-bold tracking-tight text-[#1a4d2e]">
              Future<span className="text-theme">Roots</span>
            </Link>
          </div>
          <div className="flex items-center gap-8 list-none font-medium text-[#2d3436] font-comf">
            {(Links.Navbar_Links || []).map((obj, id) => (
              <NavLinks key={id} obj={obj} />
            ))}
            <button 
              onClick={() => {
                const langs = ["en", "hi", "mr"];
                const nextIndex = (langs.indexOf(i18n.language) + 1) % langs.length;
                i18n.changeLanguage(langs[nextIndex]);
              }}
              className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100 hover:bg-gray-100 transition-all font-bold text-sm text-[#1a4d2e] uppercase"
            >
              <FaGlobe /> {i18n.language?.toUpperCase() || "EN"}
            </button>
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-gray-500 uppercase tracking-tighter">Hi, {user.name}</span>
                <Link to={user.role === "student" ? "/user/leaderboard" : "/mentor/classroom"}>
                  <button className="bg-[#1a4d2e] text-white px-6 py-2 rounded-xl font-bold hover:bg-[#143d24] transition-all">
                    DASHBOARD
                  </button>
                </Link>
                <button
                  onClick={() => {
                    localStorage.removeItem("token");
                    window.location.href = "/";
                  }}
                  className="text-red-600 font-bold text-sm hover:text-red-800 transition-all px-2"
                >
                  LOG OUT
                </button>
              </div>
            ) : (
              <Link to="/login">
                <button className="bg-[#1a4d2e] text-white px-8 py-2 rounded-xl font-bold hover:shadow-lg transition-all">
                  Login
                </button>
              </Link>
            )}
          </div>
        </nav>
      </section>

      {/* Hero Section */}
      <section
        className="relative h-screen flex flex-col items-center justify-center pt-20"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.8), rgba(255,255,255,0.8)), url(${primaryImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="max-w-4xl px-4 text-center">
          <Chip label="Revolutionizing Rural Education" sx={{ mb: 3, bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 'bold', borderRadius: '12px' }} />
          <h1 className="text-5xl md:text-7xl font-bold text-[#1a4d2e] leading-tight mb-6 font-merri">
            Empowering Rural <br />
            <span className="text-theme">
              <Typewriter
                words={["Learning", "Discovery", "Achievement", "Future"]}
                loop={0}
                cursor
                cursorStyle="|"
                typeSpeed={100}
                deleteSpeed={80}
              />
            </span>
          </h1>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed font-comf">
            Bridge the gap between potential and opportunity. Access world-class mentorship,
            interactive courses, and a thriving community from anywhere.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate(user ? (user.role === "mentor" ? "/mentor/courses" : "/user/courses") : "/login")}
              className="bg-[#1a4d2e] text-white px-10 py-4 rounded-2xl font-bold text-lg hover:scale-105 transition-transform shadow-xl"
            >
              Start Learning Now
            </button>
            <button
              onClick={() => navigate("/user/book-meeting")}
              className="bg-white text-[#1a4d2e] border-2 border-[#1a4d2e] px-10 py-4 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-all"
            >
              Book a call
            </button>
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-16 bg-white border-y border-gray-100">
        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-10">Global Partners & Sponsors</p>
        <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-60 grayscale hover:grayscale-0 transition-all font-comf font-black text-2xl text-gray-400">
          <div>TechForGood</div>
          <div>RURAL CONNECT</div>
          <div>EDUTRUST</div>
          <div>GLOBAL IMPACT</div>
          <div>FOUNDATION X</div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-[#1a4d2e] mb-16 font-merri">How FutureRoots Transforms Your Learning</h2>
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { id: "01", title: "Register & Explore", desc: "Join our community and browse through a curated selection of courses tailored for your specific class level." },
              { id: "02", title: "Learn with Mentors", desc: "Engage with expert mentors, download study materials, and use our AI companion, Sathi, to resolve doubts instantly." },
              { id: "03", title: "Track & Achieve", desc: "Complete assessments, monitor your rank on the leaderboard, and earn certificates as you master new skills." }
            ].map((step, i) => (
              <div key={i} className="relative p-8 bg-white rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all border border-gray-100 group">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-theme group-hover:text-white transition-colors">
                  <span className="text-2xl font-bold">{step.id}</span>
                </div>
                <h4 className="text-xl font-bold mb-4 font-merri">{step.title}</h4>
                <p className="text-gray-600 font-comf">{step.desc}</p>
                {i < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-6 translate-y-[-50%] text-gray-200">
                    <AiOutlineArrowRight size={30} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-left">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-bold text-[#1a4d2e] font-merri">Latest from the Blog</h2>
              <p className="text-gray-500 mt-2 font-comf">Insights and stories from the heart of rural education.</p>
            </div>
            <button className="text-theme font-bold border-b-2 border-theme pb-1 font-comf hover:text-green-800 transition-colors uppercase">View All Articles</button>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="group cursor-pointer">
              <div className="overflow-hidden rounded-3xl mb-6">
                <img src={BlogImg} className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500" alt="Blog" />
              </div>
              <p className="text-theme font-bold text-sm mb-3 font-comf uppercase">Technology • 5 min read</p>
              <h3 className="text-2xl font-bold text-[#1a4d2e] mb-4 group-hover:text-theme transition-colors font-merri">
                How AI is Personalizing Learning for Rural Students
              </h3>
              <p className="text-gray-600 line-clamp-2 font-comf">Discover how our AI mentor Sathi is helping students overcome doubts in real-time...</p>
            </div>
            {[1, 2].map((_, i) => (
              <div key={i} className="group cursor-pointer">
                <div className="overflow-hidden rounded-3xl mb-6 bg-gray-100 flex items-center justify-center relative h-64">
                  <img src={Demo} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-40" alt="Blog" />
                  <span className="absolute text-gray-500 font-bold italic text-lg">Coming Soon</span>
                </div>
                <p className="text-theme font-bold text-sm mb-3 font-comf uppercase">{i === 0 ? "Community" : "Education"} • {i === 0 ? "3" : "8"} min read</p>
                <h3 className="text-2xl font-bold text-[#1a4d2e] mb-4 group-hover:text-theme transition-colors font-merri">
                  {i === 0 ? "Teacher Spotlight: Changing Lives in Remote Villages" : "The Roadmap to Digital Literacy in Rural Districts"}
                </h3>
                <p className="text-gray-600 line-clamp-2 font-comf">
                  {i === 0 ? "Meet the heroes behind our mentoring program..." : "A deep dive into our mission to bring high-speed internet..."}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section ref={mapRef} className="py-24 bg-gray-50 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-[#1a4d2e] mb-6 font-merri">Interactive Impact Map</h2>
          <p className="text-gray-600 mb-12 font-comf max-w-2xl mx-auto">See where FutureRoots is making a difference. Our network of rural centers is growing every day.</p>
          <div className="rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white bg-white h-[600px]">
            <MapCommunities width="100%" height="100%" />
          </div>
        </div>
      </section>

      {/* Impact Stats Section */}
      <section className="py-24 bg-[#1a4d2e] text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold font-merri mb-4">Our Real-Time Impact</h2>
            <p className="text-green-200 font-comf text-lg">Scaling education across boundaries with technology and passion.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { val: "12k+", label: "Active Students" },
              { val: "450+", label: "Expert Mentors" },
              { val: "85+", label: "Village Centers" },
              { val: "2.4M", label: "Learning Hours" }
            ].map((stat, i) => (
              <div key={i} className="p-8 bg-white/5 backdrop-blur-sm rounded-[2rem] border border-white/10 hover:bg-white/10 transition-all text-center group">
                <div className="text-5xl font-black mb-2 group-hover:scale-110 transition-transform font-merri">{stat.val}</div>
                <p className="text-green-300 font-bold uppercase text-xs tracking-widest font-comf">{stat.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-20 p-12 bg-white/10 rounded-[3rem] border border-white/10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-left max-w-xl">
              <h3 className="text-3xl font-bold mb-4 font-merri">Ready to join the movement?</h3>
              <p className="text-green-100 font-comf leading-relaxed">
                Whether you're a student looking to learn or a professional wanting to mentor, there's a place for you at FutureRoots.
              </p>
            </div>
            <button 
              onClick={scrollToMap}
              className="bg-theme text-white px-10 py-4 rounded-2xl font-bold hover:bg-green-600 shadow-xl transition-all whitespace-nowrap font-comf uppercase tracking-wide"
            >
              EXPLORE IMPACT MAP
            </button>
          </div>
        </div>
      </section>
      
      {/* Contact Section */}
      <section id="contact" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-16 items-center text-left">
          <div>
            <h2 className="text-4xl font-bold text-[#1a4d2e] mb-6 font-merri">Get in Touch</h2>
            <p className="text-gray-600 mb-8 font-comf text-lg leading-relaxed">
              Have questions about our rural education programs or want to partner with us? 
              Fill out the form and our team will get back to you within 24 hours.
            </p>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-theme">
                  <FaGlobe size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-[#1a4d2e]">Our Location</h4>
                  <p className="text-gray-500">Kolkata, West Bengal, India</p>
                </div>
              </div>
            </div>
          </div>
          
          {showSuccess ? (
            <div className="bg-[#1a4d2e] p-16 rounded-[3rem] text-white text-center flex flex-col items-center justify-center space-y-6 shadow-2xl animate-in zoom-in duration-500">
              <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-5xl">
                ✓
              </div>
              <h3 className="text-3xl font-bold font-merri">Message Received!</h3>
              <p className="text-green-100 font-comf max-w-xs mx-auto leading-relaxed">
                Thank you for reaching out. Tahseen has been notified and will contact you shortly.
              </p>
              <button 
                onClick={() => setShowSuccess(false)}
                className="text-white border-b border-white pb-1 font-bold text-sm hover:opacity-70 transition-opacity"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="bg-gray-50 p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <input 
                  type="text" 
                  placeholder="Name" 
                  required
                  className="bg-white p-4 rounded-2xl outline-none focus:ring-2 focus:ring-theme border-none"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                />
                <input 
                  type="email" 
                  placeholder="Email" 
                  required
                  className="bg-white p-4 rounded-2xl outline-none focus:ring-2 focus:ring-theme border-none"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                />
              </div>
              <input 
                type="text" 
                placeholder="Subject" 
                className="w-full bg-white p-4 rounded-2xl outline-none focus:ring-2 focus:ring-theme border-none"
                value={contactForm.subject}
                onChange={(e) => setContactForm({...contactForm, subject: e.target.value})}
              />
              <textarea 
                placeholder="Your Message" 
                rows="4" 
                required
                className="w-full bg-white p-4 rounded-2xl outline-none focus:ring-2 focus:ring-theme border-none resize-none"
                value={contactForm.message}
                onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
              ></textarea>
              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#1a4d2e] text-white p-4 rounded-2xl font-bold hover:bg-theme transition-all shadow-lg disabled:opacity-50"
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Footer Section */}
      <footer className="py-20 px-4 bg-[#12181e] text-white font-comf">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12 text-left">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="text-5xl font-bold mb-6 block">
              Future<span className="text-theme">Roots</span>
            </Link>
            <p className="text-gray-400 max-w-sm mb-8 leading-relaxed">
              Empowering the next generation of rural learners through technology, mentorship, and community-driven education.
            </p>
            <div className="flex space-x-4">
              {[FaTwitter, FaInstagram, FaFacebookF].map((Icon, i) => (
                <Link key={i} to="#" className="w-10 h-10 rounded-full border border-gray-700 flex items-center justify-center hover:bg-theme hover:border-theme transition-all">
                  <Icon />
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-6 text-white uppercase tracking-widest">Platform</h4>
            <ul className="space-y-4 text-gray-400">
              {(Links.Footer_1_Links || []).map((link, i) => (
                <li key={i}>
                  {link.path?.startsWith("#") ? (
                    <a 
                      href={link.path} 
                      onClick={(e) => {
                        e.preventDefault();
                        document.querySelector(link.path)?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="hover:text-theme transition-colors cursor-pointer"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <Link to={link.path || "/"} className="hover:text-theme transition-colors">{link.name}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-6 text-white uppercase tracking-widest">Support</h4>
            <ul className="space-y-4 text-gray-400">
              {(Links.Footer_2_Links || []).map((link, i) => (
                <li key={i}>
                  {link.path?.startsWith("#") ? (
                    <a 
                      href={link.path} 
                      onClick={(e) => {
                        e.preventDefault();
                        document.querySelector(link.path)?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="hover:text-theme transition-colors cursor-pointer"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <Link to={link.path || "/"} className="hover:text-theme transition-colors">{link.name}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center text-gray-500 text-sm">
          <p>© FutureRoots 2026 | All rights reserved</p>
          <div className="flex space-x-8 mt-4 md:mt-0">
            <Link to="#" className="hover:text-white transition-colors">Accessibility</Link>
            <Link to="#" className="hover:text-white transition-colors">Cookies</Link>
          </div>
        </div>
      </footer>

      {/* Floating Chatbot Widget */}
      <div className="fixed bottom-8 right-8 z-[100]">
        {!isChatOpen ? (
          <button 
            onClick={() => setIsChatOpen(true)}
            className="bg-theme text-white w-16 h-16 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform animate-bounce hover:animate-none"
          >
            <IoChatbubblesSharp size={32} />
          </button>
        ) : (
          <div className="bg-white w-[350px] h-[500px] rounded-[2rem] shadow-2xl border border-gray-100 flex flex-col overflow-hidden transition-all animate-in fade-in slide-in-from-bottom-10">
            <div className="bg-theme p-4 flex justify-between items-center text-white">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <IoChatbubblesSharp />
                </div>
                <span className="font-bold font-comf">Sathi AI</span>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="hover:rotate-90 transition-transform">
                <IoClose size={24} />
              </button>
            </div>
            
            <div className="flex-grow p-4 overflow-y-auto bg-gray-50 flex flex-col gap-3">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl text-sm font-comf shadow-sm ${
                    msg.role === "user" ? "bg-theme text-white rounded-br-none" : "bg-white text-gray-800 rounded-bl-none"
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white p-3 rounded-2xl shadow-sm flex gap-1">
                    <div className="w-1.5 h-1.5 bg-theme rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-theme rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1.5 h-1.5 bg-theme rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleChatSubmit} className="p-3 border-t border-gray-100 flex gap-2">
              <input
                type="text"
                placeholder="Ask Sathi..."
                className="flex-grow bg-gray-100 border-none rounded-xl p-2 text-sm outline-none focus:ring-1 focus:ring-theme"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <button className="bg-theme text-white p-2 rounded-xl" type="submit">
                <IoChatbubblesSharp />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Landing;
