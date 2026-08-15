import { User } from "../models/user.model.js"
import type { managerResponse } from "../models/user.model.js"
import { ApiResponse } from "../utils/api.response.js"
import { ApiError } from "../utils/api.error.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import type { Request, Response } from "express"
import { managerApprovalMailgen, sendEmail } from "../utils/mail.js"


const registerManager = asyncHandler(async (req: Request, res: Response) => {

    const { email, experience, organisationName, orgEmail } = req.body

    // else update the existing user to guide role

    const user = await User.findOneAndUpdate(
        {
            email,
            role: "user",
            // managerStatus: { $ne: "pending" }
        },
        {
            $set: {
                experience,
                organisationName,
                orgEmail,
                managerStatus: "pending"
            }
        },

        {
            returnDocument: "after"
        }
    );

    if (!user) throw new ApiError(404, "User not found");

    try {

        //console.log("userID", user._id)
        //console.log("user_ID", user.id)

        const managerId = `${req.protocol}://${req.get("host")}/admin/approve-manager/${user._id}`;

        //console.log("managerId", managerId)

        await sendEmail({
            email: user.email,
            subject: "Manager Application Submitted - Demo",
            mailgenContent: managerApprovalMailgen(
                user.username,
                managerId,
            )
        });

    } catch (emailError) {
        // Clear token if email fails
        throw new ApiError(500, "Failed to send approval email. Please try again.");
    }

    const managerResponse: managerResponse = {
        id: user._id.toString(),
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        managerStatus: user.managerStatus,
        experience: user.experience,
        organisationName: user.organisationName,
        orgEmail: user.orgEmail

    }
    res
        .status(200)
        .json(
            new ApiResponse(
                200, { status: "success", data: managerResponse }, "Application Submitted", true
            )
        )
})

const getPendingManagers = asyncHandler(async (req: Request, res: Response) => {
    const pendingManagers = await User.aggregate(
        [
            {
                $match: {
                    managerStatus: 'pending'
                },
            },
            {
                $project: {
                    _id: 1,
                    username: 1,
                    firstName: 1,
                    lastName: 1,
                    email: 1,
                    orgEmail: 1,
                    organisationName: 1,
                    experience: 1,
                    managerStatus: 1,
                    createdAt: 1
                }
            },
            {
                $sort: {
                    createdAt: -1
                }
            }
        ]
    )

    res
        .status(200)
        .json(
            new ApiResponse(
                200,
                pendingManagers,
                "Pending manager applications fetched successfully",
                true
            )
        )
})

export { registerManager, getPendingManagers }