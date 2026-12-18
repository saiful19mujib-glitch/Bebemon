import { auth } from '../firebase';
import { PokemonInstance, TradeListing, TradeOffer, TradeSnapshot } from '../types/game';

async function authHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Silakan masuk dengan Akun Google terlebih dahulu.');
  }
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || 'Permintaan Trade gagal diproses.');
  }
  return data;
}

export async function fetchTradeState(): Promise<TradeSnapshot> {
  const headers = await authHeaders();
  const res = await fetch('/api/trade/state', { headers });
  return parseJson<TradeSnapshot>(res);
}

export async function createTradeListing(
  pokemon: PokemonInstance,
  sellerName: string
): Promise<{ listing: TradeListing; snapshot: TradeSnapshot }> {
  const headers = await authHeaders();
  const res = await fetch('/api/trade/listings', {
    method: 'POST',
    headers,
    body: JSON.stringify({ pokemon, sellerName }),
  });
  return parseJson<{ listing: TradeListing; snapshot: TradeSnapshot }>(res);
}

export async function cancelTradeListing(listingId: string): Promise<{ snapshot: TradeSnapshot }> {
  const headers = await authHeaders();
  const res = await fetch(`/api/trade/listings/${encodeURIComponent(listingId)}`, {
    method: 'DELETE',
    headers,
  });
  return parseJson<{ snapshot: TradeSnapshot }>(res);
}

export async function submitTradeOffer(
  listingId: string,
  offerCoins: number,
  buyerName: string
): Promise<{ offer: TradeOffer; deltaReserved: number; snapshot: TradeSnapshot }> {
  const headers = await authHeaders();
  const res = await fetch(`/api/trade/listings/${encodeURIComponent(listingId)}/offers`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ offerCoins, buyerName }),
  });
  return parseJson<{ offer: TradeOffer; deltaReserved: number; snapshot: TradeSnapshot }>(res);
}

export async function withdrawTradeOffer(
  listingId: string,
  offerId: string
): Promise<{ snapshot: TradeSnapshot }> {
  const headers = await authHeaders();
  const res = await fetch(
    `/api/trade/listings/${encodeURIComponent(listingId)}/offers/${encodeURIComponent(offerId)}`,
    {
      method: 'DELETE',
      headers,
    }
  );
  return parseJson<{ snapshot: TradeSnapshot }>(res);
}

export async function respondTradeOffer(
  listingId: string,
  offerId: string,
  action: 'ACCEPT' | 'REJECT'
): Promise<{ snapshot: TradeSnapshot }> {
  const headers = await authHeaders();
  const res = await fetch(
    `/api/trade/listings/${encodeURIComponent(listingId)}/offers/${encodeURIComponent(offerId)}/respond`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({ action }),
    }
  );
  return parseJson<{ snapshot: TradeSnapshot }>(res);
}

export async function ackTradeSettlements(settlementIds: string[]): Promise<TradeSnapshot> {
  const headers = await authHeaders();
  const res = await fetch('/api/trade/settlements/ack', {
    method: 'POST',
    headers,
    body: JSON.stringify({ settlementIds }),
  });
  return parseJson<TradeSnapshot>(res);
}
