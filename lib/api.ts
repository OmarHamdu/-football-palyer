'use server';

import { prisma } from './prisma';

// قائمة أندية النخبة (VIP) - أي لاعب ملبستش تيشيرت نادي من دول هيتم استبعاده تماماً
const VIP_CLUBS = [
  // إنجلترا
  'Manchester United', 'Liverpool', 'Chelsea', 'Arsenal', 'Manchester City', 
  'Tottenham', 'Aston Villa', 'Newcastle', 'Everton', 'Leicester', 'West Ham',
  // إسبانيا
  'Real Madrid', 'Barcelona', 'Atletico', 'Sevilla', 'Valencia', 'Villarreal', 'Real Sociedad', 'Athletic',
  // إيطاليا
  'Juventus', 'AC Milan', 'Inter Milan', 'Napoli', 'Roma', 'Lazio', 'Fiorentina', 'Atalanta',
  // ألمانيا
  'Bayern', 'Dortmund', 'Leverkusen', 'Leipzig', 'Schalke', 'Eintracht', 'Wolfsburg',
  // فرنسا
  'Paris', 'Lyon', 'Marseille', 'Monaco', 'Lille',
  // أندية عالمية وعربية كبرى
  'Ajax', 'PSV', 'Porto', 'Benfica', 'Sporting', 'Galatasaray', 'Fenerbahce', 'Besiktas',
  'Ahly', 'Zamalek', 'Hilal', 'Nassr', 'Ittihad', 'Boca Juniors', 'River Plate', 'Flamengo', 'Santos', 'Palmeiras'
];

export async function getRandomPlayer(difficulty: 'easy' | 'medium' | 'hard' = 'medium', isRetired: boolean = false) {
  
  // تقسيم الأندية حسب الصعوبة من قائمة الـ VIP
  const easyClubs = VIP_CLUBS.slice(0, 15); // أشهر 15 نادي في العالم
  const mediumClubs = VIP_CLUBS.slice(0, 35); // أشهر 35 نادي
  const hardClubs = VIP_CLUBS; // كل أندية الـ VIP للوضع الصعب

  let AND_clause: any[] = [];

  // فلترة المعتزلين والحاليين
  if (isRetired) {
    AND_clause.push({ transfers: { some: { toClubName: 'اعتزال / بدون نادٍ' } } });
  } else {
    AND_clause.push({ transfers: { some: {} } });
    AND_clause.push({ transfers: { none: { toClubName: 'اعتزال / بدون نادٍ' } } });
  }

  // تحديد الأندية المستهدفة حسب الصعوبة
  let targetClubs = hardClubs;
  if (difficulty === 'easy') targetClubs = easyClubs;
  if (difficulty === 'medium') targetClubs = mediumClubs;

  // الفلتر الصارم: لازم اللاعب يكون مر على نادي من الأندية دي
  const clubConditions = targetClubs.flatMap(club => [
    { transfers: { some: { fromClubName: { contains: club, mode: 'insensitive' } } } },
    { transfers: { some: { toClubName: { contains: club, mode: 'insensitive' } } } }
  ]);

  AND_clause.push({ OR: clubConditions });

  const count = await prisma.player.count({
    where: { AND: AND_clause }
  });

  if (count === 0) return null;

  const skip = Math.floor(Math.random() * count);

  const player = await prisma.player.findFirst({
    where: { AND: AND_clause },
    skip: skip,
    include: {
      transfers: {
        orderBy: {
          transferDate: 'asc', 
        },
      },
    },
  });

  return player;
}

export async function searchPlayers(query: string) {
  if (!query || query.length < 2) return [];
  
  // نفس الفلتر الصارم للبحث: عشان ميظهرلكش أي لاعب مجهول في القائمة المنسدلة
  const vipConditions = VIP_CLUBS.flatMap(club => [
    { transfers: { some: { fromClubName: { contains: club, mode: 'insensitive' } } } },
    { transfers: { some: { toClubName: { contains: club, mode: 'insensitive' } } } }
  ]);

  const players = await prisma.player.findMany({
    where: {
      AND: [
        { name: { contains: query, mode: 'insensitive' } },
        { OR: vipConditions } // إجبار البحث على قائمة الـ VIP فقط
      ]
    },
    select: { id: true, name: true, nationality: true },
    take: 15, 
  });

  return players;
}