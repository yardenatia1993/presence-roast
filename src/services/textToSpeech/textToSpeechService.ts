export interface SpeechResult {
  spoken: boolean;
  reason?: string;
}

export const textToSpeechService = {
  async isAvailable(): Promise<boolean> {
    // TODO: Add expo-speech or another React Native TTS library when native dependencies are approved.
    return false;
  },

  async speak(message: string): Promise<SpeechResult> {
    const available = await this.isAvailable();

    if (!available) {
      console.log('[Mock TTS]', message);
      return {
        spoken: false,
        reason: 'TTS library is not installed yet; using mock fallback.',
      };
    }

    return {
      spoken: true,
    };
  },
};
