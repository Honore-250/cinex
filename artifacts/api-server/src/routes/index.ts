import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tmdbRouter from "./tmdb";
import watchlistRouter from "./watchlist";
import shareRouter from "./share";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(tmdbRouter);
router.use(watchlistRouter);
router.use(shareRouter);
router.use(adminRouter);

export default router;
