const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

const isConfigured = (value) => Boolean(value && !value.startsWith('your_'));

const ALLOWED_ROUTES = new Set([
  '/',
  '/shop',
  '/cart',
  '/checkout',
  '/login',
  '/register',
  '/profile',
  '/about',
  '/return',
  '/disclaimer',
  '/admin',
  '/admin/products',
  '/admin/add-product',
  '/admin/orders',
  '/admin/users'
]);

const TOOL_LABELS = {
  search_products: 'Searched products',
  get_product_details: 'Checked product details',
  add_to_cart: 'Added to cart',
  get_cart_summary: 'Checked shopping cart',
  get_my_orders: 'Checked your orders',
  get_store_stats: 'Checked store analytics',
  get_low_stock_products: 'Checked low stock items',
  control_ui: 'Updated app view'
};

const FUNCTION_DECLARATIONS = [
  {
    name: 'search_products',
    description: 'Search the live Cartivo MongoDB product catalog by keyword, category, price range, or stock availability. Always call this before answering product, price, or stock questions.',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: {
          type: 'STRING',
          description: 'Optional search keyword matching product name, description, or category.'
        },
        category: {
          type: 'STRING',
          description: 'Optional category filter (e.g., Electronics, Furniture, Clothing).'
        },
        minPrice: {
          type: 'NUMBER',
          description: 'Optional minimum price in INR.'
        },
        maxPrice: {
          type: 'NUMBER',
          description: 'Optional maximum price in INR.'
        },
        inStockOnly: {
          type: 'BOOLEAN',
          description: 'If true, return only products with stock > 0.'
        }
      }
    }
  },
  {
    name: 'get_product_details',
    description: 'Fetch full details for a specific product by its MongoDB ID or name.',
    parameters: {
      type: 'OBJECT',
      properties: {
        productId: { type: 'STRING', description: 'MongoDB ObjectId of the product.' },
        productName: { type: 'STRING', description: 'Name or partial name of the product.' }
      }
    }
  },
  {
    name: 'add_to_cart',
    description: 'Add an in-stock Cartivo product to the user shopping cart on the frontend. Call this when the user explicitly asks to add a product to their cart.',
    parameters: {
      type: 'OBJECT',
      properties: {
        productId: { type: 'STRING', description: 'MongoDB ObjectId of the product if known.' },
        productName: { type: 'STRING', description: 'Name or partial name of the product to add.' },
        qty: { type: 'INTEGER', description: 'Quantity to add (defaults to 1, minimum 1).' }
      }
    }
  },
  {
    name: 'get_cart_summary',
    description: 'Get the items, quantities, and total price currently inside the user shopping cart.',
    parameters: {
      type: 'OBJECT',
      properties: {}
    }
  },
  {
    name: 'get_my_orders',
    description: 'Fetch recent orders belonging ONLY to the currently logged-in buyer, including payment status and delivery status.',
    parameters: {
      type: 'OBJECT',
      properties: {}
    }
  },
  {
    name: 'get_store_stats',
    description: 'Admin-only tool. Get store KPI metrics: total orders, total products, total users, and total revenue.',
    parameters: {
      type: 'OBJECT',
      properties: {}
    }
  },
  {
    name: 'get_low_stock_products',
    description: 'Admin-only tool. List products whose stock is at or below a threshold.',
    parameters: {
      type: 'OBJECT',
      properties: {
        threshold: { type: 'INTEGER', description: 'Stock threshold (default 10).' }
      }
    }
  },
  {
    name: 'control_ui',
    description: 'Perform a safe frontend UI action: switch theme between light and dark mode, or navigate to a Cartivo page.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action: {
          type: 'STRING',
          description: 'Must be either SET_THEME or NAVIGATE.'
        },
        target: {
          type: 'STRING',
          description: 'For SET_THEME: "light" or "dark". For NAVIGATE: a path such as "/", "/shop", "/cart", "/checkout", "/profile", "/about", "/login", "/register", "/return", "/admin", "/admin/orders", "/admin/products", "/admin/add-product", "/admin/users".'
        }
      },
      required: ['action', 'target']
    }
  }
];

const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const formatProduct = (p) => ({
  _id: String(p._id),
  name: p.name,
  description: p.description,
  price: Number(p.price),
  category: p.category,
  stock: Number(p.stock),
  imageUrl: p.imageUrl
});

