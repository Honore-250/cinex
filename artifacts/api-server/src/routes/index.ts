import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tmdbRouter from "./tmdb";
import watchlistRouter from "./watchlist";
import shareRouter from "./share";
import izisobanuyeRouter from "./izisobanuye";

const router: IRouter = Router();

router.use(healthRouter);
router.use(tmdbRouter);
router.use(watchlistRouter);
router.use(shareRouter);
router.use(izisobanuyeRouter);

export default router;
