import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Stripe from 'stripe';
import { supabase } from '../src/supabase.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 4242;

if (!process.env.STRIPE_SECRET_KEY) {
	console.error('Missing STRIPE_SECRET_KEY in environment. Payments will fail until this is set.');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? '', {
	// Use Stripe's default API version or configure explicitly if needed
});

app.use(cors({
	origin: '*',
}));

app.use(express.json());

app.post('/create-checkout-session', async (req, res) => {
	try {
		const { items, successUrl, cancelUrl, userId } = req.body;

		if (!Array.isArray(items) || items.length === 0) {
			return res.status(400).json({ error: 'No items provided' });
		}

		const lineItems = items.map((item) => ({
			price_data: {
				currency: 'php',
				product_data: {
					name: item.name,
				},
				unit_amount: Math.round(item.price * 100),
			},
			quantity: item.quantity,
		}));

		const session = await stripe.checkout.sessions.create({
			mode: 'payment',
			payment_method_types: ['card'],
			line_items: lineItems,
			success_url: `${successUrl || 'http://localhost:5173/user'}?session_id={CHECKOUT_SESSION_ID}`,
			cancel_url: cancelUrl || 'http://localhost:5173/user/cart',
			metadata: {
				user_id: userId || '',
				items: JSON.stringify(items),
			},
		});

		return res.json({ url: session.url });
	} catch (error) {
		console.error('Error creating checkout session:', error);
		return res.status(500).json({ error: 'Failed to create checkout session' });
	}
});

app.post('/confirm-order', async (req, res) => {
	try {
		const { sessionId } = req.body;

		if (!sessionId) {
			return res.status(400).json({ error: 'Missing sessionId' });
		}

		const session = await stripe.checkout.sessions.retrieve(sessionId);

		if (session.payment_status !== 'paid') {
			return res.status(400).json({ error: 'Payment not completed' });
		}

		const metadata = session.metadata || {};
		const userId = metadata.user_id;
		const items = metadata.items ? JSON.parse(metadata.items) : [];
		const totalAmount = (session.amount_total ?? 0) / 100;

		if (!userId) {
			console.error('Missing user id in session metadata');
		} else {
			try {
				// Check if order already exists for this session to prevent duplicates
				const { data: existingOrder, error: checkError } = await supabase
					.from('orders')
					.select('id')
					.eq('session_id', sessionId)
					.single();

				if (checkError && checkError.code !== 'PGRST116') {
					console.error('Error checking for existing order:', checkError);
				}

				// If order already exists, skip creation and return success
				if (existingOrder) {
					console.log('Order already exists for session:', sessionId);
					return res.json({ success: true, orderId: existingOrder.id });
				}

				// Create new order
				const { data: order, error: orderError } = await supabase
					.from('orders')
					.insert([
						{
							user_id: userId,
							total_amount: totalAmount,
							status: 'pending',
							session_id: sessionId,
						},
					])
					.select()
					.single();

				if (orderError) {
					console.error('Error inserting order:', orderError);
				} else if (items.length > 0) {
					const orderItems = items.map((item) => ({
						order_id: order.id,
						product_id: item.id,
						quantity: item.quantity,
						unit_price: item.price,
						line_total: item.price * item.quantity,
					}));

					const { error: itemsError } = await supabase
						.from('order_items')
						.insert(orderItems);

					if (itemsError) {
						console.error('Error inserting order items:', itemsError);
					}
				}
			} catch (dbError) {
				console.error('Unexpected error saving order data:', dbError);
			}

			try {
				const { error: cartError } = await supabase
					.from('cart')
					.delete()
					.eq('user_id', userId);
				if (cartError) {
					console.error('Error clearing cart after payment:', cartError);
				}
			} catch (cartException) {
				console.error('Unexpected error clearing cart:', cartException);
			}
		}

		return res.json({ success: true });
	} catch (error) {
		console.error('Error confirming order:', error);
		return res.status(500).json({ error: 'Failed to confirm order' });
	}
});

app.get('/', (req, res) => {
	res.send('Stripe backend running');
});

app.listen(port, () => {
	console.log(`Stripe backend listening on http://localhost:${port}`);
});
