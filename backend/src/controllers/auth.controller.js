import * as authService from "../services/auth.service.js";

export async function sendOtp(req, res, next) {
  try {
    const result = await authService.sendOtp(req.body.phone);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const result = await authService.verifyOtp(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

