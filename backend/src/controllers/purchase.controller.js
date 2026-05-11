import * as purchaseService from "../services/purchase.service.js";

export async function createOrder(req, res, next) {
  try {
    const result = await purchaseService.createPurchaseOrder({
      plan: req.body?.plan,
      method: req.body?.method,
      userId: req.user.id
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function verifyPurchase(req, res, next) {
  try {
    const result = await purchaseService.verifyPurchase({
      userId: req.user.id,
      receipt: req.body?.receipt,
      plan: req.body?.plan
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}
