import { RoastEvent } from '../../types';

export const notificationService = {
  async notifyRoast(event: RoastEvent): Promise<void> {
    // TODO: Wire Firebase Cloud Messaging after Android dev-client credentials are configured.
    console.log('[Mock notification]', event.message);
  },
};
