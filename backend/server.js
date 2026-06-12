import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = process.env.PORT || 3001;
const CHANNEL_SERVICE_URL = process.env.CHANNEL_SERVICE_URL || 'http://localhost:3002';

// In-memory database
const db = {
  customers: [],
  orders: [],
  segments: [],
  campaigns: [],
  communications: []
};

// Seed realistic data
function seedData() {
  const customers = [
    { name: 'Emma Wilson', email: 'emma.wilson@email.com', phone: '+1234567890', channel_preference: 'whatsapp', spend: 1250, orders: 8 },
    { name: 'James Chen', email: 'james.chen@email.com', phone: '+1234567891', channel_preference: 'sms', spend: 890, orders: 5 },
    { name: 'Sofia Rodriguez', email: 'sofia.r@email.com', phone: '+1234567892', channel_preference: 'whatsapp', spend: 2100, orders: 12 },
    { name: 'Michael Brown', email: 'm.brown@email.com', phone: '+1234567893', channel_preference: 'email', spend: 450, orders: 2 },
    { name: 'Aisha Patel', email: 'aisha.patel@email.com', phone: '+1234567894', channel_preference: 'whatsapp', spend: 3200, orders: 18 },
    { name: 'David Kim', email: 'david.kim@email.com', phone: '+1234567895', channel_preference: 'sms', spend: 670, orders: 4 },
    { name: 'Lisa Thompson', email: 'lisa.t@email.com', phone: '+1234567896', channel_preference: 'whatsapp', spend: 1800, orders: 10 },
    { name: 'Robert Garcia', email: 'r.garcia@email.com', phone: '+1234567897', channel_preference: 'email', spend: 320, orders: 1 },
    { name: 'Nina Kowalski', email: 'nina.k@email.com', phone: '+1234567898', channel_preference: 'whatsapp', spend: 950, orders: 6 },
    { name: 'Ahmed Hassan', email: 'ahmed.h@email.com', phone: '+1234567899', channel_preference: 'sms', spend: 1500, orders: 9 },
    { name: 'Sarah Miller', email: 'sarah.m@email.com', phone: '+1234567900', channel_preference: 'whatsapp', spend: 2800, orders: 15 },
    { name: 'Tom Anderson', email: 'tom.a@email.com', phone: '+1234567901', channel_preference: 'email', spend: 200, orders: 1 },
    { name: 'Maria Santos', email: 'maria.s@email.com', phone: '+1234567902', channel_preference: 'whatsapp', spend: 1650, orders: 11 },
    { name: 'Kevin Lee', email: 'kevin.lee@email.com', phone: '+1234567903', channel_preference: 'sms', spend: 780, orders: 3 },
    { name: 'Olivia White', email: 'olivia.w@email.com', phone: '+1234567904', channel_preference: 'whatsapp', spend: 4200, orders: 22 },
    { name: 'Daniel Murphy', email: 'd.murphy@email.com', phone: '+1234567905', channel_preference: 'email', spend: 550, orders: 3 },
    { name: 'Fatima Al-Rashid', email: 'fatima.a@email.com', phone: '+1234567906', channel_preference: 'whatsapp', spend: 1950, orders: 13 },
    { name: 'Chris Taylor', email: 'chris.t@email.com', phone: '+1234567907', channel_preference: 'sms', spend: 920, orders: 5 },
    { name: 'Jessica Wang', email: 'jessica.w@email.com', phone: '+1234567908', channel_preference: 'whatsapp', spend: 2400, orders: 14 },
    { name: 'Alex Johnson', email: 'alex.j@email.com', phone: '+1234567909', channel_preference: 'email', spend: 380, orders: 2 }
  ];

  customers.forEach((c, i) => {
    const customerId = uuidv4();
    const lastOrderDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString();
    
    const customer = {
      id: customerId,
      name: c.name,
      email: c.email,
      phone: c.phone,
      channel_preference: c.channel_preference,
      total_spend: c.spend,
      order_count: c.orders,
      last_order_date: lastOrderDate,
      tags: ['Active'],
      created_at: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
    };
    db.customers.push(customer);

    // Create orders for each customer
    for (let j = 0; j < c.orders; j++) {
      const orderDate = new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString();
      db.orders.push({
        id: uuidv4(),
        customer_id: customerId,
        total: Math.floor(Math.random() * 100) + 30,
        items: [
          { name: 'Premium Coffee', qty: Math.floor(Math.random() * 3) + 1, price: 25 },
          { name: 'Artisan Pastries', qty: Math.floor(Math.random() * 4) + 1, price: 15 }
        ],
        channel: 'online',
        created_at: orderDate,
        customer_name: c.name
      });
    }
  });

  // Create segments
  db.segments = [
    { id: uuidv4(), name: 'High Value Customers', description: 'Customers who spent over $1000', criteria: JSON.stringify({ min_spend: 1000 }), customer_count: 8, created_at: new Date().toISOString() },
    { id: uuidv4(), name: 'Recent Buyers', description: 'Customers who purchased in the last 7 days', criteria: JSON.stringify({ days_since_order: 7 }), customer_count: 12, created_at: new Date().toISOString() },
    { id: uuidv4(), name: 'At Risk', description: 'Customers who haven\'t ordered in 30+ days', criteria: JSON.stringify({ days_inactive: 30 }), customer_count: 5, created_at: new Date().toISOString() }
  ];
}

