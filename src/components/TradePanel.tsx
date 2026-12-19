import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Coins,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { FUSION_FORMS, POKEMON_SPECIES } from '../data/gameData';
import {
  TRADE_ADMIN_FEES,
  TRADE_CATEGORY_LABELS,
  getTradeCategoryForSpecies,
  isFusionSpeciesId,
} from '../shared/tradeRules';
import {
  FusionFormId,
  GameStateData,
  PokemonCategory,
  PokemonInstance,
  TradeListing,
} from '../types/game';

interface TradePanelProps {
  currentUid: string;
  gameState: GameStateData;
  listings: TradeListing[];
  busy: boolean;
  error: string | null;
  onRefresh: () => void;
  onCreateListing: (pokemon: PokemonInstance, source: 'team' | 'storage') => void;
  onCancelListing: (listingId: string) => void;
  onSubmitOffer: (listingId: string, offerCoins: number) => void;
  onWithdrawOffer: (listingId: string, offerId: string) => void;
  onRespondOffer: (listingId: string, offerId: string, action: 'ACCEPT' | 'REJECT') => void;
}

type TradeSubTab = 'MARKET' | 'SELL' | 'MY_OFFERS';

const CATEGORY_BADGE_CLASS: Record<PokemonCategory, string> = {
  basic: 'bg-[#E5D8BC] text-[#4A3728] border-[#D9CCB4]',
  median: 'bg-[#DBEAFE] text-[#1D4ED8] border-[#93C5FD]',
  strong: 'bg-[#FEF3C7] text-[#B45309] border-[#F59E0B]',
};

