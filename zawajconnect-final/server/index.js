const express = require('express')
const app = express()
const stripe = require('stripe')(process.env.STRIPE_SECRET || 'sk_test_REPLACE')
const bodyParser = require('body-parser')
const cors = require('cors')
const fs = require('fs')

let admin = null
let adminDb = null
if (process.env.SERVICE_ACCOUNT_PATH && fs.existsSync(process.env.SERVICE_ACCOUNT_PATH)) {
  admin = require('firebase-admin')
  const serviceAccount = require(process.env.SERVICE_ACCOUNT_PATH)
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) })
  adminDb = admin.firestore()
  console.log('Firebase Admin initialized using', process.env.SERVICE_ACCOUNT_PATH)
} else {
  console.log('Firebase Admin not initialized - SERVICE_ACCOUNT_PATH not set or file not found.')
}

app.use(cors())
app.use(bodyParser.json())

async function getPrice() {
  if (adminDb) {
    try {
      const doc = await adminDb.doc('settings/global').get()
      if (doc.exists) {
        const data = doc.data()
        if (data && data.price) return parseInt(data.price)
      }
    } catch(e){ console.error('error reading price from firestore',e) }
  }
  if (process.env.PRICE_AMOUNT) return parseInt(process.env.PRICE_AMOUNT)
  return 49900
}

app.post('/create-checkout', async (req, res) => {
  try {
    const { name, email, gender, age, password } = req.body
    const amount = await getPrice()
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [{
        price_data: {
          currency: 'inr',
          product_data: { name: 'Zawaj Connect Lifetime Membership' },
          unit_amount: amount
        },
        quantity: 1
      }],
      success_url: process.env.SUCCESS_URL || 'http://localhost:5173/thank-you?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: process.env.CANCEL_URL || 'http://localhost:5173/',
      metadata: { name, email, gender, age, password }
    })
    res.json({ sessionId: session.id, publishableKey: process.env.STRIPE_PUBLISHABLE || 'pk_test_REPLACE' })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: e.message })
  }
})

app.post('/webhook', bodyParser.raw({type: 'application/json'}), async (req, res) => {
  const sig = req.headers['stripe-signature']
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || ''
  let event
  try {
    if (webhookSecret) {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret)
    } else {
      event = JSON.parse(req.body.toString())
    }
  } catch (err) {
    console.error('webhook signature error', err.message)
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = event.data.object
    const meta = session.metadata || {}
    console.log('checkout completed metadata:', meta)
    if (admin && adminDb && meta.email) {
      try {
        const userRecord = await admin.auth().createUser({ email: meta.email, password: meta.password })
        await adminDb.collection('users').doc(userRecord.uid).set({
          name: meta.name || '',
          email: meta.email,
          gender: meta.gender || '',
          age: meta.age || '',
          paid: true,
          paymentMethod: 'Stripe',
          transactionId: session.payment_intent || session.id,
          registeredAt: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true })
        console.log('Created user', userRecord.uid)
      } catch(e){
        console.error('Error creating firebase user from webhook', e)
      }
    } else {
      console.log('Firebase Admin not available - webhook received but no user created. metadata:', meta)
    }
  }

  res.json({ received: true })
})

app.get('/settings', async (req, res) => {
  const price = await getPrice()
  res.json({ amount: price })
})

const port = process.env.PORT || 4242
app.listen(port, ()=> console.log('Server running on', port))
