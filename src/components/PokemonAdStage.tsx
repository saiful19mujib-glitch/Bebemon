import React, { useEffect, useMemo, useRef } from 'react';
import { AREAS, POKEMON_SPECIES, REGULAR_POKEMON_LIST, getTypeBadgeColor } from '../data/gameData';
import { PokemonSpecies } from '../types/game';
import { getCachedAsset } from '../utils/imageCache';

interface PokemonAdStageProps {
  secondsLeft: number;
  totalDuration?: number;
}

export const PokemonAdStage: React.FC<PokemonAdStageProps> = ({
  secondsLeft,
  totalDuration = 30,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Pilih 6 Pokémon acak yang berbeda untuk 6 siklus (masing-masing 5 detik)
  const chosenSpeciesList = useMemo<PokemonSpecies[]>(() => {
    const pool = REGULAR_POKEMON_LIST.filter((sp) => !sp.summonOnly);
    // Shuffle pool
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 6);
  }, []);

  // Hitung index Pokémon aktif (0 sampai 5)
  const elapsed = Math.max(0, totalDuration - secondsLeft);
  const currentIndex = Math.min(5, Math.floor(elapsed / 5));
  const activeSpecies = chosenSpeciesList[currentIndex] || chosenSpeciesList[0] || POKEMON_SPECIES.pikachu;
  const currentStepTime = elapsed % 5; // 0..5 detik dalam slot aktif

  // State runtime patroli untuk kanvas
  const patrolRef = useRef({
    xProgress: 0.25, // 0..1
    direction: 1, // 1 ke kanan, -1 ke kiri
    facingLeft: false,
    speciesId: activeSpecies.id,
  });

  // Perbarui jika spesies berubah
  useEffect(() => {
    patrolRef.current.speciesId = activeSpecies.id;
  }, [activeSpecies.id]);

  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const canvas = canvasRef.current;
      if (!canvas) {
        animId = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        animId = requestAnimationFrame(render);
        return;
      }

      const w = canvas.width;
      const h = canvas.height;

      // 1. UPDATE GERAKAN PATROLI
      const patrol = patrolRef.current;
      const speed = 0.16; // kecepatan gerak horizontal
      patrol.xProgress += patrol.direction * speed * dt;

      if (patrol.xProgress > 0.82) {
        patrol.xProgress = 0.82;
        patrol.direction = -1;
        patrol.facingLeft = true;
      } else if (patrol.xProgress < 0.18) {
        patrol.xProgress = 0.18;
        patrol.direction = 1;
        patrol.facingLeft = false;
      }

      // 2. GAMBAR LATAR BELAKANG MINIATUR PADANG RUMPUT
      ctx.clearRect(0, 0, w, h);

      // Langit biru cerah petualangan
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.65);
      skyGrad.addColorStop(0, '#7DD3FC');
      skyGrad.addColorStop(0.6, '#BAE6FD');
      skyGrad.addColorStop(1, '#E0F2FE');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h * 0.65);

      // Matahari lembut
      ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
      ctx.beginPath();
      ctx.arc(w * 0.86, h * 0.22, 34, 0, Math.PI * 2);
      ctx.fill();

      // Awan halus
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      const cloudX = ((now * 0.015) % (w + 140)) - 70;
      ctx.beginPath();
      ctx.arc(cloudX, h * 0.18, 18, 0, Math.PI * 2);
      ctx.arc(cloudX + 22, h * 0.15, 24, 0, Math.PI * 2);
      ctx.arc(cloudX + 44, h * 0.18, 18, 0, Math.PI * 2);
      ctx.fill();

      // Bukit kejauhan (lapisan 1)
      ctx.fillStyle = '#86EFAC';
      ctx.beginPath();
      ctx.ellipse(w * 0.3, h * 0.64, w * 0.45, h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w * 0.82, h * 0.62, w * 0.4, h * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bukit sedang (lapisan 2)
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(w * 0.55, h * 0.70, w * 0.5, h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tanah padang rumput depan (lapisan 3)
      const grassGrad = ctx.createLinearGradient(0, h * 0.62, 0, h);
      grassGrad.addColorStop(0, '#22C55E');
      grassGrad.addColorStop(0.4, '#16A34A');
      grassGrad.addColorStop(1, '#15803D');
      ctx.fillStyle = grassGrad;
      ctx.fillRect(0, h * 0.62, w, h * 0.38);

      // Garis kontur jalan setapak lembut di padang rumput
      ctx.fillStyle = 'rgba(217, 119, 6, 0.14)';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.82, w * 0.48, h * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Titik bunga liar & rumpun rumput hiasan
      ctx.fillStyle = '#FEF08A';
      for (let i = 0; i < 7; i++) {
        const fx = (w * 0.1) + i * (w * 0.13);
        const fy = h * 0.88 + ((i * 17) % 14);
        ctx.beginPath();
        ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#F472B6';
      for (let i = 0; i < 6; i++) {
        const fx = (w * 0.15) + i * (w * 0.14);
        const fy = h * 0.92 + ((i * 19) % 12);
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. GAMBAR POKÉMON DENGAN ANIMASI LANGKAH & BAYANGAN
      const sp = activeSpecies;
      const targetX = patrol.xProgress * w;
      const groundY = h * 0.76;
      const bob = Math.sin(now * 0.008) * 4.5;
      const spriteSize = Math.max(64, Math.min(108, sp.spriteSize || 76));

      // Aura bos jika berstatus bos
      if (sp.isBoss) {
        const aura = ctx.createRadialGradient(targetX, groundY - spriteSize * 0.4, 8, targetX, groundY - spriteSize * 0.4, spriteSize * 0.65);
        aura.addColorStop(0, 'rgba(245, 158, 11, 0.45)');
        aura.addColorStop(0.7, 'rgba(217, 78, 65, 0.22)');
        aura.addColorStop(1, 'rgba(217, 78, 65, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(targetX, groundY - spriteSize * 0.4, spriteSize * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bayangan dinamis di tanah
      ctx.fillStyle = 'rgba(21, 128, 61, 0.45)';
      ctx.beginPath();
      ctx.ellipse(targetX, groundY + 6, spriteSize * 0.38, spriteSize * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(targetX, groundY + 6, spriteSize * 0.30, spriteSize * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();

      // Gambar sprite Pokémon
      const img = getCachedAsset(sp.spritePath, true);
      if (img && img.width > 0) {
        ctx.save();
        ctx.translate(targetX, groundY - spriteSize * 0.42 + bob);
        if (patrol.facingLeft) {
          ctx.scale(-1, 1);
        }
        ctx.drawImage(img, -spriteSize / 2, -spriteSize / 2, spriteSize, spriteSize);
        ctx.restore();
      } else {
        // Fallback visual jika asset sedang dimuat
        ctx.fillStyle = '#D94E41';
        ctx.beginPath();
        ctx.arc(targetX, groundY - spriteSize * 0.42 + bob, spriteSize * 0.32, 0, Math.PI * 2);
        ctx.fill();
      }

      // Jejak debu langkah kecil saat melangkah
      if (Math.sin(now * 0.008) > 0.8) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        const dustOffsetX = patrol.facingLeft ? 14 : -14;
        ctx.beginPath();
        ctx.arc(targetX + dustOffsetX, groundY + 4, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [activeSpecies]);

  const area = AREAS[activeSpecies.habitatArea] || AREAS.area_0;

  return (
    <div className="w-full flex flex-col gap-2">
      {/* Kanvas Padang Rumput 16:9 Miniatur */}
      <div className="relative w-full aspect-video sm:h-52 rounded-xl border border-[#4A3728]/40 overflow-hidden shadow-inner bg-[#7DD3FC]">
        <canvas
          ref={canvasRef}
          width={480}
          height={270}
          className="w-full h-full object-cover block"
        />

        {/* Indikator Urutan Pokémon (Kiri Atas) */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#2B2118]/85 text-white border border-[#4A3728] shadow-md backdrop-blur-xs">
          <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
          <span className="text-xs font-bold tabular-nums">
            Pokémon {currentIndex + 1}/6
          </span>
          <span className="text-[10px] text-[#D9CCB4]">· Berganti tiap 5 dtk</span>
        </div>

        {/* Indikator Hitung Mundur Sisa Siklus Aktif (Kanan Atas) */}
        <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-[#2B2118]/85 text-[#FCD34D] text-xs font-bold border border-[#4A3728] tabular-nums">
          {5 - currentStepTime}s
        </div>

        {/* Badge Nama & Spesifikasi Pokémon Aktif (Bawah Tengah) */}
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#2B2118]/90 text-white border border-[#4A3728] shadow-lg backdrop-blur-xs max-w-[92%]">
          <span className="text-xs font-bold text-[#FCD34D] truncate">
            {activeSpecies.isBoss ? 'BOS · ' : ''}
            {activeSpecies.name}
          </span>
          <span className="text-[11px] text-[#D9CCB4] hidden xs:inline">·</span>
          <div className="flex items-center gap-1 shrink-0">
            {activeSpecies.types.map((t) => (
              <span
                key={t}
                className="text-[10px] font-bold px-1.5 py-0.2 rounded text-white"
                style={{ backgroundColor: getTypeBadgeColor(t) }}
              >
                {t}
              </span>
            ))}
          </div>
          <span className="text-[10px] text-[#E5D8BC] truncate hidden sm:inline">
            · Area {area.code} ({area.name})
          </span>
        </div>
      </div>
    </div>
  );
};