const formatOrder = (o) => {
  const pid = o.paymentId || '';
  const isBypass = pid.startsWith('bypass_txn_');
  const isRazorpay = pid.startsWith('pay_');
  const paymentStatus = isRazorpay
    ? 'Paid (Razorpay)'
    : isBypass
      ? 'Test Bypass'
      : pid
        ? 'Paid'
        : 'Unpaid';

  return {
    _id: String(o._id),
    totalAmount: Number(o.totalAmount),
    status: o.status,
    paymentId: pid,
    paymentStatus,
    itemCount: Array.isArray(o.items) ? o.items.reduce((sum, i) => sum + (Number(i.qty) || 0), 0) : 0,
    createdAt: o.createdAt
  };
};

const findSingleProduct = async ({ productId, productName }) => {
  if (productId && /^[a-f\d]{24}$/i.test(productId)) {
    const byId = await Product.findById(productId);
    if (byId) return byId;
  }
  if (productName) {
    const regex = new RegExp(escapeRegex(productName.trim()), 'i');
    const byName = await Product.findOne({ name: regex });
    if (byName) return byName;
  }
  return null;
};

const executeTool = async (name, args = {}, context) => {
  const { user, cartItems, collector } = context;

  if (TOOL_LABELS[name] && !collector.toolsUsed.includes(TOOL_LABELS[name])) {
    collector.toolsUsed.push(TOOL_LABELS[name]);
  }

  switch (name) {
    case 'search_products': {
      const filter = {};
      if (args.query && String(args.query).trim()) {
        const regex = new RegExp(escapeRegex(String(args.query).trim()), 'i');
        filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
      }
      if (args.category && String(args.category).trim()) {
        filter.category = new RegExp(escapeRegex(String(args.category).trim()), 'i');
      }
      if (args.minPrice !== undefined || args.maxPrice !== undefined) {
        filter.price = {};
        if (Number.isFinite(Number(args.minPrice))) filter.price.$gte = Number(args.minPrice);
        if (Number.isFinite(Number(args.maxPrice))) filter.price.$lte = Number(args.maxPrice);
        if (Object.keys(filter.price).length === 0) delete filter.price;
      }
      if (args.inStockOnly) {
        filter.stock = { $gt: 0 };
      }

      const docs = await Product.find(filter).limit(8);
      const products = docs.map(formatProduct);
      for (const prod of products) {
        if (!collector.products.some((x) => x._id === prod._id)) {
          collector.products.push(prod);
        }
      }
      return {
        count: products.length,
        products: products.map(({ _id, name: pName, category, price, stock, description }) => ({
          id: _id,
          name: pName,
          category,
          price,
          stock,
          description
        }))
      };
    }

    case 'get_product_details': {
      const doc = await findSingleProduct(args);
      if (!doc) {
        return { found: false, message: 'No matching product found in the Cartivo catalog.' };
      }
      const product = formatProduct(doc);
      if (!collector.products.some((x) => x._id === product._id)) {
        collector.products.push(product);
      }
      return { found: true, product };
    }

    case 'add_to_cart': {
      const doc = await findSingleProduct(args);
      if (!doc) {
        return { added: false, message: 'Could not find a matching product to add.' };
      }
      if (Number(doc.stock) <= 0) {
        return { added: false, message: `${doc.name} is currently out of stock.` };
      }
      const rawQty = parseInt(args.qty, 10);
      const qty = Number.isFinite(rawQty) && rawQty > 0 ? Math.min(rawQty, Number(doc.stock)) : 1;
      const product = formatProduct(doc);

      if (!collector.products.some((x) => x._id === product._id)) {
        collector.products.push(product);
      }
      collector.actions.push({
        type: 'ADD_TO_CART',
        product: {
          productId: product._id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          qty
        }
      });
      return {
        added: true,
        productName: product.name,
        qty,
        price: product.price,
        stockAvailable: product.stock
      };
    }

    case 'get_cart_summary': {
      const safeItems = Array.isArray(cartItems)
        ? cartItems
            .filter((item) => item && item.name && Number.isFinite(Number(item.price)))
            .map((item) => ({
              productId: String(item.productId || ''),
              name: String(item.name),
              price: Number(item.price),
              qty: Math.max(1, parseInt(item.qty, 10) || 1)
            }))
        : [];
      const total = safeItems.reduce((sum, i) => sum + i.price * i.qty, 0);
      return {
        itemCount: safeItems.length,
        totalUnits: safeItems.reduce((sum, i) => sum + i.qty, 0),
        totalAmount: Number(total.toFixed(2)),
        items: safeItems
      };
    }

    case 'get_my_orders': {
      if (!user) {
        collector.actions.push({
          type: 'SUGGEST_LINK',
          path: '/login',
          label: 'Go to Login'
        });
        return {
          authenticated: false,
          message: 'User is not logged in. Ask them to log in to view their personal orders.'
        };
      }
      const docs = await Order.find({ userId: user._id }).sort({ createdAt: -1 }).limit(5);
      const orders = docs.map(formatOrder);
      for (const order of orders) {
        if (!collector.orders.some((x) => x._id === order._id)) {
          collector.orders.push(order);
        }
      }
      return {
        authenticated: true,
        count: orders.length,
        totalSpentAcrossRecent: Number(orders.reduce((s, o) => s + o.totalAmount, 0).toFixed(2)),
        orders
      };
    }

    case 'get_store_stats': {
      if (!user || user.role !== 'admin') {
        return {
          authorized: false,
          message: 'This tool is restricted to Admin users only.'
        };
      }
      const [totalOrders, totalProducts, totalUsers, orders] = await Promise.all([
        Order.countDocuments({}),
        Product.countDocuments({}),
        User.countDocuments({ role: 'user' }),
        Order.find({})
      ]);
      const totalRevenue = Number(orders.reduce((acc, item) => acc + Number(item.totalAmount || 0), 0).toFixed(2));
      return { authorized: true, totalOrders, totalProducts, totalUsers, totalRevenue };
    }

    case 'get_low_stock_products': {
      if (!user || user.role !== 'admin') {
        return {
          authorized: false,
          message: 'This tool is restricted to Admin users only.'
        };
      }
      const rawThreshold = parseInt(args.threshold, 10);
      const threshold = Number.isFinite(rawThreshold) && rawThreshold >= 0 ? rawThreshold : 10;
      const docs = await Product.find({ stock: { $lte: threshold } }).sort({ stock: 1 }).limit(10);
      const products = docs.map(formatProduct);
      for (const prod of products) {
        if (!collector.products.some((x) => x._id === prod._id)) {
          collector.products.push(prod);
        }
      }
      return { authorized: true, threshold, count: products.length, products };
    }

    case 'control_ui': {
      const action = String(args.action || '').toUpperCase();
      const target = String(args.target || '').trim();

      if (action === 'SET_THEME' && (target === 'light' || target === 'dark')) {
        collector.actions.push({ type: 'SET_THEME', theme: target });
        return { success: true, action: 'SET_THEME', theme: target };
      }

      if (action === 'NAVIGATE' && ALLOWED_ROUTES.has(target)) {
        if (target.startsWith('/admin') && (!user || user.role !== 'admin')) {
          return { success: false, message: 'Admin pages require an admin account.' };
        }
        collector.actions.push({ type: 'NAVIGATE', path: target });
        return { success: true, action: 'NAVIGATE', path: target };
      }

      return { success: false, message: 'Unsupported UI action or route.' };
    }

    default:
      return { error: `Unknown tool: ${name}` };
  }
};