export const TradePanel: React.FC<TradePanelProps> = ({
  currentUid,
  gameState,
  listings,
  busy,
  error,
  onRefresh,
  onCreateListing,
  onCancelListing,
  onSubmitOffer,
  onWithdrawOffer,
  onRespondOffer,
}) => {
  const [subTab, setSubTab] = useState<TradeSubTab>('MARKET');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | PokemonCategory>('ALL');
  const [biddingListingId, setBiddingListingId] = useState<string | null>(null);
  const [offerInput, setOfferInput] = useState<string>('0');

  const otherListings = useMemo(
    () => listings.filter((l) => l.sellerUid !== currentUid),
    [listings, currentUid]
  );

  const myListings = useMemo(
    () => listings.filter((l) => l.sellerUid === currentUid),
    [listings, currentUid]
  );

  const incomingOfferCount = useMemo(
    () => myListings.reduce((sum, l) => sum + l.offers.length, 0),
    [myListings]
  );

  const myOffers = useMemo(() => {
    const items: Array<{ listing: TradeListing; offer: TradeListing['offers'][number] }> = [];
    for (const l of otherListings) {
      for (const o of l.offers) {
        if (o.buyerUid === currentUid) {
          items.push({ listing: l, offer: o });
        }
      }
    }
    return items;
  }, [otherListings, currentUid]);

  const filteredMarketListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return otherListings.filter((l) => {
      if (categoryFilter !== 'ALL' && l.category !== categoryFilter) return false;
      if (!q) return true;
      const spName = l.speciesName.toLowerCase();
      const nick = (l.pokemon.nickname || '').toLowerCase();
      const seller = l.sellerName.toLowerCase();
      return spName.includes(q) || nick.includes(q) || seller.includes(q);
    });
  }, [otherListings, searchQuery, categoryFilter]);

  const ownedCandidates = useMemo(() => {
    const items: Array<{
      pokemon: PokemonInstance;
      source: 'storage' | 'team';
      name: string;
      spritePath: string;
      category: PokemonCategory | null;
      isFusion: boolean;
      disabledReason: string | null;
    }> = [];

    const pushEntry = (poke: PokemonInstance, source: 'storage' | 'team') => {
      const sp = POKEMON_SPECIES[poke.speciesId];
      const fusionDef = FUSION_FORMS[poke.speciesId as FusionFormId];
      const isFusion = isFusionSpeciesId(poke.speciesId) || Boolean(fusionDef) || !sp;
      const category = getTradeCategoryForSpecies(poke.speciesId);

      let disabledReason: string | null = null;
      if (isFusion || !category) {
        disabledReason = 'Pokémon Fusion tidak dapat dijual di Trade.';
      } else if (poke.uid === gameState.workerPokemonUid) {
        disabledReason = 'Sedang bekerja di Kebun (istirahatkan dulu di Rumah).';
      } else if (poke.uid === gameState.guardPokemonUid) {
        disabledReason = 'Sedang menjaga Rumah (istirahatkan dulu di Rumah).';
      } else if (source === 'team' && gameState.team.length <= 1) {
        disabledReason = 'Minimal 1 Pokémon harus tetap berada di Tim utama.';
      }

      items.push({
        pokemon: poke,
        source,
        name: poke.nickname?.trim() || sp?.name || fusionDef?.name || poke.speciesId,
        spritePath: sp?.spritePath || fusionDef?.spritePath || '',
        category,
        isFusion,
        disabledReason,
      });
    };

    for (const p of gameState.storage) {
      pushEntry(p, 'storage');
    }
    for (const p of gameState.team) {
      pushEntry(p, 'team');
    }
    return items;
  }, [gameState.storage, gameState.team, gameState.workerPokemonUid, gameState.guardPokemonUid]);

  const openBidEditor = (listing: TradeListing) => {
    soundEngine.playClick();
    const myExisting = listing.offers.find((o) => o.buyerUid === currentUid);
    setBiddingListingId((prev) => (prev === listing.listingId ? null : listing.listingId));
    setOfferInput(String(myExisting ? myExisting.offerCoins : 0));
  };

  return (
    <div className="space-y-3">
      {/* Banner Aturan Biaya Admin & Saldo */}
      <div className="p-3 rounded-xl bg-[#EFE6D2]/90 border border-[#D9CCB4] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="space-y-0.5 min-w-0">
          <div className="font-bold text-[#4A3728] flex items-center gap-1.5">
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
            <span>Pasar Trade Pokémon (Penawaran Pembeli)</span>
          </div>
          <div className="text-[#7A6652] leading-snug tabular-nums">
            Biaya Admin pembeli saat disetujui: <strong>Basic 10.000</strong> ·{' '}
            <strong>Median 25.000</strong> · <strong>Strong 50.000 Koin</strong> (Non-Fusion).
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] font-bold text-[#B45309] tabular-nums">
            <Coins className="w-3.5 h-3.5" />
            <span>{gameState.coins.toLocaleString('id-ID')} Koin</span>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              soundEngine.playClick();
              onRefresh();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
            <span>Segarkan</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="px-3 py-2 rounded-lg bg-[#FEE2E2] border border-[#FCA5A5] text-xs font-semibold text-[#B91C1C]">
          {error}
        </div>
      )}

      {/* Sub-Navigasi Trade */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setSubTab('MARKET');
          }}
          className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap tabular-nums ${
            subTab === 'MARKET'
              ? 'bg-[#4A3728] border-[#3A2B1F] text-[#FFFBEB]'
              : 'bg-[#FFFDF8] border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2]'
          }`}
        >
          Pasar Etalase ({otherListings.length})
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setSubTab('SELL');
          }}
          className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap tabular-nums ${
            subTab === 'SELL'
              ? 'bg-[#4A3728] border-[#3A2B1F] text-[#FFFBEB]'
              : 'bg-[#FFFDF8] border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2]'
          }`}
        >
          Jual &amp; Tawaran Masuk ({myListings.length}
          {incomingOfferCount > 0 ? ` · ${incomingOfferCount} Tawaran` : ''})
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setSubTab('MY_OFFERS');
          }}
          className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap tabular-nums ${
            subTab === 'MY_OFFERS'
              ? 'bg-[#4A3728] border-[#3A2B1F] text-[#FFFBEB]'
              : 'bg-[#FFFDF8] border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2]'
          }`}
        >
          Tawaran Saya ({myOffers.length})
        </button>
      </div>

      {/* TAB 1: PASAR ETALASE */}
      {subTab === 'MARKET' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-[#7A6652] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama Pokémon atau penjual..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-xs text-[#4A3728] focus:outline-none focus:border-[#D97706]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {(['ALL', 'basic', 'median', 'strong'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setCategoryFilter(cat);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-[#D97706] border-[#B45309] text-white'
                      : 'bg-[#FFFDF8] border-[#D9CCB4] text-[#7A6652] hover:bg-[#EFE6D2]'
                  }`}
                >
                  {cat === 'ALL' ? 'Semua' : TRADE_CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>

          {filteredMarketListings.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4] text-center text-xs text-[#7A6652]">
              Belum ada Pokémon pemain lain di etalase Trade yang cocok dengan filter ini.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredMarketListings.map((listing) => {
                const sp = POKEMON_SPECIES[listing.pokemon.speciesId];
                const displayName = listing.pokemon.nickname?.trim() || listing.speciesName;
                const myExistingOffer = listing.offers.find((o) => o.buyerUid === currentUid);
                const isBidding = biddingListingId === listing.listingId;

                const parsedInput = Math.max(0, Math.floor(Number(offerInput) || 0));
                const totalBuyerCost = parsedInput + listing.adminFee;
                const prevReserved = myExistingOffer ? myExistingOffer.totalReserved : 0;
                const additionalCoinsNeeded = totalBuyerCost - prevReserved;
                const insufficientCoins = additionalCoinsNeeded > gameState.coins;

                return (
                  <div
                    key={listing.listingId}
                    className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {sp?.spritePath && (
                          <img
                            src={sp.spritePath}
                            alt={displayName}
                            className="w-12 h-12 object-contain shrink-0"
                          />
                        )}
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-bold text-[#4A3728] truncate">
                              {displayName}
                            </span>
                            <span className="text-xs font-bold text-[#7A6652] tabular-nums">
                              Lv.{listing.pokemon.level}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                                CATEGORY_BADGE_CLASS[listing.category]
                              }`}
                            >
                              {TRADE_CATEGORY_LABELS[listing.category]}
                            </span>
                          </div>
                          <div className="text-xs text-[#7A6652] tabular-nums">
                            HP {listing.pokemon.maxHp} · ATK {listing.pokemon.atk} · DEF{' '}
                            {listing.pokemon.def} · SPD {listing.pokemon.spd}
                          </div>
                          <div className="text-xs text-[#7A6652] tabular-nums">
                            Penjual: <strong className="text-[#4A3728]">{listing.sellerName}</strong> ·{' '}
                            Admin: <strong className="text-[#B45309]">{listing.adminFee.toLocaleString('id-ID')} Koin</strong> ·{' '}
                            {listing.offers.length} Penawar
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {myExistingOffer && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              soundEngine.playClick();
                              onWithdrawOffer(listing.listingId, myExistingOffer.offerId);
                            }}
                            className="px-2.5 py-2 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#D94E41] hover:bg-[#FEE2E2] disabled:opacity-50 cursor-pointer"
                          >
                            Batal Tawaran
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => openBidEditor(listing)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-50 cursor-pointer"
                        >
                          <Tag className="w-3.5 h-3.5" />
                          <span>{myExistingOffer ? 'Ubah Tawaran' : 'Tawar Harga'}</span>
                        </button>
                      </div>
                    </div>

                    {myExistingOffer && !isBidding && (
                      <div className="px-3 py-1.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs text-[#065F46] tabular-nums">
                        Tawaran Anda aktif: <strong>{myExistingOffer.offerCoins.toLocaleString('id-ID')} Koin</strong>{' '}
                        (Total ditahan incl. admin: {myExistingOffer.totalReserved.toLocaleString('id-ID')} Koin)
                      </div>
                    )}

                    {isBidding && (
                      <div className="p-3 rounded-xl bg-[#EFE6D2]/80 border border-[#D9CCB4] space-y-2.5">
                        <div className="flex flex-wrap items-end gap-2">
                          <div className="flex-1 min-w-[160px]">
                            <label className="block text-xs font-semibold text-[#4A3728] mb-1">
                              Harga Tawaran Pembeli (Min. 0 Koin)
                            </label>
                            <input
                              type="number"
                              min={0}
                              step={1000}
                              value={offerInput}
                              onChange={(e) => setOfferInput(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-sm font-bold text-[#4A3728] tabular-nums focus:outline-none focus:border-[#D97706]"
                            />
                          </div>
                          <div className="flex items-center gap-1.5">
                            {[0, 5000, 15000, 50000].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => {
                                  soundEngine.playClick();
                                  setOfferInput(String(preset));
                                }}
                                className="px-2 py-2 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer tabular-nums"
                              >
                                {preset === 0 ? '0' : `${preset / 1000}k`}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="p-2.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs space-y-1 tabular-nums">
                          <div className="flex justify-between text-[#7A6652]">
                            <span>Harga Tawaran (diterima penjual):</span>
                            <span className="font-semibold text-[#4A3728]">
                              {parsedInput.toLocaleString('id-ID')} Koin
                            </span>
                          </div>
                          <div className="flex justify-between text-[#7A6652]">
                            <span>Biaya Admin ({TRADE_CATEGORY_LABELS[listing.category]}):</span>
                            <span className="font-semibold text-[#B45309]">
                              +{listing.adminFee.toLocaleString('id-ID')} Koin
                            </span>
                          </div>
                          <div className="border-t border-[#E5D8BC] pt-1 flex justify-between font-bold text-[#4A3728]">
                            <span>Total Dibayar Pembeli:</span>
                            <span className="text-[#2F855A]">
                              {totalBuyerCost.toLocaleString('id-ID')} Koin
                            </span>
                          </div>
                        </div>

                        {insufficientCoins && (
                          <div className="text-xs font-semibold text-[#D94E41] tabular-nums">
                            Koin tidak mencukupi (butuh tambahan{' '}
                            {additionalCoinsNeeded.toLocaleString('id-ID')} Koin).
                          </div>
                        )}

                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setBiddingListingId(null);
                            }}
                            className="px-3 py-2 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            disabled={busy || insufficientCoins}
                            onClick={() => {
                              soundEngine.playClick();
                              onSubmitOffer(listing.listingId, parsedInput);
                              setBiddingListingId(null);
                            }}
                            className="px-4 py-2 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                          >
                            {myExistingOffer ? 'Simpan Perubahan' : 'Kirim Tawaran'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: JUAL & TAWARAN MASUK */}
      {subTab === 'SELL' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-display text-xs font-bold uppercase tracking-wide text-[#7A6652]">
              Etalase Aktif Anda ({myListings.length}/12)
            </h3>

            {myListings.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4] text-xs text-[#7A6652] text-center">
                Anda belum memajang Pokémon di etalase Trade. Pilih Pokémon di bawah untuk mulai menjual.
              </div>
            ) : (
              myListings.map((listing) => {
                const sp = POKEMON_SPECIES[listing.pokemon.speciesId];
                const displayName = listing.pokemon.nickname?.trim() || listing.speciesName;
                const sortedOffers = [...listing.offers].sort((a, b) => b.offerCoins - a.offerCoins);

                return (
                  <div
                    key={listing.listingId}
                    className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        {sp?.spritePath && (
                          <img
                            src={sp.spritePath}
                            alt={displayName}
                            className="w-11 h-11 object-contain shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-[#4A3728] truncate">
                              {displayName}
                            </span>
                            <span className="text-xs font-bold text-[#7A6652] tabular-nums">
                              Lv.{listing.pokemon.level}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                                CATEGORY_BADGE_CLASS[listing.category]
                              }`}
                            >
                              {TRADE_CATEGORY_LABELS[listing.category]}
                            </span>
                          </div>
                          <div className="text-xs text-[#7A6652] tabular-nums">
                            Biaya Admin Pembeli: {listing.adminFee.toLocaleString('id-ID')} Koin ·{' '}
                            {sortedOffers.length} Tawaran Masuk
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          soundEngine.playClick();
                          onCancelListing(listing.listingId);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#D94E41] hover:bg-[#FEE2E2] disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Tarik</span>
                      </button>
                    </div>

                    {sortedOffers.length === 0 ? (
                      <div className="px-3 py-2 rounded-lg bg-[#EFE6D2]/60 text-xs text-[#7A6652]">
                        Menunggu penawaran harga dari pemain lain...
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {sortedOffers.map((offer) => (
                          <div
                            key={offer.offerId}
                            className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#EFE6D2]/80 border border-[#D9CCB4]"
                          >
                            <div className="min-w-0 text-xs space-y-0.5 tabular-nums">
                              <div className="font-bold text-[#4A3728] truncate">
                                {offer.buyerName} menawar{' '}
                                <span className="text-[#2F855A]">
                                  {offer.offerCoins.toLocaleString('id-ID')} Koin
                                </span>
                              </div>
                              <div className="text-[#7A6652]">
                                Anda terima: <strong>{offer.offerCoins.toLocaleString('id-ID')} Koin</strong> ·
                                Pembeli bayar total: {offer.totalReserved.toLocaleString('id-ID')} Koin
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => {
                                  soundEngine.playClick();
                                  onRespondOffer(listing.listingId, offer.offerId, 'REJECT');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#D94E41] hover:bg-[#FEE2E2] disabled:opacity-50 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Tolak</span>
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => {
                                  soundEngine.playClick();
                                  onRespondOffer(listing.listingId, offer.offerId, 'ACCEPT');
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-50 cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Terima</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-xs font-bold uppercase tracking-wide text-[#7A6652]">
              Pajang Pokémon Milik Anda
            </h3>
            {ownedCandidates.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4] text-xs text-[#7A6652] text-center">
                Belum ada Pokémon di penyimpanan atau tim.
              </div>
            ) : (
              <div className="space-y-2">
                {ownedCandidates.map((item) => {
                  const adminFee = item.category ? TRADE_ADMIN_FEES[item.category] : 0;
                  return (
                    <div
                      key={`${item.source}_${item.pokemon.uid}`}
                      className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.spritePath && (
                          <img
                            src={item.spritePath}
                            alt={item.name}
                            className="w-10 h-10 object-contain shrink-0"
                          />
                        )}
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-bold text-[#4A3728] truncate">
                              {item.name}
                            </span>
                            <span className="text-xs font-bold text-[#7A6652] tabular-nums">
                              Lv.{item.pokemon.level}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#EFE6D2] text-[11px] font-semibold text-[#7A6652]">
                              {item.source === 'team' ? 'Tim' : 'Simpanan'}
                            </span>
                            {item.category ? (
                              <span
                                className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                                  CATEGORY_BADGE_CLASS[item.category]
                                }`}
                              >
                                {TRADE_CATEGORY_LABELS[item.category]}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F3E8FF] border border-[#D8B4FE] text-[11px] font-bold text-[#7E22CE]">
                                <Sparkles className="w-3 h-3" />
                                Fusion
                              </span>
                            )}
                          </div>
                          {item.disabledReason ? (
                            <div className="text-xs text-[#D94E41]">{item.disabledReason}</div>
                          ) : (
                            <div className="text-xs text-[#7A6652] tabular-nums">
                              Biaya Admin Pembeli: {adminFee.toLocaleString('id-ID')} Koin · HP{' '}
                              {item.pokemon.maxHp} · ATK {item.pokemon.atk}
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={busy || Boolean(item.disabledReason)}
                        onClick={() => {
                          soundEngine.playClick();
                          onCreateListing(item.pokemon, item.source);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Pajang Jual</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: TAWARAN SAYA */}
      {subTab === 'MY_OFFERS' && (
        <div className="space-y-2.5">
          {myOffers.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4] text-center text-xs text-[#7A6652]">
              Anda belum mengirim penawaran harga pada Pokémon mana pun.
            </div>
          ) : (
            myOffers.map(({ listing, offer }) => {
              const sp = POKEMON_SPECIES[listing.pokemon.speciesId];
              const displayName = listing.pokemon.nickname?.trim() || listing.speciesName;
              return (
                <div
                  key={offer.offerId}
                  className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {sp?.spritePath && (
                      <img
                        src={sp.spritePath}
                        alt={displayName}
                        className="w-10 h-10 object-contain shrink-0"
                      />
                    )}
                    <div className="min-w-0 text-xs space-y-0.5 tabular-nums">
                      <div className="text-sm font-bold text-[#4A3728] truncate">
                        {displayName} Lv.{listing.pokemon.level} ·{' '}
                        <span className="text-xs font-semibold text-[#7A6652]">
                          Penjual: {listing.sellerName}
                        </span>
                      </div>
                      <div className="text-[#7A6652]">
                        Tawaran Anda:{' '}
                        <strong className="text-[#2F855A]">
                          {offer.offerCoins.toLocaleString('id-ID')} Koin
                        </strong>{' '}
                        + Admin {offer.adminFee.toLocaleString('id-ID')} Koin ={' '}
                        <strong className="text-[#4A3728]">
                          {offer.totalReserved.toLocaleString('id-ID')} Koin
                        </strong>{' '}
                        ditahan
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setSubTab('MARKET');
                        setBiddingListingId(listing.listingId);
                        setOfferInput(String(offer.offerCoins));
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
                    >
                      Ubah
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        soundEngine.playClick();
                        onWithdrawOffer(listing.listingId, offer.offerId);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#D94E41] hover:bg-[#FEE2E2] disabled:opacity-50 cursor-pointer"
                    >
                      Batalkan
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
