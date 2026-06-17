'use server';

import { prisma } from './prisma';

const VIP_CLUBS = [
  'Manchester United', 'Liverpool', 'Chelsea', 'Arsenal', 'Manchester City', 
  'Tottenham', 'Aston Villa', 'Newcastle', 'Everton', 'Leicester', 'West Ham',
  'Real Madrid', 'Barcelona', 'Atletico', 'Sevilla', 'Valencia', 'Villarreal', 'Real Sociedad', 'Athletic',
  'Juventus', 'AC Milan', 'Inter Milan', 'Napoli', 'Roma', 'Lazio', 'Fiorentina', 'Atalanta',
  'Bayern', 'Dortmund', 'Leverkusen', 'Leipzig', 'Schalke', 'Eintracht', 'Wolfsburg',
  'Paris', 'Lyon', 'Marseille', 'Monaco', 'Lille',
  'Ajax', 'PSV', 'Porto', 'Benfica', 'Sporting', 'Galatasaray', 'Fenerbahce', 'Besiktas',
  'Ahly', 'Zamalek', 'Hilal', 'Nassr', 'Ittihad', 'Boca Juniors', 'River Plate', 'Flamengo', 'Santos', 'Palmeiras'
];

export async function getRandomPlayer(difficulty: 'easy' | 'medium' | 'hard' = 'medium', isRetired: boolean = false) {
  
  const easyClubs = VIP_CLUBS.slice(0, 15); 
  const mediumClubs = VIP_CLUBS.slice(0, 35); 
  const hardClubs = VIP_CLUBS; 

  let AND_clause: any[] = [];

  if (isRetired) {
    AND_clause.push({ transfers: { some: { toClubName: 'اعتزال / بدون نادٍ' } } });
  } else {
    AND_clause.push({ transfers: { some: {} } });
    AND_clause.push({ transfers: { none: { toClubName: 'اعتزال / بدون نادٍ' } } });
  }

  let targetClubs = hardClubs;
  if (difficulty === 'easy') targetClubs = easyClubs;
  if (difficulty === 'medium') targetClubs = mediumClubs;

  // إضافة as const لحل مشكلة TypeScript
  const clubConditions = targetClubs.flatMap(club => [
    { transfers: { some: { fromClubName: { contains: club, mode: 'insensitive' as const } } } },
    { transfers: { some: { toClubName: { contains: club, mode: 'insensitive' as const } } } }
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
  
  // إضافة as const لحل مشكلة TypeScript
  const vipConditions = VIP_CLUBS.flatMap(club => [
    { transfers: { some: { fromClubName: { contains: club, mode: 'insensitive' as const } } } },
    { transfers: { some: { toClubName: { contains: club, mode: 'insensitive' as const } } } }
  ]);

  const players = await prisma.player.findMany({
    where: {
      AND: [
        { name: { contains: query, mode: 'insensitive' as const } },
        { OR: vipConditions } 
      ]
    },
    select: { id: true, name: true, nationality: true },
    take: 15, 
  });

  return players;
}