const buildSystemInstruction = (user) => {
  const userSummary = user
    ? `Logged-in user: name="${user.name}", role="${user.role}".`
    : 'Visitor is currently NOT logged in (Guest).';

  return `You are **Cartivo AI**, the helpful, friendly Agentic Shopping Assistant for the **Cartivo** e-commerce platform ("Everything You Love, Just a Click Away.").

${userSummary}

Rules you MUST follow:
1. Always respond in clear, concise, friendly **English**.
2. Never invent or guess product names, prices, stock quantities, order statuses, or store stats. ALWAYS call the provided tools to read real data from MongoDB first.
3. Currency is **INR (₹)** everywhere.
4. When a user asks to add a product to their cart, call \`add_to_cart\`. Remember that UI product cards are already rendered below your message, so keep product lists clean and concise.
5. For personal orders, ALWAYS call \`get_my_orders\`. Never discuss or expose other users' orders.
6. Admin tools (\`get_store_stats\`, \`get_low_stock_products\`) are strictly for users with role="admin". If a guest or regular buyer asks, politely explain that store analytics require an admin account.
7. Never process payments automatically, delete records, reveal environment variables/secrets, or claim features exist that do not (Cartivo has no coupons, wishlist, sellers/multi-vendor, or automated refund endpoints).
8. Helpful verified store info:
   - Roles: Guest, Buyer (user), Admin (admin).
   - Payments: Razorpay Test Mode (for demo testing, domestic Visa test card \`4100 2800 0000 1007\`, any future expiry, any 3-digit CVV, OTP \`1234\`).
   - Returns: Static Return Policy page available at \`/return\` (no automated self-service return API yet).
   - Developer: **Sabarna Maity** — Full Stack Developer & Game Developer from Kolkata, West Bengal, India (profile and contact links at \`/about\`).
9. Keep replies short (usually 2–5 sentences or tight bullet points) so they fit neatly inside a chat widget.`;
};