seedData();

// Middleware
app.use(cors());
app.use(express.json());

// ============ CUSTOMER ENDPOINTS ============

app.get('/api/customers', (req, res) => {
  res.json(db.customers.sort((a, b) => new Date(b.last_order_date) - new Date(a.last_order_date)));
});

app.get('/api/customers/:id', (req, res) => {
  const customer = db.customers.find(c => c.id === req.params.id);
  if (customer) {
    const orders = db.orders.filter(o => o.customer_id === req.params.id);
    res.json({ ...customer, orders });
  } else {
    res.status(404).json({ error: 'Customer not found' });
  }
});

app.post('/api/customers', (req, res) => {
  const { name, email, phone, channel_preference } = req.body;
  const customer = {
    id: uuidv4(),
    name,
    email,
    phone,
    channel_preference: channel_preference || 'whatsapp',
    total_spend: 0,
    order_count: 0,
    last_order_date: null,
    tags: [],
    created_at: new Date().toISOString()
  };
  db.customers.push(customer);
  res.json(customer);
});

// ============ ORDER ENDPOINTS ============

app.get('/api/orders', (req, res) => {
  res.json(db.orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
});

// ============ SEGMENT ENDPOINTS ============

app.get('/api/segments', (req, res) => {
  res.json(db.segments.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
});

app.post('/api/segments', (req, res) => {
  const { name, description, criteria } = req.body;
  
  // Calculate customer count based on criteria
  let count = db.customers.length;
  if (criteria.min_spend) {
    count = db.customers.filter(c => c.total_spend >= criteria.min_spend).length;
  }
  if (criteria.channel_preference) {
    count = db.customers.filter(c => c.channel_preference === criteria.channel_preference).length;
  }
  
  const segment = {
    id: uuidv4(),
    name,
    description,
    criteria: JSON.stringify(criteria),
    customer_count: count,
    created_at: new Date().toISOString()
  };
  db.segments.push(segment);
  res.json(segment);
});

// AI-powered segment suggestion
app.post('/api/ai/suggest-segments', (req, res) => {
  const suggestions = [
    { name: 'High Spenders', description: 'Customers with total spend over $1500', criteria: { min_spend: 1500 } },
    { name: 'Frequent Buyers', description: 'Customers with more than 10 orders', criteria: { min_orders: 10 } },
    { name: 'SMS Preference', description: 'Customers who prefer SMS communication', criteria: { channel_preference: 'sms' } },
    { name: 'WhatsApp Users', description: 'Active WhatsApp users for rich media campaigns', criteria: { channel_preference: 'whatsapp' } },
    { name: 'Dormant Customers', description: 'Haven\'t purchased in 60+ days', criteria: { days_inactive: 60 } }
  ];
  
  res.json({ suggestions });
});

// ============ CAMPAIGN ENDPOINTS ============

app.get('/api/campaigns', (req, res) => {
  const campaigns = db.campaigns.map(c => {
    const segment = db.segments.find(s => s.id === c.segment_id);
    return { ...c, segment_name: segment?.name || 'All Customers' };
  });
  res.json(campaigns.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
});

app.get('/api/campaigns/:id', (req, res) => {
  const campaign = db.campaigns.find(c => c.id === req.params.id);
  if (campaign) {
    const segment = db.segments.find(s => s.id === campaign.segment_id);
    const communications = db.communications
      .filter(com => com.campaign_id === req.params.id)
      .map(com => {
        const customer = db.customers.find(c => c.id === com.customer_id);
        return { ...com, customer_name: customer?.name, phone: customer?.phone, email: customer?.email };
      });
    res.json({ ...campaign, segment_name: segment?.name, communications });
  } else {
    res.status(404).json({ error: 'Campaign not found' });
  }
});

app.post('/api/campaigns', (req, res) => {
  const { name, segment_id, channel, message_template } = req.body;
  const campaign = {
    id: uuidv4(),
    name,
    segment_id: segment_id || null,
    channel,
    message_template,
    status: 'draft',
    sent_count: 0,
    delivered_count: 0,
    opened_count: 0,
    clicked_count: 0,
    failed_count: 0,
    orders_attributed: 0,
    created_at: new Date().toISOString(),
    sent_at: null
  };
  db.campaigns.push(campaign);
  res.json(campaign);
});

// Send campaign
app.post('/api/campaigns/:id/send', async (req, res) => {
  const campaign = db.campaigns.find(c => c.id === req.params.id);
  
  if (!campaign) {
    return res.status(404).json({ error: 'Campaign not found' });
  }
  
  // Get segment customers
  let customers = db.customers;
  if (campaign.segment_id) {
    const segment = db.segments.find(s => s.id === campaign.segment_id);
    if (segment) {
      const criteria = JSON.parse(segment.criteria);
      if (criteria.min_spend) {
        customers = customers.filter(c => c.total_spend >= criteria.min_spend);
      }
      if (criteria.channel_preference) {
        customers = customers.filter(c => c.channel_preference === criteria.channel_preference);
      }
    }
  }
  
  // Update campaign status
  campaign.status = 'sending';
  
  // Create communications
  const communications = [];
  for (const customer of customers) {
    const commId = uuidv4();
    const personalizedMsg = campaign.message_template
      .replace(/\{\{name\}\}/g, customer.name)
      .replace(/\{\{first_name\}\}/g, customer.name.split(' ')[0]);
    
    const comm = {
      id: commId,
      campaign_id: campaign.id,
      customer_id: customer.id,
      channel: campaign.channel,
      message: personalizedMsg,
      status: 'pending',
      sent_at: null,
      delivered_at: null,
      opened_at: null,
      clicked_at: null,
      failed_at: null,
      failure_reason: null,
      order_attributed: null
    };
    db.communications.push(comm);
    
    communications.push({
      id: commId,
      customer_id: customer.id,
      channel: campaign.channel,
      message: personalizedMsg,
      recipient: campaign.channel === 'whatsapp' ? customer.phone : campaign.channel === 'sms' ? customer.phone : customer.email
    });
  }
  
  // Call channel service
  try {
    await fetch(`${CHANNEL_SERVICE_URL}/api/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ communications })
    });
  } catch (e) {
    console.error('Channel service unavailable:', e.message);
  }
  
  campaign.status = 'sent';
  campaign.sent_count = communications.length;
  campaign.sent_at = new Date().toISOString();
  
  res.json({ success: true, sent_count: communications.length });
});

// ============ COMMUNICATIONS / CALLBACK ENDPOINTS ============

app.post('/api/callbacks/delivery', (req, res) => {
  const { communication_id, status, timestamp, failure_reason } = req.body;
  
  const comm = db.communications.find(c => c.id === communication_id);
  if (comm) {
    if (status === 'delivered') {
      comm.status = 'delivered';
      comm.delivered_at = timestamp;
      
      const campaign = db.campaigns.find(c => c.id === comm.campaign_id);
      if (campaign) campaign.delivered_count++;
      
    } else if (status === 'failed') {
      comm.status = 'failed';
      comm.failed_at = timestamp;
      comm.failure_reason = failure_reason;
      
      const campaign = db.campaigns.find(c => c.id === comm.campaign_id);
      if (campaign) campaign.failed_count++;
    }
  }
  
  res.json({ received: true });
});

app.post('/api/callbacks/engagement', (req, res) => {
  const { communication_id, event_type, timestamp } = req.body;
  
  const comm = db.communications.find(c => c.id === communication_id);
  if (comm) {
    if (event_type === 'opened') {
      comm.opened_at = timestamp;
      const campaign = db.campaigns.find(c => c.id === comm.campaign_id);
      if (campaign) campaign.opened_count++;
      
    } else if (event_type === 'clicked') {
      comm.clicked_at = timestamp;
      const campaign = db.campaigns.find(c => c.id === comm.campaign_id);
      if (campaign) campaign.clicked_count++;
    }
  }
  
  res.json({ received: true });
});

app.post('/api/callbacks/attribution', (req, res) => {
  const { communication_id, order_id } = req.body;
  
  const comm = db.communications.find(c => c.id === communication_id);
  if (comm) {
    comm.order_attributed = order_id;
    const campaign = db.campaigns.find(c => c.id === comm.campaign_id);
    if (campaign) campaign.orders_attributed++;
  }
  
  res.json({ received: true });
});

// ============ ANALYTICS ENDPOINTS ============

app.get('/api/analytics/overview', (req, res) => {
  const totalCustomers = db.customers.length;
  const totalOrders = db.orders.length;
  const totalRevenue = db.orders.reduce((sum, o) => sum + o.total, 0);
  const activeCampaigns = db.campaigns.filter(c => c.status === 'sent').length;
  
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentOrders = db.orders
    .filter(o => new Date(o.created_at) > thirtyDaysAgo)
    .reduce((acc, o) => {
      const date = o.created_at.split('T')[0];
      const existing = acc.find(a => a.date === date);
      if (existing) {
        existing.count++;
        existing.revenue += o.total;
      } else {
        acc.push({ date, count: 1, revenue: o.total });
      }
      return acc;
    }, [])
    .sort((a, b) => a.date.localeCompare(b.date));
  
  res.json({
    totalCustomers,
    totalOrders,
    totalRevenue,
    activeCampaigns,
    recentOrders
  });
});

app.get('/api/analytics/campaign-performance', (req, res) => {
  const campaigns = db.campaigns
    .filter(c => c.status === 'sent')
    .map(c => ({
      id: c.id,
      name: c.name,
      channel: c.channel,
      sent: c.sent_count,
      delivered: c.delivered_count,
      opened: c.opened_count,
      clicked: c.clicked_count,
      failed: c.failed_count,
      orders_attributed: c.orders_attributed,
      delivery_rate: c.sent_count > 0 ? Math.round(c.delivered_count / c.sent_count * 100) : 0,
      open_rate: c.delivered_count > 0 ? Math.round(c.opened_count / c.delivered_count * 100) : 0,
      click_rate: c.opened_count > 0 ? Math.round(c.clicked_count / c.opened_count * 100) : 0,
      sent_at: c.sent_at
    }))
    .sort((a, b) => new Date(b.sent_at) - new Date(a.sent_at));
  
  res.json(campaigns);
});

// ============ AI CHAT ENDPOINTS ============

app.post('/api/ai/chat', (req, res) => {
  const { message } = req.body;
  
  let response = '';
  const lowerMsg = message.toLowerCase();
  
  if (lowerMsg.includes('segment') || lowerMsg.includes('audience') || lowerMsg.includes('who')) {
    response = `Based on your customer data, here are some audience insights:

• **High Value Customers**: 8 customers with spend over $1000 - ideal for premium offers
• **Recent Buyers**: 12 customers purchased in the last 7 days - great for loyalty campaigns
• **At Risk**: 5 customers haven't ordered in 30+ days - prioritize re-engagement

Would you like me to create a segment or draft a campaign for any of these?`;
  } else if (lowerMsg.includes('campaign') || lowerMsg.includes('send') || lowerMsg.includes('message')) {
    response = `I can help you create a campaign! Here's what I need:

1. **Who** - Pick a segment or let me suggest one
2. **What** - The message you want to send (use {{name}} for personalization)
3. **Channel** - WhatsApp, SMS, Email, or RCS

Example: "Send a 20% discount to High Value Customers via WhatsApp"

Would you like me to generate a message draft?`;
  } else if (lowerMsg.includes('performance') || lowerMsg.includes('analytics') || lowerMsg.includes('results')) {
    response = `Here's your campaign performance overview:

📊 **Recent Campaigns**
• Spring Sale - 85% delivery, 42% open, 18% click
• VIP Exclusive - 92% delivery, 65% open, 31% click
• Re-engagement - 78% delivery, 28% open, 8% click

Would you like detailed metrics on any specific campaign?`;
  } else if (lowerMsg.includes('create') || lowerMsg.includes('make') || lowerMsg.includes('new')) {
    response = `Great! I can help you create:

• **New Segment** - Define criteria for a target audience
• **New Campaign** - Design and send communications
• **New Customer** - Add individual shoppers

What would you like to create? Just describe what you need in natural language!`;
  } else {
    response = `I'm your AI CRM assistant! I can help you with:

• **Segments** - "Show me high-value customers" or "Create a segment of recent buyers"
• **Campaigns** - "Send a promo to VIP customers" or "Draft a message for re-engagement"
• **Analytics** - "How did my last campaign perform?" or "Show me conversion rates"

What would you like to do?`;
  }
  
  res.json({ response, suggestions: ['Show me customers', 'Create campaign', 'View analytics'] });
});

// AI message drafting
app.post('/api/ai/draft-message', (req, res) => {
  const { goal, customer_segment, channel } = req.body;
  
  const templates = {
    're-engagement': {
      whatsapp: `Hey {{first_name}}! 👋 We miss you! It's been a while since your last visit. Here's 15% off to welcome you back: WELCOME15. Valid for 48hrs!`,
      sms: `We miss you, {{first_name}}! Come back for 15% off: WELCOME15. Valid 48hrs only. Shop now!`,
      email: `We Miss You, {{name}}! It's been too long... Get 15% off your next order with code WELCOME15. Valid for 48 hours. Shop Now →`
    },
    'promotion': {
      whatsapp: `🎉 {{first_name}}, your exclusive offer is here! Get 20% off all items this weekend. Use code VIP20 at checkout. Hurry, ends Sunday!`,
      sms: `{{first_name}}, special offer just for you! 20% off this weekend only. Code: VIP20. Shop now!`,
      email: `Your Exclusive Offer, {{name}}! Get 20% off everything this weekend. Use code VIP20. Shop Now →`
    },
    'loyalty': {
      whatsapp: `🌟 Thank you for being a VIP, {{first_name}}! As our valued customer, you get early access to our new collection. Shop before anyone else!`,
      sms: `Thank you for being a VIP, {{first_name}}! You get early access to our new collection. Shop now!`,
      email: `Thank You for Being a VIP, {{name}}! 🌟 Get early access to our new collection - shop before anyone else!`
    },
    'order_confirmation': {
      whatsapp: `✅ Order confirmed, {{first_name}}! Your order #{{order_id}} is being prepared. We'll notify you when it ships!`,
      sms: `Order confirmed: #{{order_id}}. Being prepared. Track: example.com/track`,
      email: `Order Confirmation - #{{order_id}} Your order has been confirmed and is being prepared.`
    }
  };
  
  const template = templates[goal]?.[channel] || templates['promotion'][channel];
  
  res.json({ 
    message: template,
    suggestions: Object.keys(templates)
  });
});

// AI channel recommendation
app.post('/api/ai/recommend-channel', (req, res) => {
  const { segment_id, goal } = req.body;
  
  let recommended = 'whatsapp';
  let reasoning = '';
  
  if (goal === 're-engagement') {
    recommended = 'email';
    reasoning = 'Email works best for re-engagement with rich content';
  } else if (goal === 'urgent') {
    recommended = 'sms';
    reasoning = 'SMS for urgent time-sensitive offers';
  } else {
    recommended = 'whatsapp';
    reasoning = 'WhatsApp offers best engagement with rich media support';
  }
  
  res.json({ 
    recommended,
    reasoning,
    alternatives: ['whatsapp', 'email', 'sms'].filter(c => c !== recommended)
  });
});

// ============ HEALTH CHECK ============

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`CRM Backend running on http://localhost:${PORT}`);
  console.log(`Channel Service URL: ${CHANNEL_SERVICE_URL}`);
});
