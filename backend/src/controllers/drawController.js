import DrawService from '../services/draws/DrawService.js';

/**
 * Draw Controller
 * Handles HTTP requests for draw endpoints
 */

/**
 * Get draw by ID
 * GET /api/v1/draws/:drawId
 */
export const getDrawById = async (req, res, next) => {
  try {
    const { drawId } = req.params;
    const draw = await DrawService.getDrawById(drawId);

    res.status(200).json({
      success: true,
      data: {
        draw,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get upcoming draws
 * GET /api/v1/draws/upcoming
 */
export const getUpcomingDraws = async (req, res, next) => {
  try {
    const draws = await DrawService.getUpcomingDraws();

    res.status(200).json({
      success: true,
      data: {
        draws,
      },
    });
  } catch (error) {
    next(error);
  }
};

