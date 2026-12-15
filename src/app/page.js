'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';

export default function Home() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const messagesEndRef = useRef(null);

  const images = [
    {
      src: 'https://upload.wikimedia.org/wikipedia/commons/0/06/Werner_Herzog_Bruxelles_02_cropped.jpg',
      alt: 'Werner Herzog1'
    },
    {
      src: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Werner_herzog_portrait.jpg',
      alt: 'Werner Herzog2'
    },
    {
      src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Werner_Herzog_Berlin_2015.jpg/250px-Werner_Herzog_Berlin_2015.jpg',
      alt: 'Werner Herzog3'
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          message: userMessage
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.message }]);
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'I apologize, but I am currently experiencing technical difficulties. Please try again later.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!showChat) {
    return (
      <div className="landing">
        <div className="landing-slab">
          <p className="landing-index">01 — Field</p>
          <div>
            <h1>Welcome to the Abyss</h1>
            <button className="start-btn" onClick={() => setShowChat(true)}>
              Speak to HerzogBot
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-left">
        <header className="masthead">
          <strong>HerzogBot</strong>
          <span>Transcript</span>
        </header>
        <div className="messages">
          {messages.length === 0 ? (
            <div className="message assistant-message">
              <span className="message-label">Herzog</span>
              Welcome to the abyss of conversation. What profound thoughts shall we explore today?
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={`message ${message.role === 'assistant' ? 'assistant-message' : 'user-message'}`}
              >
                <span className="message-label">
                  {message.role === 'assistant' ? 'Herzog' : 'You'}
                </span>
                {message.content}
              </div>
            ))
          )}
          {isLoading && (
            <div className="message assistant-message">
              <span className="message-label">Herzog</span>
              Contemplating the depths of your inquiry...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <form onSubmit={handleSubmit} className="input-container">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Confess your thoughts..."
            className="user-input"
          />
          <button type="submit" className="submit-btn">
            Submit to the void
          </button>
        </form>
      </div>
      <aside className="chat-right">
        <div className="plate-label">
          <span>Still</span>
          <span>0{currentImage + 1} / 0{images.length}</span>
        </div>
        <div className="plate">
          {images.map((image, index) => (
            <div
              key={image.src}
              className={`herz-img-container ${index === currentImage ? 'active' : ''}`}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                priority={index === 0}
              />
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
