import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3002;
const CRM_CALLBACK_URL = process.env.CRM_CALLBACK_URL || 'http://localhost:3001/api/callbacks';

app.use(cors());
app.use(express.json());

// Simulated delivery states
const CHANNELS = ['whatsapp', 'sms', 'email', 'rcs'];
const DELIVERY_STATUSES = ['delivered', 'failed'];
const ENGAGEMENT_EVENTS = ['opened', 'clicked'];

// In-memory message store
const messages = new Map();

// Process and deliver messages
async function processMessages() {
  for (const [id, msg] of messages) {
    if (msg.status !== 'pending') continue;
    
    // Simulate delivery delay (1-3 seconds)
    await new Promise(r => setTimeout(r, 1000 + Math.random() * 2000));
    
    // Simulate delivery outcome (90% success rate)
    const delivered = Math.random() > 0.1;
    
    if (delivered) {
      msg.status = 'delivered';
      msg.delivered_at = new Date().toISOString();
      
      // Callback to CRM
      await callbackToCRM('/api/callbacks/delivery', {
        communication_id: id,
        status: 'delivered',
        timestamp: msg.delivered_at
      });
      
      // Simulate engagement (opened/clicked) after delivery
      setTimeout(async () => {
        if (Math.random() > 0.3) { // 70% open rate
          msg.opened_at = new Date().toISOString();
          await callbackToCRM('/api/callbacks/engagement', {
            communication_id: id,
            event_type: 'opened',
            timestamp: msg.opened_at
          });
          
          // Simulate click
          if (Math.random() > 0.5) { // 50% click rate on opened
            setTimeout(async () => {
              msg.clicked_at = new Date().toISOString();
              await callbackToCRM('/api/callbacks/engagement', {
                communication_id: id,
                event_type: 'clicked',
                timestamp: msg.clicked_at
              });
              
              // Simulate attribution (order from campaign)
              if (Math.random() > 0.7) { // 30% attribution
                const orderId = 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();
                await callbackToCRM('/api/callbacks/attribution', {
                  communication_id: id,
                  order_id: orderId
                });
              }
            }, 2000 + Math.random() * 3000);
          }
        }
      }, 3000 + Math.random() * 5000);
    } else {
      msg.status = 'failed';
      msg.failed_at = new Date().toISOString();
      msg.failure_reason = 'Invalid recipient address';
      
      await callbackToCRM('/api/callbacks/delivery', {
        communication_id: id,
        status: 'failed',
        timestamp: msg.failed_at,
        failure_reason: msg.failure_reason
      });
    }
  }
}

async function callbackToCRM(endpoint, data) {
  try {
    await fetch(`${CRM_CALLBACK_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    console.log(`Callback sent: ${endpoint}`, data.communication_id);
  } catch (e) {
    console.error('Callback failed:', e.message);
  }
}

// Send messages endpoint
app.post('/api/send', async (req, res) => {
  const { communications } = req.body;
  
  if (!communications || !Array.isArray(communications)) {
    return res.status(400).json({ error: 'Invalid request: communications array required' });
  }
  
  const results = [];
  
  for (const comm of communications) {
    const id = comm.id;
    const messageData = {
      ...comm,
      status: 'pending',
      created_at: new Date().toISOString()
    };
    
    messages.set(id, messageData);
    results.push({ id, status: 'queued' });
  }
  
  // Trigger async processing
  processMessages();
  
  res.json({ 
    success: true, 
    queued: results.length,
    messages: results 
  });
});

// Get message status
app.get('/api/messages/:id', (req, res) => {
  const msg = messages.get(req.params.id);
  if (msg) {
    res.json(msg);
  } else {
    res.status(404).json({ error: 'Message not found' });
  }
});

// Get all messages
app.get('/api/messages', (req, res) => {
  res.json(Array.from(messages.values()));
});

// Simulate specific message outcome (for testing)
app.post('/api/simulate/:id', async (req, res) => {
  const { status, event_type } = req.body;
  const msg = messages.get(req.params.id);
  
  if (!msg) {
    return res.status(404).json({ error: 'Message not found' });
  }
  
  if (status) {
    msg.status = status;
    await callbackToCRM('/api/callbacks/delivery', {
      communication_id: req.params.id,
      status,
      timestamp: new Date().toISOString()
    });
  }
  
  if (event_type) {
    await callbackToCRM('/api/callbacks/engagement', {
      communication_id: req.params.id,
      event_type,
      timestamp: new Date().toISOString()
    });
  }
  
  res.json({ success: true, message: msg });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    queued_messages: Array.from(messages.values()).filter(m => m.status === 'pending').length,
    channels: CHANNELS
  });
});

app.listen(PORT, () => {
  console.log(`Channel Service running on http://localhost:${PORT}`);
  console.log(`CRM Callback URL: ${CRM_CALLBACK_URL}`);
});
