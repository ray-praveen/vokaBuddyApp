import { MODES } from "../utils/constants.js";

export function getModes(req, res) {
  res.json({
    modes: Object.entries(MODES).map(([id, config]) => ({
      id,
      ...config
    }))
  });
}

