const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js')
const qrcode = require('qrcode-terminal')
const AutoReply = require('../models/AutoReply')
const Message = require('../models/Message')

let client = null
let ioInstance = null

async function initWhatsApp(io) {
  ioInstance = io
  client = new Client({
    authStrategy: new LocalAuth({ clientId: 'whatsbot' }),
    puppeteer: { headless: true }
  })

  client.on('qr', qr => {
    qrcode.generate(qr, { small: true })
    console.log('QR generated - scan it with WhatsApp mobile')
    if (ioInstance) ioInstance.emit('whatsapp:qr', { qr })
  })

  client.on('ready', () => {
    console.log('WhatsApp client ready')
    if (ioInstance) ioInstance.emit('whatsapp:ready', { ready: true })
  })

  client.on('auth_failure', (msg) => {
    console.error('Auth failure', msg)
    if (ioInstance) ioInstance.emit('whatsapp:auth_failure', { msg })
  })

  client.on('message', async msg => {
    try {
      // حفظ الرسالة الواردة
      await Message.create({ from: msg.from, to: msg.to || 'me', body: msg.body || '', direction: 'in', status: 'received' })
      if (ioInstance) ioInstance.emit('message:in', { from: msg.from, body: msg.body, id: msg.id })

      // تحقق من الردود التلقائية على مستوى الكلمات المفتاحية
      const text = (msg.body || '').toLowerCase()
      const replies = await AutoReply.find({ active: true })
      for (const r of replies) {
        if (text.includes(r.keyword.toLowerCase())) {
          await sendMessage(msg.from, r.reply)
          break
        }
      }
    } catch (e) {
      console.error('Error handling incoming message', e)
    }
  })

  await client.initialize()
  return client
}

async function sendMessage(to, text) {
  if (!client) {
    throw new Error('WhatsApp client not initialized')
  }
  // whatsapp-web.js expects numbers like '20123456789@c.us' for groups/chats etc.
  const normalized = to.includes('@') ? to : `${to}@c.us`
  const message = await client.sendMessage(normalized, text)
  // سجل الرسالة الصادرة
  await Message.create({ from: 'bot', to: normalized, body: text, direction: 'out', status: 'sent' })
  if (ioInstance) ioInstance.emit('message:out', { to: normalized, body: text, id: message.id })
  return message
}

module.exports = { initWhatsApp, sendMessage }
