import React from "react";
import "./about.css";

export default function About() {
  return (
    <div className="page about-page">
      <div className="about-container">
        <h2>About This Website</h2>

        {/* --- WHAT IS THIS WEBSITE --- */}
        <section className="about-section fade-in">
          <h3>💡 What is This Website?</h3>
          <p>
            This platform is an intelligent <strong>Spam Detection and Analysis Dashboard</strong>
            built to identify malicious or unwanted emails in real time using AI-powered
            machine learning models. It transforms technical predictions into
            <strong> interactive visual insights</strong> that are easy to interpret for users,
            researchers, and developers alike.
          </p>
          <p>
            You can <strong>upload emails</strong>, instantly detect spam,
            and visualize data trends to better understand the model's performance.
          </p>
        </section>

        {/* --- CORE CAPABILITIES --- */}
        <section className="about-section fade-in">
          <h3>⚙️ Core Capabilities</h3>
          <ul>
            <li><strong>Email Scanning</strong> — AI-driven spam detection with confidence scores</li>
            <li><strong>Interactive Analytics</strong> — Dynamic charts powered by Chart.js & D3.js</li>
            <li><strong>Trend Analysis</strong> — Track detection performance and spam patterns over time</li>
            <li><strong>Explainable AI</strong> — Understand what drives each prediction</li>
            <li><strong>Fully Responsive</strong> — Optimized for desktops, tablets, and mobiles</li>
          </ul>
        </section>

        {/* --- TECH STACK --- */}
        <section className="about-section fade-in">
          <h3 className="section-title-center">🧩 Tech Stack</h3>
          <div className="tech-stack-boxes side-by-side">
            <div className="tech-box">
              <h4>Frontend</h4>
              <ul>
                <li>React.js</li>
                <li>Chart.js & D3.js</li>
                <li>Responsive CSS3</li>
                <li>Modern UI Transitions</li>
              </ul>
            </div>
            <div className="tech-box">
              <h4>Backend</h4>
              <ul>
                <li>FastAPI</li>
                <li>Scikit-Learn ML Models</li>
                <li>Python Data Processing</li>
                <li>RESTful API Integration</li>
              </ul>
            </div>
          </div>
        </section>

        {/* --- THE TEAM --- */}
        <section className="about-section fade-in">
          <h3 className="section-title-center">👥 The Team</h3>
          <div className="team-members">
            <div className="team-member centered-content">
              <h4>Cade Haynes</h4>
              <p className="role">Project Manager & Client Liaison</p>
              <p className="bio">
                Final-year computer science student with expertise in software engineering and
                team leadership. Oversees project milestones and ensures quality delivery.
              </p>
            </div>

            <div className="team-member centered-content">
              <h4>Hareet Kaur Waraich</h4>
              <p className="role">Technical Lead</p>
              <p className="bio">
                Second-year cybersecurity student specializing in threat detection,
                Python programming, and network defense. Leads technical implementation
                and architecture.
              </p>
            </div>

            <div className="team-member centered-content">
              <h4>Josh Hipworth</h4>
              <p className="role">UI/UX & QA Lead</p>
              <p className="bio">
                Final-year double major in Computer Science and Games Interactivity,
                focused on front-end development, user experience, and software testing.
              </p>
            </div>
          </div>
        </section>

        {/* --- CONTACT US --- */}
        <section className="about-section fade-in contact-section">
          <h3>📬 Contact Us</h3>
          <p>
            Have questions or feedback? We'd love to hear from you!  
            Reach out to us through our project repository or university portal.
          </p>
          <div className="contact-emails">
            <a href="mailto:feedback@spamanalyser.com">feedback@spamanalyser.com</a>
            <a href="mailto:info@spamanalyser.com">info@spamanalyser.com</a>
          </div>
        </section>
      </div>
    </div>
  );
}
