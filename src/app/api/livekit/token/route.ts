import { AccessToken } from 'livekit-server-sdk';
import { NextRequest, NextResponse } from 'next/server';

/**
 * @fileOverview Secure LiveKit Token Gateway
 * Authorizes citizens to join specific grid sectors.
 */

export async function GET(req: NextRequest) {
  const room = req.nextUrl.searchParams.get('room');
  const username = req.nextUrl.searchParams.get('username');

  if (!room || !username) {
    return NextResponse.json({ error: 'Missing room or username coordinates.' }, { status: 400 });
  }

  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const wsUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;

  if (!apiKey || !apiSecret || !wsUrl) {
    return NextResponse.json({ error: 'LiveKit server infrastructure not configured.' }, { status: 500 });
  }

  try {
    const at = new AccessToken(apiKey, apiSecret, {
      identity: username,
    });

    at.addGrant({ 
      roomJoin: true, 
      room: room,
      canPublish: true, // Permission logic for Phase 2/4 can be refined here
      canSubscribe: true 
    });

    return NextResponse.json({ token: await at.toJwt() });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to establish secure handshake.' }, { status: 500 });
  }
}
