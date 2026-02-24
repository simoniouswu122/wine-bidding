import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { findMatchingBids } from "./pricing";
import { sendBidMatchNotification } from "./notifications";
import { sendSaleEmail } from "./email";

admin.initializeApp();
const db = admin.firestore();

/**
 * Triggered when a new wine is created.
 * Checks all active bids for matches and sends notifications.
 */
export const onWineCreated = functions.firestore
  .document("wines/{wineId}")
  .onCreate(async (snap, context) => {
    const wineId = context.params.wineId;
    const wineData = snap.data();

    if (!wineData || wineData.status !== "active") {
      return;
    }

    // Only process deals (priced below reference)
    if (wineData.currentPrice >= wineData.referencePrice) {
      return;
    }

    const matches = await findMatchingBids(db, wineId, {
      name: wineData.name,
      vintage: wineData.vintage,
      region: wineData.region,
      grape: wineData.grape,
      currentPrice: wineData.currentPrice,
      referencePrice: wineData.referencePrice,
      status: wineData.status,
    });

    // Update matched bids and send notifications
    const batch = db.batch();
    for (const match of matches) {
      const bidRef = db.collection("bids").doc(match.bidId);
      batch.update(bidRef, {
        status: "matched",
        matchedWineId: wineId,
      });
    }
    await batch.commit();

    // Send notifications (outside batch since they're external calls)
    for (const match of matches) {
      await sendBidMatchNotification(
        db,
        match.userId,
        wineData.name,
        wineData.currentPrice
      );
    }

    console.log(
      `Wine ${wineId} matched ${matches.length} bid(s).`
    );
  });

/**
 * Triggered when a wine is updated (e.g., price change).
 * Re-checks bids if price decreased.
 */
export const onWineUpdated = functions.firestore
  .document("wines/{wineId}")
  .onUpdate(async (change, context) => {
    const wineId = context.params.wineId;
    const before = change.before.data();
    const after = change.after.data();

    if (!after) return;

    // Detect wine sold — before any other guards
    if (before.status !== "sold" && after.status === "sold") {
      const soldAt = new Date();

      // Send email notification
      try {
        await sendSaleEmail({
          wineName: after.name,
          vintage: after.vintage,
          salePrice: after.currentPrice,
          buyerName: after.buyerId || undefined,
          soldAt,
        });
      } catch (err) {
        console.error("Failed to send sale email:", err);
      }

      // Create transaction record
      try {
        await db.collection("transactions").add({
          wineId: wineId,
          wineName: after.name,
          vintage: after.vintage,
          region: after.region,
          buyPrice: after.referencePrice,
          sellPrice: after.currentPrice,
          profit: after.currentPrice - after.referencePrice,
          buyerId: after.buyerId || null,
          soldAt: admin.firestore.Timestamp.fromDate(soldAt),
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        console.log(`Transaction created for wine ${wineId}`);
      } catch (err) {
        console.error("Failed to create transaction:", err);
      }

      return;
    }

    if (after.status !== "active") {
      return;
    }

    // Only re-check if price decreased
    if (after.currentPrice >= before.currentPrice) {
      return;
    }

    // Only if it's a deal
    if (after.currentPrice >= after.referencePrice) {
      return;
    }

    const matches = await findMatchingBids(db, wineId, {
      name: after.name,
      vintage: after.vintage,
      region: after.region,
      grape: after.grape,
      currentPrice: after.currentPrice,
      referencePrice: after.referencePrice,
      status: after.status,
    });

    const batch = db.batch();
    for (const match of matches) {
      const bidRef = db.collection("bids").doc(match.bidId);
      batch.update(bidRef, {
        status: "matched",
        matchedWineId: wineId,
      });
    }
    await batch.commit();

    for (const match of matches) {
      await sendBidMatchNotification(
        db,
        match.userId,
        after.name,
        after.currentPrice
      );
    }

    console.log(
      `Wine ${wineId} price update matched ${matches.length} bid(s).`
    );
  });
