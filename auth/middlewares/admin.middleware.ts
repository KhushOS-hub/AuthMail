import jwt from "jsonwebtoken"
import type { Request, Response, NextFunction } from "express"

export type UserRole = "user" | "manager" | "admin"

interface TokenPayload {
    _id: string;
    email: string;
    username: string;
    role: UserRole;
}

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                email: string;
                username: string;
                role: UserRole;
            };
        }
    }
}

const authenticate = (req: Request, res: Response, next: NextFunction) => {
    try {
        const token = req.cookies?.accessToken
        if (!token) {
            return res
                .status(401)
                .json({
                    success: false,
                    message: 'Access token not found. Please login.'
                })
        }

        const decoded = jwt.verify(
            token,
            process.env.ACCESS_TOKEN_SECRET as string
        ) as TokenPayload

        req.user = {
            id: decoded._id,
            email: decoded.email,
            username: decoded.username,
            role: decoded.role
        }
        next()
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return res.status(401).json({
                success: false,
                message: 'Access token expired. Please login again.'
            });
        }
        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                success: false,
                message: 'Invalid access token.'
            });
        }
        return res.status(500).json({
            success: false,
            message: 'Authentication error.'
        });
    }
}

const authorize = (...allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.
                status(401)
                .json({
                    success: false,
                    message: 'Not authenticated. Please login.'
                });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. ${allowedRoles.join(' or ')} role required.`
            });
        }

        next()
    }
}

export { authenticate, authorize }