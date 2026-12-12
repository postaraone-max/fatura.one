import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { prisma } from '@/lib/prisma';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-10-29.clover',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

export async function POST(req: NextRequest) {
  try {
    if (!webhookSecret) {
      console.error('STRIPE_WEBHOOK_SECRET is not configured');
      return NextResponse.json(
        { error: 'Webhook secret not configured' },
        { status: 500 }
      );
    }

    const body = await req.text();
    const signature = req.headers.get('stripe-signature') || '';

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    console.log('Webhook event received:', event.type);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;

      if (session.metadata?.userId && session.metadata?.plan) {
        const userId = session.metadata.userId;
        const plan = session.metadata.plan.toLowerCase();

        await prisma.user.update({
          where: { id: userId },
          data: {
            plan,
            subscriptionStatus: 'active',
            stripeCustomerId: (session.customer as string) || undefined,
            stripeSubscriptionId: (session.subscription as string) || undefined,
            subscriptionEnds: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
        });

        console.log(`User ${userId} upgraded to ${plan}`);
      }

      if (session.metadata?.invoiceId) {
        const invoiceId = session.metadata.invoiceId;

        await prisma.invoice.update({
          where: { id: invoiceId },
          data: {
            status: 'PAID',
            paidAt: new Date(),
          },
        });

        console.log(`Invoice ${invoiceId} marked as PAID`);
      }
    }

    if (event.type === 'customer.subscription.updated') {
      const subscription = event.data.object as Stripe.Subscription;
      const isActive = subscription.status === 'active' || subscription.status === 'trialing';
      const periodEndUnix = (subscription as unknown as { current_period_end?: number }).current_period_end;

      await prisma.user.updateMany({
        where: { stripeSubscriptionId: subscription.id },
        data: {
          subscriptionStatus: subscription.status,
          ...(isActive ? {} : { plan: 'free' }),
          ...(periodEndUnix ? { subscriptionEnds: new Date(periodEndUnix * 1000) } : {}),
        },
      });

      console.log(`Subscription ${subscription.id} updated to ${subscription.status}`);
    }

    if (event.type === 'invoice.payment_failed') {
      const stripeInvoice = event.data.object as Stripe.Invoice;
      const subId = (stripeInvoice as unknown as { subscription?: string | null }).subscription;

      if (subId) {
        await prisma.user.updateMany({
          where: { stripeSubscriptionId: subId },
          data: {
            subscriptionStatus: 'past_due',
            plan: 'free',
          },
        });

        console.log(`Subscription ${subId} marked past_due after payment failure`);
      }
    }

    if (event.type === 'customer.subscription.deleted') {
      const subscription = event.data.object as Stripe.Subscription;

      await prisma.user.updateMany({
        where: { stripeSubscriptionId: subscription.id },
        data: {
          subscriptionStatus: 'canceled',
          plan: 'free',
        },
      });

      console.log(`Subscription ${subscription.id} canceled`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}