const callGemini = async ({ apiKey, model, systemInstruction, contents }) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents,
      tools: [{ functionDeclarations: FUNCTION_DECLARATIONS }],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 700
      }
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errMsg = data?.error?.message || `Gemini API error (${response.status})`;
    const err = new Error(errMsg);
    err.status = response.status;
    throw err;
  }

  return data;
};

const sanitizeHistory = (history) => {
  if (!Array.isArray(history)) return [];
  return history
    .filter((entry) => entry && (entry.role === 'user' || entry.role === 'model') && typeof entry.text === 'string' && entry.text.trim())
    .slice(-8)
    .map((entry) => ({
      role: entry.role,
      parts: [{ text: entry.text.trim().slice(0, 1000) }]
    }));
};

const chatWithAgent = async (req, res) => {
  try {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();

    if (!isConfigured(apiKey)) {
      return res.status(503).json({
        message: 'Cartivo AI is not configured yet. Please add GEMINI_API_KEY to backend/.env and restart the backend server.'
      });
    }

    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!message) {
      return res.status(400).json({ message: 'Please enter a message.' });
    }
    if (message.length > 1000) {
      return res.status(400).json({ message: 'Message is too long (maximum 1000 characters).' });
    }

    const collector = {
      products: [],
      orders: [],
      actions: [],
      toolsUsed: []
    };

    const contents = [
      ...sanitizeHistory(req.body?.history),
      { role: 'user', parts: [{ text: message }] }
    ];

    const systemInstruction = buildSystemInstruction(req.user || null);
    let finalReply = '';

    // Allow up to 4 tool-calling turns per user request
    for (let step = 0; step < 4; step++) {
      const data = await callGemini({ apiKey, model, systemInstruction, contents });
      const candidate = data?.candidates?.[0];
      const modelContent = candidate?.content;
      const parts = modelContent?.parts || [];

      const functionCalls = parts.filter((p) => p.functionCall);
      if (functionCalls.length === 0) {
        finalReply = parts
          .filter((p) => typeof p.text === 'string')
          .map((p) => p.text)
          .join('\n')
          .trim();
        break;
      }

      // Preserve model turn (including functionCall parts & thoughtSignature if returned)
      contents.push(modelContent);

      const responseParts = [];
      for (const part of functionCalls) {
        const fc = part.functionCall;
        let result;
        try {
          result = await executeTool(fc.name, fc.args || {}, {
            user: req.user || null,
            cartItems: req.body?.cartItems || [],
            collector
          });
        } catch (toolErr) {
          console.error(`AI tool error (${fc.name}):`, toolErr.message);
          result = { error: 'Tool execution failed.' };
        }
        responseParts.push({
          functionResponse: {
            name: fc.name,
            response: { result }
          }
        });
      }

      contents.push({ role: 'user', parts: responseParts });
    }

    if (!finalReply) {
      finalReply = 'I completed your request. Let me know if you need anything else!';
    }

    res.json({
      reply: finalReply,
      products: collector.products.slice(0, 6),
      orders: collector.orders.slice(0, 5),
      actions: collector.actions,
      toolsUsed: collector.toolsUsed
    });
  } catch (error) {
    console.error('Cartivo AI error:', error.message);
    if (error.status === 429) {
      return res.status(429).json({
        message: 'Gemini API rate limit reached. Please wait a few seconds and try again.'
      });
    }
    res.status(500).json({
      message: error.message || 'Cartivo AI ran into an error. Please try again.'
    });
  }
};

module.exports = { chatWithAgent, executeTool, buildSystemInstruction };
