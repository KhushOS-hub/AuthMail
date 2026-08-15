import { User } from "../models/user.model.js"
import { ApiError } from "../utils/api.error.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import type { Request, Response } from "express"

export const approveManager = asyncHandler(async (req: Request, res: Response) => {

    const managerID = req.params.id
    const user = await User.findById(managerID)

    if (!user) throw new ApiError(404, "User not found")
    if (user.managerStatus !== 'pending') throw new ApiError(404, `Manager application is already ${user.managerStatus}`);

    try {
        user.role = "manager"
        user.managerStatus = 'approved'
        await user.save()

        res
            .status(200)
            .json({ message: "user role changed to manager" })

    } catch (error) {
        throw new ApiError
            (
                500,
                "Something went wrong while approving the user",
                error instanceof Error ? [error.message] : undefined
            )
    }
})

export const rejectManager = asyncHandler(async (req: Request, res: Response) => {

    const managerID = req.params.id
    const user = await User.findById(managerID)

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    try {
        user.role = "user"
        user.managerStatus = "rejected"

        await user.save()

        res
            .status(200)
            .json({
                message: "Manager application rejected"
            })

    } catch (error) {
        throw new ApiError(
            500,
            "Something went wrong while rejecting the manager application",
            error instanceof Error ? [error.message] : undefined
        )
    }
})