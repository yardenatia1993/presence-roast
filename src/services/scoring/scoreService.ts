import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { DEFAULT_SCORES } from '../../constants/mockData';
import { Score } from '../../types';
import { FIRESTORE_COLLECTIONS } from '../firebase/collections';
import { firebaseDb, isFirebaseConfigured } from '../firebase/firebase';

let mockScores: Score[] = [...DEFAULT_SCORES];

function ensureMockScores(groupId: string, memberIds: string[]): Score[] {
  memberIds.forEach((userId) => {
    const hasScore = mockScores.some((score) => score.groupId === groupId && score.userId === userId);
    if (!hasScore) {
      mockScores.push({
        userId,
        groupId,
        cleanSeconds: 0,
        violations: 0,
        points: 100,
      });
    }
  });

  return mockScores.filter((score) => score.groupId === groupId);
}

function mapScore(data: Record<string, unknown>): Score {
  return {
    userId: String(data.userId ?? ''),
    groupId: String(data.groupId ?? ''),
    cleanSeconds: Number(data.cleanSeconds ?? 0),
    violations: Number(data.violations ?? 0),
    points: Number(data.points ?? 100),
  };
}

function getScoreDocId(userId: string, groupId: string): string {
  return `${groupId}_${userId}`;
}

async function findFirebaseScore(userId: string, groupId: string) {
  if (!firebaseDb) {
    return null;
  }

  const scoreRef = doc(firebaseDb, FIRESTORE_COLLECTIONS.scores, getScoreDocId(userId, groupId));
  const scoreSnapshot = await getDoc(scoreRef);

  if (scoreSnapshot.exists()) {
    return {
      ref: scoreRef,
      score: mapScore(scoreSnapshot.data()),
    };
  }

  const snapshot = await getDocs(
    query(
      collection(firebaseDb, FIRESTORE_COLLECTIONS.scores),
      where('groupId', '==', groupId),
    ),
  );

  const firstDoc = snapshot.docs.find((item) => String(item.data().userId ?? '') === userId);
  return firstDoc
    ? {
        ref: firstDoc.ref,
        score: mapScore(firstDoc.data()),
      }
    : null;
}

export const scoreService = {
  async getScoresForGroup(groupId: string, memberIds: string[] = []): Promise<Score[]> {
    if (isFirebaseConfigured && firebaseDb) {
      const snapshot = await getDocs(
        query(collection(firebaseDb, FIRESTORE_COLLECTIONS.scores), where('groupId', '==', groupId)),
      );
      return snapshot.docs.map((doc) => mapScore(doc.data()));
    }

    return ensureMockScores(groupId, memberIds);
  },

  async recordViolation(userId: string, groupId: string): Promise<Score> {
    if (isFirebaseConfigured && firebaseDb) {
      const existing = await findFirebaseScore(userId, groupId);
      const previous = existing?.score ?? {
        userId,
        groupId,
        cleanSeconds: 0,
        violations: 0,
        points: 100,
      };
      const nextScore: Score = {
        ...previous,
        violations: previous.violations + 1,
        points: Math.max(0, previous.points - 18),
      };

      if (existing) {
        await setDoc(existing.ref, {
          userId: nextScore.userId,
          groupId: nextScore.groupId,
          cleanSeconds: nextScore.cleanSeconds,
          violations: nextScore.violations,
          points: nextScore.points,
        }, { merge: true });
      } else {
        await setDoc(
          doc(firebaseDb, FIRESTORE_COLLECTIONS.scores, getScoreDocId(userId, groupId)),
          nextScore,
          { merge: true },
        );
      }

      return nextScore;
    }

    ensureMockScores(groupId, [userId]);
    let updatedScore = mockScores.find((score) => score.groupId === groupId && score.userId === userId);
    updatedScore = {
      ...(updatedScore ?? { userId, groupId, cleanSeconds: 0, violations: 0, points: 100 }),
      violations: (updatedScore?.violations ?? 0) + 1,
      points: Math.max(0, (updatedScore?.points ?? 100) - 18),
    };

    mockScores = mockScores.map((score) => (
      score.groupId === groupId && score.userId === userId ? updatedScore : score
    ));

    return updatedScore;
  },

  async addCleanSeconds(userId: string, groupId: string, seconds: number): Promise<Score> {
    const safeSeconds = Math.max(0, Math.floor(seconds));

    if (isFirebaseConfigured && firebaseDb) {
      const existing = await findFirebaseScore(userId, groupId);
      const previous = existing?.score ?? {
        userId,
        groupId,
        cleanSeconds: 0,
        violations: 0,
        points: 100,
      };
      const nextScore: Score = {
        ...previous,
        cleanSeconds: previous.cleanSeconds + safeSeconds,
        points: previous.points + Math.floor(safeSeconds / 60),
      };

      if (existing) {
        await setDoc(existing.ref, {
          userId: nextScore.userId,
          groupId: nextScore.groupId,
          cleanSeconds: nextScore.cleanSeconds,
          violations: nextScore.violations,
          points: nextScore.points,
        }, { merge: true });
      } else {
        await setDoc(
          doc(firebaseDb, FIRESTORE_COLLECTIONS.scores, getScoreDocId(userId, groupId)),
          nextScore,
          { merge: true },
        );
      }

      return nextScore;
    }

    ensureMockScores(groupId, [userId]);
    let updatedScore = mockScores.find((score) => score.groupId === groupId && score.userId === userId);
    updatedScore = {
      ...(updatedScore ?? { userId, groupId, cleanSeconds: 0, violations: 0, points: 100 }),
      cleanSeconds: (updatedScore?.cleanSeconds ?? 0) + safeSeconds,
      points: (updatedScore?.points ?? 100) + Math.floor(safeSeconds / 60),
    };

    mockScores = mockScores.map((score) => (
      score.groupId === groupId && score.userId === userId ? updatedScore : score
    ));

    return updatedScore;
  },
};
