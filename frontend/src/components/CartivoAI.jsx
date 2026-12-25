import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { addToCart } from '../redux/cartSlice';
import '../styles/ai-assistant.css';

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'model',
  text: "Hi! I'm **Cartivo AI**, your smart shopping assistant. I can search live products, compare items, add products to your cart, check your orders, switch themes, and help you navigate Cartivo."
};

// Safe inline formatting for **bold** and `code` without dangerouslySetInnerHTML
const renderInline = (line, keyPrefix) => {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={`${keyPrefix}-b-${idx}`}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={`${keyPrefix}-c-${idx}`} className="cartivo-ai-inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
  });
};

const FormattedText = ({ text }) => {
  const lines = String(text || '').split('\n').filter((line) => line.trim() !== '');
  return (
    <>
      {lines.map((line, idx) => (
        <p key={`p-${idx}`}>{renderInline(line, `l-${idx}`)}</p>
      ))}
    </>
  );
};

const CartivoAI = () => {
  const { user } = useContext(AuthContext);
  const { isDark, setTheme } = useContext(ThemeContext);
  const toast = useToast();
  const cartItems = useSelector((state) => state.cart.cartItems);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, messages, sending]);

  const starterChips = useMemo(() => {
    const base = [
      'Show Electronics under ₹500',
      "What's in my cart?",
      isDark ? 'Switch to light mode' : 'Switch to dark mode',
      'Who built Cartivo?'
    ];
    if (user && user.role === 'admin') {
      return ['Show store revenue summary', 'List low stock products', 'Track my latest order', base[0]];
    }
    if (user) {
      return ['Track my latest order', base[0], base[1], base[2]];
    }
    return base;
  }, [user, isDark]);

  const executeActions = (actions = []) => {
    const suggestLinks = [];
    for (const act of actions) {
      if (!act || !act.type) continue;
      if (act.type === 'ADD_TO_CART' && act.product) {
        dispatch(addToCart(act.product));
        toast.success(`${act.product.name} (x${act.product.qty}) added to your cart!`, {
          title: 'Cartivo AI'
        });
      } else if (act.type === 'SET_THEME' && (act.theme === 'light' || act.theme === 'dark')) {
        setTheme(act.theme);
        toast.info(`Switched to ${act.theme} mode.`, { title: 'Cartivo AI' });
      } else if (act.type === 'NAVIGATE' && act.path) {
        navigate(act.path);
      } else if (act.type === 'SUGGEST_LINK' && act.path) {
        suggestLinks.push({ path: act.path, label: act.label || 'Open' });
      }
    }
    return suggestLinks;
  };

  const handleSend = async (rawText) => {
    const text = (typeof rawText === 'string' ? rawText : input).trim();
    if (!text || sending) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text };
    const historyPayload = messages
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (user?.token) {
        headers.Authorization = `Bearer ${user.token}`;
      }

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: text,
          history: historyPayload,
          cartItems
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'model',
            isError: true,
            text: data.message || 'Sorry, Cartivo AI could not respond right now.'
          }
        ]);
        return;
      }

      const links = executeActions(data.actions);
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply,
          products: Array.isArray(data.products) ? data.products : [],
          orders: Array.isArray(data.orders) ? data.orders : [],
          toolsUsed: Array.isArray(data.toolsUsed) ? data.toolsUsed : [],
          links
        }
      ]);
    } catch (error) {
      console.error('Cartivo AI request failed:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'model',
          isError: true,
          text: 'Unable to reach the Cartivo AI server. Please check that the backend is running.'
        }
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleReset = () => {
    setMessages([WELCOME_MESSAGE]);
    setInput('');
  };

  const handleQuickAdd = (product) => {
    dispatch(addToCart({
      productId: product._id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      qty: 1
    }));
    toast.success(`${product.name} added to your cart!`, { title: 'Added to Cart' });
  };

  return (
    <>
      {isOpen && (
        <section className="cartivo-ai-panel" aria-label="Cartivo AI Shopping Assistant">
          <header className="cartivo-ai-header">
            <div className="cartivo-ai-header-left">
              <img src="/cartivo-ai-bot.jpg" alt="Cartivo AI" className="cartivo-ai-header-avatar" />
              <div>
                <div className="cartivo-ai-header-title">Cartivo AI</div>
                <div className="cartivo-ai-header-status">Online · Agentic Assistant</div>
              </div>
            </div>
            <div className="cartivo-ai-header-actions">
              <button
                type="button"
                className="cartivo-ai-icon-btn"
                onClick={handleReset}
                title="Reset conversation"
                aria-label="Reset conversation"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </button>
              <button
                type="button"
                className="cartivo-ai-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Close assistant"
                aria-label="Close assistant"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </header>

          <div className="cartivo-ai-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`cartivo-ai-msg cartivo-ai-msg--${msg.role} ${msg.isError ? 'cartivo-ai-msg--error' : ''}`}
              >
                {msg.toolsUsed && msg.toolsUsed.length > 0 && (
                  <div className="cartivo-ai-tools">
                    {msg.toolsUsed.map((label) => (
                      <span key={label} className="cartivo-ai-tool-pill">
                        {label}
                      </span>
                    ))}
                  </div>
                )}

                <div className="cartivo-ai-bubble">
                  <FormattedText text={msg.text} />
                </div>

                {msg.products && msg.products.length > 0 && (
                  <div className="cartivo-ai-cards">
                    {msg.products.map((product) => (
                      <div key={product._id} className="cartivo-ai-product-card">
                        <img src={product.imageUrl} alt={product.name} className="cartivo-ai-product-img" />
                        <div className="cartivo-ai-product-info">
                          <div className="cartivo-ai-product-name" title={product.name}>{product.name}</div>
                          <div className="cartivo-ai-product-meta">
                            <span className="cartivo-ai-product-price">₹{Number(product.price).toFixed(2)}</span>
                            {' · '}
                            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                          </div>
                          <div className="cartivo-ai-product-actions">
                            <button
                              type="button"
                              className="cartivo-ai-mini-btn"
                              disabled={product.stock <= 0}
                              onClick={() => handleQuickAdd(product)}
                            >
                              Add to Cart
                            </button>
                            <button
                              type="button"
                              className="cartivo-ai-mini-btn cartivo-ai-mini-btn--secondary"
                              onClick={() => navigate(`/product/${product._id}`)}
                            >
                              View
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {msg.orders && msg.orders.length > 0 && (
                  <div className="cartivo-ai-cards">
                    {msg.orders.map((order) => {
                      const payClass = order.paymentStatus.startsWith('Paid')
                        ? 'cartivo-ai-badge--paid'
                        : order.paymentStatus === 'Test Bypass'
                          ? 'cartivo-ai-badge--bypass'
                          : 'cartivo-ai-badge--unpaid';
                      return (
                        <div key={order._id} className="cartivo-ai-order-card">
                          <div className="cartivo-ai-order-top">
                            <span>Order #{order._id.slice(-8)}</span>
                            <span className="cartivo-ai-product-price">₹{Number(order.totalAmount).toFixed(2)}</span>
                          </div>
                          <div className="cartivo-ai-order-badges">
                            <span className={`cartivo-ai-badge ${payClass}`}>{order.paymentStatus}</span>
                            <span className="cartivo-ai-badge cartivo-ai-badge--delivery">Delivery: {order.status}</span>
                          </div>
                          <button
                            type="button"
                            className="cartivo-ai-mini-btn cartivo-ai-mini-btn--secondary"
                            style={{ alignSelf: 'flex-start', marginTop: '2px' }}
                            onClick={() => navigate('/profile')}
                          >
                            View in Profile
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {msg.links && msg.links.length > 0 && (
                  <div className="cartivo-ai-chips">
                    {msg.links.map((link) => (
                      <button
                        key={link.path}
                        type="button"
                        className="cartivo-ai-chip"
                        onClick={() => navigate(link.path)}
                      >
                        {link.label}
                      </button>
                    ))}
                  </div>
                )}

                {msg.id === 'welcome' && messages.length === 1 && (
                  <div className="cartivo-ai-chips">
                    {starterChips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        className="cartivo-ai-chip"
                        onClick={() => handleSend(chip)}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="cartivo-ai-msg cartivo-ai-msg--model">
                <div className="cartivo-ai-typing" aria-label="Cartivo AI is thinking">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          <form
            className="cartivo-ai-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              ref={inputRef}
              type="text"
              className="cartivo-ai-input"
              placeholder="Ask Cartivo AI..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
              maxLength={1000}
            />
            <button
              type="submit"
              className="cartivo-ai-send"
              disabled={sending || !input.trim()}
              aria-label="Send message"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`cartivo-ai-launcher ${isOpen ? 'cartivo-ai-launcher--open' : 'cartivo-ai-launcher--avatar'}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close Cartivo AI' : 'Open Cartivo AI'}
        aria-expanded={isOpen}
        title={isOpen ? 'Close Cartivo AI' : 'Ask Cartivo AI'}
      >
        {!isOpen && <span className="cartivo-ai-launcher-ring" aria-hidden="true" />}
        {isOpen ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <>
            <img src="/cartivo-ai-bot.jpg" alt="" className="cartivo-ai-launcher-img" aria-hidden="true" />
            <span className="cartivo-ai-launcher-dot" aria-hidden="true" />
            <span className="cartivo-ai-tooltip" aria-hidden="true">Ask Cartivo AI</span>
          </>
        )}
      </button>
    </>
  );
};

export default CartivoAI;
