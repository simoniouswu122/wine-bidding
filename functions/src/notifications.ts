import * as admin from "firebase-admin";

/**
 * Send a push notification to a user about a bid match.
 */
export async function sendBidMatchNotification(
  db: admin.firestore.Firestore,
  userId: string,
  wineName: string,
  winePrice: number
): Promise<void> {
  // Get user's push token (stored in users collection)
  const userDoc = await db.collection("users").doc(userId).get();
  const userData = userDoc.data();

  if (!userData?.pushToken) {
    console.log(`No push token for user ${userId}, skipping notification.`);
    return;
  }

  const message: admin.messaging.Message = {
    token: userData.pushToken,
    notification: {
      title: "Bid Matched!",
      body: `${wineName} is now available at $${winePrice.toFixed(2)} — at or below your max price!`,
    },
    data: {
      type: "bid_match",
      wineName,
      winePrice: winePrice.toString(),
    },
  };

  try {
    await admin.messaging().send(message);
    console.log(`Notification sent to user ${userId} for ${wineName}`);
  } catch (error) {
    console.error(`Failed to send notification to user ${userId}:`, error);
  }
}
