import type { Request, Response } from "express";

const getHealth = (_req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    message: "Employee Management API is running",
    timestamp: new Date().toISOString(),
  });
};

export default getHealth;
